-- Create organizations table
CREATE TABLE public.organizations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create enum for organization roles
CREATE TYPE public.organization_role AS ENUM ('systemadmin', 'admin', 'user');

-- Create organization_users table
CREATE TABLE public.organization_users (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  role organization_role NOT NULL DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, organization_id)
);

-- Create system_templates table
CREATE TABLE public.system_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  phases JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create company_templates table (organization-specific templates)
CREATE TABLE public.company_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  phases JSONB NOT NULL DEFAULT '[]',
  created_by UUID NOT NULL,
  is_favorite BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add organization_id to mandates table
ALTER TABLE public.mandates ADD COLUMN organization_id UUID REFERENCES public.organizations(id);

-- Enable RLS on new tables
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_templates ENABLE ROW LEVEL SECURITY;

-- Insert default organizations
INSERT INTO public.organizations (name) VALUES 
  ('Contoso'),
  ('lopco');

-- Insert system templates
INSERT INTO public.system_templates (name, description, phases) VALUES 
  ('M&A', 'Mergers & Acquisitions Template', '[
    {"name": "Due Diligence", "position": 1},
    {"name": "Vertragsverhandlung", "position": 2},
    {"name": "Signing", "position": 3},
    {"name": "Closing", "position": 4}
  ]'),
  ('Litigation', 'Litigation Template', '[
    {"name": "Vorbereitung", "position": 1},
    {"name": "Klageerhebung", "position": 2},
    {"name": "Beweisverfahren", "position": 3},
    {"name": "Verhandlung", "position": 4},
    {"name": "Urteil", "position": 5}
  ]'),
  ('Finanzierung', 'Financing Template', '[
    {"name": "Strukturierung", "position": 1},
    {"name": "Documentation", "position": 2},
    {"name": "Due Diligence", "position": 3},
    {"name": "Closing", "position": 4}
  ]');

-- Create function to check if user is systemadmin
CREATE OR REPLACE FUNCTION public.is_systemadmin(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.organization_users ou
    WHERE ou.user_id = _user_id
      AND ou.role = 'systemadmin'
  );
$$;

-- Create function to check organization membership with role
CREATE OR REPLACE FUNCTION public.has_org_role(_user_id uuid, _org_id uuid, _role organization_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.organization_users ou
    WHERE ou.user_id = _user_id
      AND ou.organization_id = _org_id
      AND ou.role = _role
  ) OR is_systemadmin(_user_id);
$$;

-- Create function to get user organizations
CREATE OR REPLACE FUNCTION public.get_user_organizations(_user_id uuid)
RETURNS TABLE(org_id uuid, org_name text, user_role organization_role)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT o.id, o.name, ou.role
  FROM public.organizations o
  JOIN public.organization_users ou ON ou.organization_id = o.id
  WHERE ou.user_id = _user_id;
$$;

-- RLS Policies for organizations
CREATE POLICY "Users can view their organizations" 
ON public.organizations 
FOR SELECT 
USING (
  is_systemadmin(auth.uid()) OR 
  EXISTS (
    SELECT 1 FROM public.organization_users ou 
    WHERE ou.organization_id = id AND ou.user_id = auth.uid()
  )
);

-- RLS Policies for organization_users
CREATE POLICY "Users can view their org memberships" 
ON public.organization_users 
FOR SELECT 
USING (user_id = auth.uid() OR is_systemadmin(auth.uid()));

CREATE POLICY "Systemadmins can manage org users" 
ON public.organization_users 
FOR ALL 
USING (is_systemadmin(auth.uid()))
WITH CHECK (is_systemadmin(auth.uid()));

-- RLS Policies for system_templates
CREATE POLICY "All authenticated users can view system templates" 
ON public.system_templates 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Only systemadmins can manage system templates" 
ON public.system_templates 
FOR ALL 
USING (is_systemadmin(auth.uid()))
WITH CHECK (is_systemadmin(auth.uid()));

-- RLS Policies for company_templates
CREATE POLICY "Organization members can view company templates" 
ON public.company_templates 
FOR SELECT 
USING (
  is_systemadmin(auth.uid()) OR 
  EXISTS (
    SELECT 1 FROM public.organization_users ou 
    WHERE ou.organization_id = company_templates.organization_id AND ou.user_id = auth.uid()
  )
);

CREATE POLICY "Organization admins can manage company templates" 
ON public.company_templates 
FOR ALL 
USING (
  is_systemadmin(auth.uid()) OR 
  has_org_role(auth.uid(), organization_id, 'admin')
)
WITH CHECK (
  is_systemadmin(auth.uid()) OR 
  has_org_role(auth.uid(), organization_id, 'admin')
);

-- Update mandates RLS to include organization access
DROP POLICY IF EXISTS "Owners can view their mandates" ON public.mandates;
DROP POLICY IF EXISTS "Members can view shared mandates" ON public.mandates;

CREATE POLICY "Organization members can view mandates" 
ON public.mandates 
FOR SELECT 
USING (
  is_systemadmin(auth.uid()) OR
  (auth.uid() = owner_id) OR 
  is_member_of_mandate(id, auth.uid()) OR
  (organization_id IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.organization_users ou 
    WHERE ou.organization_id = mandates.organization_id AND ou.user_id = auth.uid()
  ))
);

-- Add trigger for updated_at on new tables
CREATE TRIGGER update_organizations_updated_at
BEFORE UPDATE ON public.organizations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_system_templates_updated_at
BEFORE UPDATE ON public.system_templates
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_company_templates_updated_at
BEFORE UPDATE ON public.company_templates
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();