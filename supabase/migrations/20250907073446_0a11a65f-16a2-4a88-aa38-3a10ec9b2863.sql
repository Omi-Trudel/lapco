-- Standardize on matter_type: Remove mandate_type enum and add matter_type varchar

-- Add matter_type column to system_templates
ALTER TABLE public.system_templates 
ADD COLUMN matter_type VARCHAR REFERENCES public.matter_types(matter_type);

-- Add matter_type column to company_templates  
ALTER TABLE public.company_templates
ADD COLUMN matter_type VARCHAR REFERENCES public.matter_types(matter_type);

-- Add matter_type column to personal_templates
ALTER TABLE public.personal_templates
ADD COLUMN matter_type VARCHAR REFERENCES public.matter_types(matter_type);

-- Migrate existing mandate_type enum values to matter_type
-- First, let's see what mandate_type values exist and map them to matter_types
UPDATE public.system_templates 
SET matter_type = (
  CASE mandate_type::text
    WHEN 'ma' THEN 'M&A'
    WHEN 'litigation' THEN 'Litigation'
    WHEN 'contract' THEN 'Contract'
    WHEN 'employment' THEN 'Arbeitsrecht'
    WHEN 'compliance' THEN 'Compliance'
    WHEN 'ip' THEN 'IP'
    ELSE 'General'
  END
);

UPDATE public.company_templates 
SET matter_type = (
  CASE mandate_type::text
    WHEN 'ma' THEN 'M&A'
    WHEN 'litigation' THEN 'Litigation'
    WHEN 'contract' THEN 'Contract'
    WHEN 'employment' THEN 'Arbeitsrecht'
    WHEN 'compliance' THEN 'Compliance'
    WHEN 'ip' THEN 'IP'
    ELSE 'General'
  END
);

UPDATE public.personal_templates 
SET matter_type = (
  CASE mandate_type::text
    WHEN 'ma' THEN 'M&A'
    WHEN 'litigation' THEN 'Litigation'
    WHEN 'contract' THEN 'Contract'
    WHEN 'employment' THEN 'Arbeitsrecht'
    WHEN 'compliance' THEN 'Compliance'
    WHEN 'ip' THEN 'IP'
    ELSE 'General'
  END
);

-- Make matter_type required (NOT NULL)
ALTER TABLE public.system_templates 
ALTER COLUMN matter_type SET NOT NULL;

ALTER TABLE public.company_templates
ALTER COLUMN matter_type SET NOT NULL;

ALTER TABLE public.personal_templates
ALTER COLUMN matter_type SET NOT NULL;

-- Remove the old mandate_type enum columns
ALTER TABLE public.system_templates 
DROP COLUMN mandate_type;

ALTER TABLE public.company_templates
DROP COLUMN mandate_type;

ALTER TABLE public.personal_templates
DROP COLUMN mandate_type;