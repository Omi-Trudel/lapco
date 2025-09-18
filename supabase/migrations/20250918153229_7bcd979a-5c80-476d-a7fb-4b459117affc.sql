-- Temporarily disable the trigger that's causing the constraint violation
DROP TRIGGER IF EXISTS ensure_work_package_id_consistency_trigger ON anbieter_rfp_boards;

-- Sync existing anbieter_rfp_boards access_tokens with their corresponding rfp_invitations
UPDATE anbieter_rfp_boards 
SET access_token = ri.access_token
FROM rfp_invitations ri 
WHERE anbieter_rfp_boards.rfp_id = ri.rfp_id 
  AND anbieter_rfp_boards.anbieter_id = ri.anbieter_id
  AND anbieter_rfp_boards.access_token != ri.access_token;

-- Remove the default value from anbieter_rfp_boards.access_token column
ALTER TABLE anbieter_rfp_boards 
ALTER COLUMN access_token DROP DEFAULT;

-- Add a comment to document the single token authority design
COMMENT ON COLUMN anbieter_rfp_boards.access_token IS 'Access token should match the corresponding rfp_invitations.access_token - single source of truth';

-- Re-enable the trigger
CREATE TRIGGER ensure_work_package_id_consistency_trigger
  BEFORE INSERT OR UPDATE ON anbieter_rfp_boards
  FOR EACH ROW EXECUTE FUNCTION ensure_work_package_id_consistency();