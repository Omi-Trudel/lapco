-- Migration to ensure template data consistency and improve performance

-- First, ensure all existing orphaned matter templates are linked
SELECT link_orphaned_matter_templates();

-- Add better indexing for performance
CREATE INDEX IF NOT EXISTS idx_mandates_template_id 
ON mandates(template_id) WHERE template_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_mandates_organization_id 
ON mandates(organization_id) WHERE organization_id IS NOT NULL;

-- Update existing mandates that might have templates but aren't linked
UPDATE mandates 
SET template_id = mt.id
FROM matter_templates mt
WHERE mandates.id = mt.mandate_id 
  AND mandates.template_id IS NULL
  AND mt.id IS NOT NULL;

-- Ensure the auto-link trigger is working properly
DROP TRIGGER IF EXISTS trigger_auto_link_matter_template ON matter_templates;
CREATE TRIGGER trigger_auto_link_matter_template
  AFTER INSERT ON matter_templates
  FOR EACH ROW
  EXECUTE FUNCTION auto_link_matter_template();