-- Drop the problematic unique constraint that only considers (work_package_id, external_user_id)
-- This constraint is too restrictive and conflicts with our matter-scoped business logic
ALTER TABLE external_work_package_submissions 
DROP CONSTRAINT IF EXISTS external_work_package_submiss_work_package_id_external_user_key;

-- The remaining constraint unique_work_package_submission on (work_package_id, external_user_id, rfp_invitation_id) 
-- is correct and should be preserved as it enforces matter-scoped uniqueness