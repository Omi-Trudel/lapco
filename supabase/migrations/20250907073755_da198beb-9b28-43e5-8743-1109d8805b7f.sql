-- Fix matter_types table to have unique constraint and standardize on matter_type

-- First, ensure matter_type column in matter_types is unique
ALTER TABLE public.matter_types 
ADD CONSTRAINT matter_types_matter_type_unique UNIQUE (matter_type);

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
-- Map enum values to existing matter_types
UPDATE public.system_templates 
SET matter_type = (
  CASE mandate_type::text
    WHEN 'ma' THEN 'M&A'
    WHEN 'litigation' THEN 'Litigation'
    WHEN 'contract' THEN 'Contract'
    WHEN 'employment' THEN 'Arbeitsrecht'
    WHEN 'compliance' THEN 'Compliance'
    WHEN 'ip' THEN 'IP'
    ELSE 'Contract'  -- Default to Contract instead of General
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
    ELSE 'Contract'  -- Default to Contract instead of General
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
    ELSE 'Contract'  -- Default to Contract instead of General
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