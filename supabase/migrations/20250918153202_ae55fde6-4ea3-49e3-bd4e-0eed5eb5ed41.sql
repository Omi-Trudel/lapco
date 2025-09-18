-- Remove default token generation from anbieter_rfp_boards and sync with invitation tokens
-- This implements Option 1: Single Token Authority where rfp_invitations.access_token is the source of truth

-- First, sync existing anbieter_rfp_boards access_tokens with their corresponding rfp_invitations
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