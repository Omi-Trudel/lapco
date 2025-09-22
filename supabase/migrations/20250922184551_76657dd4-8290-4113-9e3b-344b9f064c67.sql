-- Remove the redundant trigger that causes infinite recursion
-- The update_submission_activity trigger already handles updated_at
DROP TRIGGER IF EXISTS update_external_work_package_submissions_updated_at ON external_work_package_submissions;