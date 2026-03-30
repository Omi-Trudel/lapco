ALTER TABLE public.rfp_invitations
  DROP CONSTRAINT rfp_invitations_status_check;

ALTER TABLE public.rfp_invitations
  ADD CONSTRAINT rfp_invitations_status_check
  CHECK (status = ANY (ARRAY[
    'pending', 'accessed', 'submitted', 
    'conflict_identified', 'completed', 
    'accepted', 'rejected'
  ]));