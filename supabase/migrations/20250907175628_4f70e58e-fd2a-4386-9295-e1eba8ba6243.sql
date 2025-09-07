-- Fix existing S5 invitations to require conflict check
UPDATE rfp_invitations 
SET conflict_check_required = true
FROM rfps r
JOIN mandates m ON m.id = r.mandate_id
WHERE rfp_invitations.rfp_id = r.id 
  AND m.title = 'S5'
  AND rfp_invitations.conflict_check_required = false;