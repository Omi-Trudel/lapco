-- Add source_system_template_id to company_templates
ALTER TABLE public.company_templates 
ADD COLUMN IF NOT EXISTS source_system_template_id UUID REFERENCES public.system_templates(id);

-- Create personal_templates table
CREATE TABLE IF NOT EXISTS public.personal_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  organization_id UUID NOT NULL REFERENCES public.organizations(id),
  owner_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  phases JSONB NOT NULL DEFAULT '[]'::jsonb,
  mandate_type mandate_type DEFAULT 'contract',
  status template_status DEFAULT 'active',
  source_system_template_id UUID REFERENCES public.system_templates(id),
  source_company_template_id UUID REFERENCES public.company_templates(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create mandate_templates junction table
CREATE TABLE IF NOT EXISTS public.mandate_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  mandate_id UUID NOT NULL REFERENCES public.mandates(id) ON DELETE CASCADE,
  template_id UUID NOT NULL,
  template_type TEXT NOT NULL CHECK (template_type IN ('company', 'personal')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(mandate_id, template_id, template_type)
);

-- Enable RLS
ALTER TABLE public.personal_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mandate_templates ENABLE ROW LEVEL SECURITY;

-- RLS Policies for personal_templates
CREATE POLICY "Users can view personal templates in their org"
ON public.personal_templates
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.organization_users ou
    WHERE ou.organization_id = personal_templates.organization_id
    AND ou.user_id = auth.uid()
  )
);

CREATE POLICY "Users can manage their own personal templates"
ON public.personal_templates
FOR ALL
USING (owner_id = auth.uid())
WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Org admins can view all personal templates in their org"
ON public.personal_templates
FOR SELECT
USING (
  has_org_role(auth.uid(), organization_id, 'admin'::organization_role)
);

-- RLS Policies for mandate_templates
CREATE POLICY "Users can view mandate_templates for their mandates"
ON public.mandate_templates
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.mandates m
    WHERE m.id = mandate_templates.mandate_id
    AND (m.owner_id = auth.uid() OR is_member_of_mandate(m.id, auth.uid()))
  )
);

CREATE POLICY "Mandate owners can manage mandate_templates"
ON public.mandate_templates
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.mandates m
    WHERE m.id = mandate_templates.mandate_id
    AND m.owner_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.mandates m
    WHERE m.id = mandate_templates.mandate_id
    AND m.owner_id = auth.uid()
  )
);

-- Triggers for updated_at
CREATE TRIGGER update_personal_templates_updated_at
BEFORE UPDATE ON public.personal_templates
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_personal_templates_organization_id ON public.personal_templates(organization_id);
CREATE INDEX IF NOT EXISTS idx_personal_templates_owner_id ON public.personal_templates(owner_id);
CREATE INDEX IF NOT EXISTS idx_mandate_templates_mandate_id ON public.mandate_templates(mandate_id);
CREATE INDEX IF NOT EXISTS idx_mandate_templates_template ON public.mandate_templates(template_id, template_type);