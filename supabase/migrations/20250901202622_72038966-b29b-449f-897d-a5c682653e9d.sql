-- Create external users table
CREATE TABLE public.external_users (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Create link between external users and anbieter
CREATE TABLE public.external_user_anbieter (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  external_user_id UUID NOT NULL REFERENCES public.external_users(id) ON DELETE CASCADE,
  anbieter_id UUID NOT NULL REFERENCES public.anbieter(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(external_user_id, anbieter_id)
);

-- Create RFP invitations table for access token management
CREATE TABLE public.rfp_invitations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  rfp_id UUID NOT NULL REFERENCES public.rfps(id) ON DELETE CASCADE,
  anbieter_id UUID NOT NULL REFERENCES public.anbieter(id) ON DELETE CASCADE,
  access_token TEXT NOT NULL UNIQUE,
  invited_by UUID NOT NULL REFERENCES auth.users(id),
  invited_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  invitation_title TEXT,
  invitation_description TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accessed', 'completed')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(rfp_id, anbieter_id)
);

-- Create external work package submissions table
CREATE TABLE public.external_work_package_submissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  work_package_id UUID NOT NULL REFERENCES public.work_packages(id) ON DELETE CASCADE,
  external_user_id UUID NOT NULL REFERENCES public.external_users(id) ON DELETE CASCADE,
  rfp_invitation_id UUID NOT NULL REFERENCES public.rfp_invitations(id) ON DELETE CASCADE,
  pricing_data JSONB NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'final')),
  submitted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(work_package_id, external_user_id)
);

-- Add external_comments field to work_packages
ALTER TABLE public.work_packages 
ADD COLUMN external_comments TEXT;

-- Enable RLS on all new tables
ALTER TABLE public.external_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.external_user_anbieter ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rfp_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.external_work_package_submissions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for external_users
CREATE POLICY "External users can view their own profile"
ON public.external_users
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "External users can update their own profile"
ON public.external_users
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "External users can insert their own profile"
ON public.external_users
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all external users"
ON public.external_users
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies for external_user_anbieter
CREATE POLICY "External users can view their anbieter links"
ON public.external_user_anbieter
FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.external_users eu 
  WHERE eu.id = external_user_id AND eu.user_id = auth.uid()
));

CREATE POLICY "External users can create their anbieter links"
ON public.external_user_anbieter
FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM public.external_users eu 
  WHERE eu.id = external_user_id AND eu.user_id = auth.uid()
));

CREATE POLICY "Admins can manage external user anbieter links"
ON public.external_user_anbieter
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies for rfp_invitations
CREATE POLICY "Users can view invitations for their RFPs"
ON public.rfp_invitations
FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.rfps r 
  WHERE r.id = rfp_id AND r.user_id = auth.uid()
));

CREATE POLICY "External users can view their invitations"
ON public.rfp_invitations
FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.external_user_anbieter eua
  JOIN public.external_users eu ON eu.id = eua.external_user_id
  WHERE eua.anbieter_id = rfp_invitations.anbieter_id 
  AND eu.user_id = auth.uid()
));

CREATE POLICY "Users can create invitations for their RFPs"
ON public.rfp_invitations
FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM public.rfps r 
  WHERE r.id = rfp_id AND r.user_id = auth.uid()
));

CREATE POLICY "Users can update invitations for their RFPs"
ON public.rfp_invitations
FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM public.rfps r 
  WHERE r.id = rfp_id AND r.user_id = auth.uid()
));

-- RLS Policies for external_work_package_submissions
CREATE POLICY "External users can view their own submissions"
ON public.external_work_package_submissions
FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.external_users eu 
  WHERE eu.id = external_user_id AND eu.user_id = auth.uid()
));

CREATE POLICY "External users can create their own submissions"
ON public.external_work_package_submissions
FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM public.external_users eu 
  WHERE eu.id = external_user_id AND eu.user_id = auth.uid()
));

CREATE POLICY "External users can update their own submissions"
ON public.external_work_package_submissions
FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM public.external_users eu 
  WHERE eu.id = external_user_id AND eu.user_id = auth.uid()
));

CREATE POLICY "RFP owners can view submissions for their RFPs"
ON public.external_work_package_submissions
FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.rfp_invitations ri
  JOIN public.rfps r ON r.id = ri.rfp_id
  WHERE ri.id = rfp_invitation_id AND r.user_id = auth.uid()
));

-- Add updated_at trigger to new tables
CREATE TRIGGER update_external_users_updated_at
BEFORE UPDATE ON public.external_users
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_rfp_invitations_updated_at
BEFORE UPDATE ON public.rfp_invitations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_external_work_package_submissions_updated_at
BEFORE UPDATE ON public.external_work_package_submissions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to generate access tokens
CREATE OR REPLACE FUNCTION public.generate_access_token()
RETURNS TEXT AS $$
BEGIN
  RETURN encode(gen_random_bytes(32), 'base64url');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;