-- Function to accept RFP proposal with proper permissions check
CREATE OR REPLACE FUNCTION public.accept_rfp_proposal(
  _rfp_id uuid,
  _anbieter_id uuid,
  _user_id uuid DEFAULT auth.uid()
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_mandate_id uuid;
  v_org_id uuid;
  v_owner_id uuid;
  has_permission boolean := false;
  existing_accepted_count integer;
BEGIN
  -- Get mandate_id, organization, and owner from RFP
  SELECT m.id, m.organization_id, m.owner_id
  INTO v_mandate_id, v_org_id, v_owner_id
  FROM rfps r
  JOIN mandates m ON m.id = r.mandate_id
  WHERE r.id = _rfp_id;

  IF v_mandate_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Mandate nicht gefunden');
  END IF;

  -- Check if user has permission (owner OR org admin)
  SELECT (
    v_owner_id = _user_id OR 
    has_org_role(_user_id, v_org_id, 'admin'::organization_role) OR
    is_systemadmin(_user_id)
  ) INTO has_permission;

  IF NOT has_permission THEN
    RETURN jsonb_build_object('success', false, 'error', 'Keine Berechtigung für diese Aktion');
  END IF;

  -- Check if another proposal is already accepted
  SELECT COUNT(*) INTO existing_accepted_count
  FROM rfp_invitations
  WHERE rfp_id = _rfp_id AND status = 'accepted';

  IF existing_accepted_count > 0 THEN
    RETURN jsonb_build_object('success', false, 'error', 'Es wurde bereits ein Angebot akzeptiert');
  END IF;

  -- Update invitation status to accepted
  UPDATE rfp_invitations
  SET status = 'accepted',
      accepted_at = NOW(),
      accepted_by = _user_id,
      updated_at = NOW()
  WHERE rfp_id = _rfp_id AND anbieter_id = _anbieter_id;

  -- Update mandate status to active
  UPDATE mandates
  SET status = 'active',
      updated_at = NOW()
  WHERE id = v_mandate_id;

  RETURN jsonb_build_object(
    'success', true, 
    'mandate_id', v_mandate_id,
    'rfp_id', _rfp_id,
    'anbieter_id', _anbieter_id
  );
END;
$$;