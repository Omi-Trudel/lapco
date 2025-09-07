-- Create a complete test invitation with conflict check to validate the flow
INSERT INTO rfp_invitations (
  rfp_id,
  anbieter_id, 
  access_token,
  invited_by,
  invitation_title,
  invitation_description,
  conflict_check_required,
  conflict_check_completed,
  einreichungsfrist,
  status
) 
SELECT 
  r.id as rfp_id,
  a.id as anbieter_id,
  'test-conflict-check-token-' || generate_access_token(),
  r.user_id as invited_by,
  'Test RFP mit Konfliktprüfung',
  'Dies ist eine Test-RFP mit aktivierter Konfliktprüfung',
  true,
  false,
  now() + interval '7 days',
  'pending'
FROM rfps r, anbieter a 
WHERE r.id = (SELECT id FROM rfps ORDER BY created_at DESC LIMIT 1)
  AND a.id = (SELECT id FROM anbieter ORDER BY created_at DESC LIMIT 1)
LIMIT 1;