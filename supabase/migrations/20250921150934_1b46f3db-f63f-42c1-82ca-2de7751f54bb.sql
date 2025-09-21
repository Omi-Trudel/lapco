-- Create unified_templates table to consolidate all template types
CREATE TABLE public.unified_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  
  -- Template categorization
  template_type TEXT NOT NULL CHECK (template_type IN ('matter', 'rfp', 'proposal')),
  
  -- Hierarchy and inheritance
  parent_template_id UUID REFERENCES public.unified_templates(id) ON DELETE SET NULL,
  
  -- Linking fields
  matter_id UUID NULL, -- Links to mandates table for RFP and Proposal templates
  anbieter_id UUID NULL, -- Only for Proposal templates to ringfence per bidder
  organization_id UUID NOT NULL,
  
  -- Ownership and permissions
  created_by UUID NOT NULL,
  owner_id UUID NULL, -- For delegation scenarios
  
  -- Template metadata
  name TEXT NOT NULL,
  description TEXT,
  matter_type TEXT, -- e.g., 'contract', 'litigation', etc.
  
  -- Core template data (preserving exact structure)
  phases JSONB NOT NULL DEFAULT '{"buckets": [], "workPackages": []}'::jsonb,
  
  -- Status and visibility
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'archived')),
  visibility TEXT NOT NULL DEFAULT 'private' CHECK (visibility IN ('public', 'private', 'organization')),
  
  -- Template source tracking
  source_template_type TEXT, -- Original template source ('system', 'company', 'personal')
  source_template_id UUID, -- Original template ID for migration tracking
  
  -- Audit fields
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  -- Constraints for template type logic
  CONSTRAINT valid_matter_template CHECK (
    template_type != 'matter' OR (matter_id IS NULL AND anbieter_id IS NULL)
  ),
  CONSTRAINT valid_rfp_template CHECK (
    template_type != 'rfp' OR (matter_id IS NOT NULL AND anbieter_id IS NULL)
  ),
  CONSTRAINT valid_proposal_template CHECK (
    template_type != 'proposal' OR (matter_id IS NOT NULL AND anbieter_id IS NOT NULL)
  )
);

-- Enable RLS
ALTER TABLE public.unified_templates ENABLE ROW LEVEL SECURITY;

-- Create indexes for performance
CREATE INDEX idx_unified_templates_type ON public.unified_templates(template_type);
CREATE INDEX idx_unified_templates_matter ON public.unified_templates(matter_id) WHERE matter_id IS NOT NULL;
CREATE INDEX idx_unified_templates_anbieter ON public.unified_templates(anbieter_id) WHERE anbieter_id IS NOT NULL;
CREATE INDEX idx_unified_templates_org ON public.unified_templates(organization_id);
CREATE INDEX idx_unified_templates_parent ON public.unified_templates(parent_template_id) WHERE parent_template_id IS NOT NULL;
CREATE INDEX idx_unified_templates_status ON public.unified_templates(status) WHERE status = 'active';

-- RLS Policies

-- Matter Templates: Organization members can view/create, admins can manage
CREATE POLICY "Organization members can view matter templates" 
ON public.unified_templates 
FOR SELECT 
USING (
  template_type = 'matter' AND (
    is_systemadmin(auth.uid()) OR 
    EXISTS (
      SELECT 1 FROM organization_users ou 
      WHERE ou.organization_id = unified_templates.organization_id 
      AND ou.user_id = auth.uid()
    )
  )
);

CREATE POLICY "Organization admins can manage matter templates" 
ON public.unified_templates 
FOR ALL 
USING (
  template_type = 'matter' AND (
    is_systemadmin(auth.uid()) OR 
    has_org_role(auth.uid(), organization_id, 'admin'::organization_role)
  )
)
WITH CHECK (
  template_type = 'matter' AND (
    is_systemadmin(auth.uid()) OR 
    has_org_role(auth.uid(), organization_id, 'admin'::organization_role)
  )
);

-- RFP Templates: Mandate owners and members can view/manage
CREATE POLICY "Mandate owners can manage rfp templates" 
ON public.unified_templates 
FOR ALL 
USING (
  template_type = 'rfp' AND matter_id IS NOT NULL AND (
    EXISTS (
      SELECT 1 FROM mandates m 
      WHERE m.id = unified_templates.matter_id 
      AND m.owner_id = auth.uid()
    )
  )
)
WITH CHECK (
  template_type = 'rfp' AND matter_id IS NOT NULL AND (
    EXISTS (
      SELECT 1 FROM mandates m 
      WHERE m.id = unified_templates.matter_id 
      AND m.owner_id = auth.uid()
    )
  )
);

CREATE POLICY "Mandate members can view rfp templates" 
ON public.unified_templates 
FOR SELECT 
USING (
  template_type = 'rfp' AND matter_id IS NOT NULL AND (
    is_member_of_mandate(matter_id, auth.uid()) OR
    EXISTS (
      SELECT 1 FROM mandates m 
      WHERE m.id = unified_templates.matter_id 
      AND m.owner_id = auth.uid()
    )
  )
);

-- Proposal Templates: External users can view/update their own proposals
CREATE POLICY "External users can view their proposal templates" 
ON public.unified_templates 
FOR SELECT 
USING (
  template_type = 'proposal' AND anbieter_id IS NOT NULL AND (
    EXISTS (
      SELECT 1 FROM external_user_anbieter eua
      JOIN external_users eu ON eu.id = eua.external_user_id
      WHERE eua.anbieter_id = unified_templates.anbieter_id 
      AND eu.user_id = auth.uid()
    )
  )
);

CREATE POLICY "External users can update their proposal templates" 
ON public.unified_templates 
FOR UPDATE 
USING (
  template_type = 'proposal' AND anbieter_id IS NOT NULL AND (
    EXISTS (
      SELECT 1 FROM external_user_anbieter eua
      JOIN external_users eu ON eu.id = eua.external_user_id
      WHERE eua.anbieter_id = unified_templates.anbieter_id 
      AND eu.user_id = auth.uid()
    )
  )
);

-- RFP owners can create proposal templates for bidders
CREATE POLICY "RFP owners can create proposal templates" 
ON public.unified_templates 
FOR INSERT 
WITH CHECK (
  template_type = 'proposal' AND matter_id IS NOT NULL AND (
    EXISTS (
      SELECT 1 FROM mandates m 
      WHERE m.id = unified_templates.matter_id 
      AND m.owner_id = auth.uid()
    )
  )
);

-- RFP owners can view proposal templates for their RFPs
CREATE POLICY "RFP owners can view proposal templates for their rfps" 
ON public.unified_templates 
FOR SELECT 
USING (
  template_type = 'proposal' AND matter_id IS NOT NULL AND (
    EXISTS (
      SELECT 1 FROM mandates m 
      WHERE m.id = unified_templates.matter_id 
      AND m.owner_id = auth.uid()
    )
  )
);

-- Trigger for updated_at
CREATE TRIGGER update_unified_templates_updated_at
  BEFORE UPDATE ON public.unified_templates
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger to validate and standardize phases data
CREATE TRIGGER trigger_standardize_unified_template_phases
  BEFORE INSERT OR UPDATE ON public.unified_templates
  FOR EACH ROW
  EXECUTE FUNCTION public.standardize_template_phases();

-- Trigger to validate question types
CREATE TRIGGER trigger_validate_unified_template_questions
  BEFORE INSERT OR UPDATE ON public.unified_templates
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_validate_question_types();