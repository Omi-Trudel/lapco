-- Add timesheet_code column to mandate_work_packages
ALTER TABLE mandate_work_packages 
ADD COLUMN timesheet_code TEXT;

-- Create index for efficient lookups
CREATE INDEX idx_mandate_work_packages_timesheet_code 
ON mandate_work_packages(mandate_id, timesheet_code);

-- Add comment explaining the format
COMMENT ON COLUMN mandate_work_packages.timesheet_code IS 
'Format: {PhaseNumber}.{WorkPackageNumber} (e.g., "1.1", "2.3"). Used for WIP tracking and timesheet imports.';

-- Populate timesheet codes for Project Exit mandate (a45c1cca-b705-4e42-a448-4a75be5f5493)
-- Based on bucket order and position within each bucket

-- Preparation (bucket_id='preparation')
UPDATE mandate_work_packages 
SET timesheet_code = '1.' || (position - (SELECT MIN(position) FROM mandate_work_packages WHERE mandate_id = 'a45c1cca-b705-4e42-a448-4a75be5f5493' AND bucket_id = 'preparation') + 1)
WHERE mandate_id = 'a45c1cca-b705-4e42-a448-4a75be5f5493' 
AND bucket_id = 'preparation';

-- Due Diligence (bucket_id='due_diligence')
UPDATE mandate_work_packages 
SET timesheet_code = '2.' || (position - (SELECT MIN(position) FROM mandate_work_packages WHERE mandate_id = 'a45c1cca-b705-4e42-a448-4a75be5f5493' AND bucket_id = 'due_diligence') + 1)
WHERE mandate_id = 'a45c1cca-b705-4e42-a448-4a75be5f5493' 
AND bucket_id = 'due_diligence';

-- Negotiation (bucket_id='negotiation')
UPDATE mandate_work_packages 
SET timesheet_code = '3.' || (position - (SELECT MIN(position) FROM mandate_work_packages WHERE mandate_id = 'a45c1cca-b705-4e42-a448-4a75be5f5493' AND bucket_id = 'negotiation') + 1)
WHERE mandate_id = 'a45c1cca-b705-4e42-a448-4a75be5f5493' 
AND bucket_id = 'negotiation';

-- Signing (bucket_id='signing')
UPDATE mandate_work_packages 
SET timesheet_code = '4.' || (position - (SELECT MIN(position) FROM mandate_work_packages WHERE mandate_id = 'a45c1cca-b705-4e42-a448-4a75be5f5493' AND bucket_id = 'signing') + 1)
WHERE mandate_id = 'a45c1cca-b705-4e42-a448-4a75be5f5493' 
AND bucket_id = 'signing';

-- Closing (bucket_id='closing')
UPDATE mandate_work_packages 
SET timesheet_code = '5.' || (position - (SELECT MIN(position) FROM mandate_work_packages WHERE mandate_id = 'a45c1cca-b705-4e42-a448-4a75be5f5493' AND bucket_id = 'closing') + 1)
WHERE mandate_id = 'a45c1cca-b705-4e42-a448-4a75be5f5493' 
AND bucket_id = 'closing';

-- Post Closing (bucket_id='post_closing')
UPDATE mandate_work_packages 
SET timesheet_code = '6.' || (position - (SELECT MIN(position) FROM mandate_work_packages WHERE mandate_id = 'a45c1cca-b705-4e42-a448-4a75be5f5493' AND bucket_id = 'post_closing') + 1)
WHERE mandate_id = 'a45c1cca-b705-4e42-a448-4a75be5f5493' 
AND bucket_id = 'post_closing';