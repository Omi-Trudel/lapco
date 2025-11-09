-- Make organization_id nullable in personal_templates for MVP
ALTER TABLE personal_templates 
ALTER COLUMN organization_id DROP NOT NULL;

-- Make organization_id nullable in company_templates for MVP
ALTER TABLE company_templates 
ALTER COLUMN organization_id DROP NOT NULL;