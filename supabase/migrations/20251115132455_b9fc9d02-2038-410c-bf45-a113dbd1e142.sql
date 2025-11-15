-- Fix accept_rfp_proposal to set rfp_invitations.status to 'awarded'
CREATE OR REPLACE FUNCTION public.accept_rfp_proposal(
  v_rfp_invitation_id UUID,
  v_accepted_by UUID DEFAULT auth.uid()
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO public
AS $$
DECLARE
  v_rfp_id UUID;
  v_anbieter_id UUID;
  v_matter_type TEXT;
  v_mandate_title TEXT;
  v_mandate_description TEXT;
  v_organization_id UUID;
  v_new_mandate_id UUID;
  v_board_data JSONB;
  v_tbv NUMERIC := 0;
  v_template_id UUID;
BEGIN
  -- Get RFP invitation details
  SELECT 
    ri.rfp_id,
    ri.anbieter_id,
    r.matter_type,
    r.title,
    r.description,
    r.organization_id
  INTO 
    v_rfp_id,
    v_anbieter_id,
    v_matter_type,
    v_mandate_title,
    v_mandate_description,
    v_organization_id
  FROM rfp_invitations ri
  JOIN rfps r ON r.id = ri.rfp_id
  WHERE ri.id = v_rfp_invitation_id;

  IF v_rfp_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'RFP invitation not found');
  END IF;

  -- Get board data and calculate TBV
  SELECT board_data INTO v_board_data
  FROM anbieter_rfp_boards
  WHERE rfp_id = v_rfp_id AND anbieter_id = v_anbieter_id;

  IF v_board_data IS NOT NULL THEN
    v_tbv := calculate_festpreis_total(v_rfp_id, v_anbieter_id, v_board_data);
  END IF;

  -- Get template_id from RFP
  SELECT template_id INTO v_template_id
  FROM rfps
  WHERE id = v_rfp_id;

  -- Create new mandate
  INSERT INTO mandates (
    title,
    description,
    matter_type,
    status,
    owner_id,
    organization_id,
    selected_anbieter_id,
    template_id,
    tbv
  )
  VALUES (
    v_mandate_title,
    v_mandate_description,
    v_matter_type,
    'active',
    v_accepted_by,
    v_organization_id,
    v_anbieter_id,
    v_template_id,
    v_tbv
  )
  RETURNING id INTO v_new_mandate_id;

  -- Update RFP invitation status to 'awarded' (CRITICAL FIX)
  UPDATE rfp_invitations
  SET status = 'awarded', updated_at = now()
  WHERE id = v_rfp_invitation_id;

  -- Update other invitations for same RFP to 'not_awarded'
  UPDATE rfp_invitations
  SET status = 'not_awarded', updated_at = now()
  WHERE rfp_id = v_rfp_id 
    AND id != v_rfp_invitation_id
    AND status != 'conflict_identified';

  -- Update RFP status to 'awarded'
  UPDATE rfps
  SET status = 'awarded', updated_at = now()
  WHERE id = v_rfp_id;

  -- Call auto_create_budget_commitment to handle budget allocation
  PERFORM auto_create_budget_commitment(
    v_new_mandate_id,
    v_rfp_invitation_id,
    v_tbv
  );

  RETURN jsonb_build_object(
    'success', true,
    'mandate_id', v_new_mandate_id,
    'tbv', v_tbv,
    'anbieter_id', v_anbieter_id
  );

EXCEPTION
  WHEN OTHERS THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', SQLERRM
    );
END;
$$;

-- Manually create budget commitment for Budget Test mandate (only if it doesn't exist)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM budget_commitments 
    WHERE mandate_id = 'e5cfa63a-8a44-4611-8128-a19060070443'
  ) THEN
    INSERT INTO budget_commitments (
      budget_allocation_id,
      mandate_id,
      rfp_invitation_id,
      commitment_amount,
      consumed_amount,
      status,
      commitment_date
    )
    VALUES (
      '05a10427-0484-4345-8de7-76fede699831',  -- M&A Allocation
      'e5cfa63a-8a44-4611-8128-a19060070443',  -- Budget Test Mandate
      '78fc243b-853d-4f3f-8cb4-f50809740609',  -- RFP Invitation
      200000,                                   -- €200,000 TBV
      0,                                        -- No consumption yet
      'active',
      now()
    );

    -- Update reserved_amount in budget_allocations for M&A
    UPDATE budget_allocations
    SET 
      reserved_amount = reserved_amount + 200000,
      updated_at = now()
    WHERE id = '05a10427-0484-4345-8de7-76fede699831';
  END IF;
END $$;