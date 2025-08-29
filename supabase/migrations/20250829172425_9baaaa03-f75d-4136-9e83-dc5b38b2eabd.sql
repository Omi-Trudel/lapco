-- Rename status_supplier column to status_template in system_templates table
ALTER TABLE public.system_templates 
RENAME COLUMN status_supplier TO status_template;

-- Rename status_supplier column to status_template in company_templates table  
ALTER TABLE public.company_templates 
RENAME COLUMN status_supplier TO status_template;

-- Rename status_supplier column to status_template in personal_templates table
ALTER TABLE public.personal_templates 
RENAME COLUMN status_supplier TO status_template;