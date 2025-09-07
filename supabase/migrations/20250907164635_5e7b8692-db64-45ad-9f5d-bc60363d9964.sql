-- Update some existing RFP invitations to test conflict check functionality
UPDATE rfp_invitations 
SET 
  conflict_check_required = true,
  einreichungsfrist = now() + interval '14 days'
WHERE id IN (
  SELECT id FROM rfp_invitations 
  ORDER BY created_at DESC 
  LIMIT 3
);

-- Ensure we have some test data with different conflict statuses
UPDATE rfp_invitations 
SET 
  conflict_check_required = true,
  conflict_check_completed = false,
  status = 'pending'
WHERE id = (
  SELECT id FROM rfp_invitations 
  WHERE conflict_check_required = true
  ORDER BY created_at DESC 
  LIMIT 1
);