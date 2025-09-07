-- Migration to standardize template data structures across all template types

-- Add index for better template lookup performance
CREATE INDEX IF NOT EXISTS idx_matter_templates_mandate_id 
ON matter_templates(mandate_id) WHERE mandate_id IS NOT NULL;

-- Function to standardize template phases structure
CREATE OR REPLACE FUNCTION standardize_template_phases(phases_data JSONB)
RETURNS JSONB
LANGUAGE plpgsql
AS $$
BEGIN
  -- If already in the correct format with buckets and workPackages
  IF phases_data ? 'buckets' AND phases_data ? 'workPackages' THEN
    RETURN phases_data;
  END IF;
  
  -- If it's an array of phases, convert to bucket/workPackages structure
  IF jsonb_typeof(phases_data) = 'array' THEN
    RETURN jsonb_build_object(
      'buckets', phases_data,
      'workPackages', '[]'::jsonb
    );
  END IF;
  
  -- If it has nested phases structure, flatten it
  IF phases_data ? 'phases' THEN
    RETURN jsonb_build_object(
      'buckets', COALESCE(phases_data->'phases', '[]'::jsonb),
      'workPackages', COALESCE(phases_data->'workPackages', '[]'::jsonb)
    );
  END IF;
  
  -- Default structure
  RETURN jsonb_build_object(
    'buckets', '[]'::jsonb,
    'workPackages', '[]'::jsonb
  );
END;
$$;

-- Standardize existing matter_templates
UPDATE matter_templates 
SET phases = standardize_template_phases(phases)
WHERE phases IS NOT NULL;

-- Standardize existing company_templates
UPDATE company_templates 
SET phases = standardize_template_phases(phases)
WHERE phases IS NOT NULL;

-- Standardize existing personal_templates
UPDATE personal_templates 
SET phases = standardize_template_phases(phases)
WHERE phases IS NOT NULL;

-- Standardize existing system_templates
UPDATE system_templates 
SET phases = standardize_template_phases(phases)
WHERE phases IS NOT NULL;

-- Add trigger to auto-standardize template phases on insert/update
CREATE OR REPLACE FUNCTION trigger_standardize_template_phases()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.phases IS NOT NULL THEN
    NEW.phases = standardize_template_phases(NEW.phases);
  END IF;
  RETURN NEW;
END;
$$;

-- Apply trigger to all template tables
DROP TRIGGER IF EXISTS standardize_phases_trigger ON matter_templates;
CREATE TRIGGER standardize_phases_trigger
  BEFORE INSERT OR UPDATE ON matter_templates
  FOR EACH ROW
  EXECUTE FUNCTION trigger_standardize_template_phases();

DROP TRIGGER IF EXISTS standardize_phases_trigger ON company_templates;
CREATE TRIGGER standardize_phases_trigger
  BEFORE INSERT OR UPDATE ON company_templates
  FOR EACH ROW
  EXECUTE FUNCTION trigger_standardize_template_phases();

DROP TRIGGER IF EXISTS standardize_phases_trigger ON personal_templates;
CREATE TRIGGER standardize_phases_trigger
  BEFORE INSERT OR UPDATE ON personal_templates
  FOR EACH ROW
  EXECUTE FUNCTION trigger_standardize_template_phases();

DROP TRIGGER IF EXISTS standardize_phases_trigger ON system_templates;
CREATE TRIGGER standardize_phases_trigger
  BEFORE INSERT OR UPDATE ON system_templates
  FOR EACH ROW
  EXECUTE FUNCTION trigger_standardize_template_phases();