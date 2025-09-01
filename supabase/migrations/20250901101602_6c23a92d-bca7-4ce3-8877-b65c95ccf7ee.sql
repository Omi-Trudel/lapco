-- Create matter_templates table to store matter-specific template copies
CREATE TABLE public.matter_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  mandate_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  mandate_type mandate_type DEFAULT 'contract'::mandate_type,
  phases JSONB NOT NULL DEFAULT '[]'::jsonb,
  source_template_id UUID, -- References the original template this was copied from
  source_template_type TEXT, -- 'system', 'company', or 'personal'
  organization_id UUID NOT NULL,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add template_id to mandates table to link matter template
ALTER TABLE public.mandates 
ADD COLUMN template_id UUID REFERENCES public.matter_templates(id);

-- Enable RLS
ALTER TABLE public.matter_templates ENABLE ROW LEVEL SECURITY;

-- RLS Policies for matter_templates
CREATE POLICY "Organization members can view matter templates" 
ON public.matter_templates 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.organization_users ou 
    WHERE ou.organization_id = matter_templates.organization_id 
    AND ou.user_id = auth.uid()
  )
);

CREATE POLICY "Mandate owners can create matter templates" 
ON public.matter_templates 
FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.mandates m 
    WHERE m.id = matter_templates.mandate_id 
    AND m.owner_id = auth.uid()
  )
);

CREATE POLICY "Mandate owners can update their matter templates" 
ON public.matter_templates 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.mandates m 
    WHERE m.id = matter_templates.mandate_id 
    AND m.owner_id = auth.uid()
  )
);

CREATE POLICY "Mandate owners can delete their matter templates" 
ON public.matter_templates 
FOR DELETE 
USING (
  EXISTS (
    SELECT 1 FROM public.mandates m 
    WHERE m.id = matter_templates.mandate_id 
    AND m.owner_id = auth.uid()
  )
);

-- Add trigger for updated_at
CREATE TRIGGER update_matter_templates_updated_at
BEFORE UPDATE ON public.matter_templates
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();