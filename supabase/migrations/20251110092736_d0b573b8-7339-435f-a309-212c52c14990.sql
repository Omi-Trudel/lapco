-- Add 'accepted' to the valid rfp_invitations status values
ALTER TABLE rfp_invitations 
DROP CONSTRAINT rfp_invitations_status_check;

ALTER TABLE rfp_invitations 
ADD CONSTRAINT rfp_invitations_status_check 
CHECK (status = ANY (ARRAY['pending'::text, 'accessed'::text, 'submitted'::text, 'conflict_identified'::text, 'completed'::text, 'accepted'::text]));