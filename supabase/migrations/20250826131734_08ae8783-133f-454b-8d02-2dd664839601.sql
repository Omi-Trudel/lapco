-- Add additional fields for templates
-- First, create enums for mandate types and status
CREATE TYPE public.mandate_type AS ENUM (
  'litigation', 
  'contract', 
  'compliance', 
  'corporate', 
  'employment', 
  'ip', 
  'real_estate',
  'tax'
);

CREATE TYPE public.template_status AS ENUM (
  'draft',
  'active', 
  'archived',
  'under_review'
);

-- Add columns to system_templates
ALTER TABLE public.system_templates 
ADD COLUMN mandate_type public.mandate_type DEFAULT 'contract',
ADD COLUMN status public.template_status DEFAULT 'active',
ADD COLUMN owner_id uuid REFERENCES auth.users(id);

-- Add columns to company_templates  
ALTER TABLE public.company_templates
ADD COLUMN mandate_type public.mandate_type DEFAULT 'contract',
ADD COLUMN status public.template_status DEFAULT 'active';

-- Note: company_templates already has created_by which serves as owner_id

-- Create indexes for better performance
CREATE INDEX idx_system_templates_mandate_type ON public.system_templates(mandate_type);
CREATE INDEX idx_system_templates_status ON public.system_templates(status);
CREATE INDEX idx_company_templates_mandate_type ON public.company_templates(mandate_type);
CREATE INDEX idx_company_templates_status ON public.company_templates(status);