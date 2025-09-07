-- Fix orphaned matter templates by linking them back to mandates
-- This addresses matter templates that were created but not linked to mandate.template_id

-- First, let's create a function to link orphaned matter templates
CREATE OR REPLACE FUNCTION link_orphaned_matter_templates()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Update mandates that have matter templates but no template_id set
  UPDATE mandates
  SET template_id = mt.id
  FROM matter_templates mt
  WHERE mandates.id = mt.mandate_id
    AND mandates.template_id IS NULL
    AND mt.id IS NOT NULL;
    
  -- Log the number of fixed links
  RAISE NOTICE 'Fixed orphaned matter template links';
END;
$$;

-- Execute the function to fix existing data
SELECT link_orphaned_matter_templates();

-- Create an index to improve lookup performance for matter templates by mandate_id
CREATE INDEX IF NOT EXISTS idx_matter_templates_mandate_id 
ON matter_templates(mandate_id);

-- Add a trigger to automatically link matter templates when created
CREATE OR REPLACE FUNCTION auto_link_matter_template()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Update the mandate to link the newly created matter template
  UPDATE mandates
  SET template_id = NEW.id
  WHERE id = NEW.mandate_id
    AND template_id IS NULL;
    
  RETURN NEW;
END;
$$;

-- Create the trigger
DROP TRIGGER IF EXISTS trigger_auto_link_matter_template ON matter_templates;
CREATE TRIGGER trigger_auto_link_matter_template
  AFTER INSERT ON matter_templates
  FOR EACH ROW
  EXECUTE FUNCTION auto_link_matter_template();