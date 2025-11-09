-- Add sort_order column to company_templates
ALTER TABLE company_templates 
ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0;

-- Set initial sort_order based on created_at for company_templates
UPDATE company_templates 
SET sort_order = sub.row_num 
FROM (
  SELECT id, ROW_NUMBER() OVER (PARTITION BY organization_id ORDER BY created_at) as row_num 
  FROM company_templates
) sub 
WHERE company_templates.id = sub.id;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_company_templates_sort_order ON company_templates(organization_id, sort_order);

-- Add sort_order column to personal_templates
ALTER TABLE personal_templates 
ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0;

-- Set initial sort_order based on created_at for personal_templates
UPDATE personal_templates 
SET sort_order = sub.row_num 
FROM (
  SELECT id, ROW_NUMBER() OVER (PARTITION BY owner_id ORDER BY created_at) as row_num 
  FROM personal_templates
) sub 
WHERE personal_templates.id = sub.id;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_personal_templates_sort_order ON personal_templates(owner_id, sort_order);

-- Add sort_order column to system_templates
ALTER TABLE system_templates 
ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0;

-- Set initial sort_order based on created_at for system_templates
UPDATE system_templates 
SET sort_order = sub.row_num 
FROM (
  SELECT id, ROW_NUMBER() OVER (ORDER BY created_at) as row_num 
  FROM system_templates
) sub 
WHERE system_templates.id = sub.id;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_system_templates_sort_order ON system_templates(sort_order);