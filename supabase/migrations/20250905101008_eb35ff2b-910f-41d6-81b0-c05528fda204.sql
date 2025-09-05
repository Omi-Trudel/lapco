-- Create table for Anbieter-specific RFP board versions
CREATE TABLE public.anbieter_rfp_boards (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  rfp_id UUID NOT NULL,
  anbieter_id UUID NOT NULL,
  board_data JSONB NOT NULL DEFAULT '{"phases": [], "work_packages": []}'::jsonb,
  access_token TEXT NOT NULL UNIQUE DEFAULT generate_access_token(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'pending',
  UNIQUE(rfp_id, anbieter_id)
);

-- Enable RLS
ALTER TABLE public.anbieter_rfp_boards ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- RFP owners can view and manage boards for their RFPs
CREATE POLICY "RFP owners can view anbieter boards" 
ON public.anbieter_rfp_boards 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM rfps r 
    WHERE r.id = anbieter_rfp_boards.rfp_id 
    AND r.user_id = auth.uid()
  )
);

CREATE POLICY "RFP owners can create anbieter boards" 
ON public.anbieter_rfp_boards 
FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM rfps r 
    WHERE r.id = anbieter_rfp_boards.rfp_id 
    AND r.user_id = auth.uid()
  )
);

CREATE POLICY "RFP owners can update anbieter boards" 
ON public.anbieter_rfp_boards 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM rfps r 
    WHERE r.id = anbieter_rfp_boards.rfp_id 
    AND r.user_id = auth.uid()
  )
);

-- External users can view and update their assigned boards
CREATE POLICY "External users can view their anbieter boards" 
ON public.anbieter_rfp_boards 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM external_user_anbieter eua
    JOIN external_users eu ON eu.id = eua.external_user_id
    WHERE eua.anbieter_id = anbieter_rfp_boards.anbieter_id 
    AND eu.user_id = auth.uid()
  )
);

CREATE POLICY "External users can update their anbieter boards" 
ON public.anbieter_rfp_boards 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM external_user_anbieter eua
    JOIN external_users eu ON eu.id = eua.external_user_id
    WHERE eua.anbieter_id = anbieter_rfp_boards.anbieter_id 
    AND eu.user_id = auth.uid()
  )
);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_anbieter_rfp_boards_updated_at
BEFORE UPDATE ON public.anbieter_rfp_boards
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();