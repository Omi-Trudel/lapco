-- Phase 1: Add unique constraint for proper upsert behavior
-- This prevents duplicate submissions and enables proper upsert logic

-- First, remove any existing duplicates (keep the most recent one)
DELETE FROM external_work_package_submissions a
USING external_work_package_submissions b
WHERE a.id < b.id 
  AND a.work_package_id = b.work_package_id
  AND a.external_user_id = b.external_user_id
  AND a.rfp_invitation_id = b.rfp_invitation_id;

-- Add unique constraint
ALTER TABLE external_work_package_submissions
ADD CONSTRAINT external_work_package_submissions_unique_key 
UNIQUE (work_package_id, external_user_id, rfp_invitation_id);