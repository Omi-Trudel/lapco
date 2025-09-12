-- Drop the existing check constraint
ALTER TABLE external_work_package_submissions 
DROP CONSTRAINT IF EXISTS external_work_package_submissions_status_check;

-- Add new check constraint with open, draft, final statuses
ALTER TABLE external_work_package_submissions 
ADD CONSTRAINT external_work_package_submissions_status_check 
CHECK (status IN ('open', 'draft', 'final'));

-- Update default value to 'open'
ALTER TABLE external_work_package_submissions 
ALTER COLUMN status SET DEFAULT 'open';