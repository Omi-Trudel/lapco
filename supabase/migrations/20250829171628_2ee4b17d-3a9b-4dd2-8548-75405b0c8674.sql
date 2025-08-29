-- Add status_supplier column to system_templates table
ALTER TABLE public.system_templates 
ADD COLUMN status_supplier TEXT NOT NULL DEFAULT 'active' CHECK (status_supplier IN ('active', 'closed'));

-- Add status_supplier column to company_templates table  
ALTER TABLE public.company_templates 
ADD COLUMN status_supplier TEXT NOT NULL DEFAULT 'active' CHECK (status_supplier IN ('active', 'closed'));

-- Add status_supplier column to personal_templates table
ALTER TABLE public.personal_templates 
ADD COLUMN status_supplier TEXT NOT NULL DEFAULT 'active' CHECK (status_supplier IN ('active', 'closed'));