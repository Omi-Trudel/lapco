-- Add enhanced columns for conflict detection to mandate_work_packages table
ALTER TABLE mandate_work_packages 
ADD COLUMN IF NOT EXISTS conflict_version BIGINT,
ADD COLUMN IF NOT EXISTS last_modified_by UUID REFERENCES auth.users(id);

-- Add index for better performance on conflict detection
CREATE INDEX IF NOT EXISTS idx_mandate_work_packages_conflict 
ON mandate_work_packages(mandate_id, work_package_id, conflict_version);

-- Add trigger to automatically update conflict_version on updates
CREATE OR REPLACE FUNCTION update_conflict_version()
RETURNS TRIGGER AS $$
BEGIN
  NEW.conflict_version = EXTRACT(EPOCH FROM NOW()) * 1000;
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_conflict_version
  BEFORE UPDATE ON mandate_work_packages
  FOR EACH ROW
  EXECUTE FUNCTION update_conflict_version();