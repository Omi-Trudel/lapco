-- Migration to fix TBV (Total Bid Value) display on Matter Dashboard
-- This migration:
-- 1. Updates accept_rfp_proposal to copy total_festpreis_amount to rfp_invitations.ttl_fixed_cap
-- 2. Backfills existing accepted invitations with TBV from anbieter_rfp_boards

-- Step 1: Drop and recreate accept_rfp_proposal function with TBV copy
DROP FUNCTION IF EXISTS public.accept_rfp_proposal(uuid, uuid, uuid);

CREATE OR REPLACE FUNCTION public.accept_rfp_proposal(
  _rfp_id uuid,
  _anbieter_id uuid,
  _accepted_by uuid DEFAULT auth.uid()
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_mandate_id uuid;
  v_new_mandate_id uuid;
  v_original_mandate_title text;
  v_original_mandate_desc text;
  v_original_matter_type text;
  v_original_org_id uuid;
  v_board_data jsonb;
  v_work_package jsonb;
  v_wp_id text;
  v_new_wp_id uuid;
  v_phase_id text;
  v_bucket_id text;
  v_result jsonb;
  v_tbv numeric;  -- TBV variable
BEGIN
  -- 1. Validate RFP and anbieter exist
  IF NOT EXISTS (
    SELECT 1 FROM rfps WHERE id = _rfp_id
  ) THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'RFP not found'
    );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM rfp_invitations 
    WHERE rfp_id = _rfp_id AND anbieter_id = _anbieter_id
  ) THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Invitation not found'
    );
  END IF;

  -- 2. Get original mandate details
  SELECT m.id, m.title, m.description, m.matter_type, m.organization_id
  INTO v_mandate_id, v_original_mandate_title, v_original_mandate_desc, v_original_matter_type, v_original_org_id
  FROM rfps r
  JOIN mandates m ON m.id = r.mandate_id
  WHERE r.id = _rfp_id;

  IF v_mandate_id IS NULL THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Mandate not found for RFP'
    );
  END IF;

  -- 3. Get winning bidder's board data and TBV
  SELECT board_data, total_festpreis_amount 
  INTO v_board_data, v_tbv
  FROM anbieter_rfp_boards
  WHERE rfp_id = _rfp_id AND anbieter_id = _anbieter_id;

  IF v_board_data IS NULL THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'No proposal data found for this bidder'
    );
  END IF;

  -- 4. Freeze the original mandate (make it a proposal template)
  UPDATE mandates
  SET 
    is_proposal_template = true,
    frozen_at = NOW(),
    source_rfp_id = _rfp_id,
    status = 'archived',  -- Freeze it so it doesn't appear in active lists
    updated_at = NOW()
  WHERE id = v_mandate_id;

  -- 5. Create new active mandate (copy of the winning proposal)
  INSERT INTO mandates (
    title,
    description,
    matter_type,
    status,
    owner_id,
    organization_id,
    active_copy_of,
    source_rfp_id,
    confidential
  )
  SELECT
    m.title || ' (Active)',  -- Distinguish active copy
    m.description,
    m.matter_type,
    'active',  -- Set to active immediately
    m.owner_id,
    m.organization_id,
    m.id,  -- Link back to frozen template
    _rfp_id,
    m.confidential
  FROM mandates m
  WHERE m.id = v_mandate_id
  RETURNING id INTO v_new_mandate_id;

  -- 6. Copy work packages from winning bidder's board_data to new mandate
  FOR v_work_package IN 
    SELECT * FROM jsonb_array_elements(COALESCE(v_board_data->'work_packages', v_board_data->'workPackages', '[]'::jsonb))
  LOOP
    v_wp_id := v_work_package->>'id';
    v_phase_id := v_work_package->>'phase_id';
    v_bucket_id := v_work_package->>'bucket_id';
    
    -- Insert work package with all proposal data
    INSERT INTO mandate_work_packages (
      mandate_id,
      work_package_id,
      title,
      description,
      phase_id,
      bucket_id,
      status,
      position,
      in_scope,
      out_of_scope,
      assumptions,
      pricing_type,
      pricing_details,
      questions,
      external_comments,
      currency,
      owner_id
    )
    VALUES (
      v_new_mandate_id,
      v_wp_id,
      v_work_package->>'title',
      v_work_package->>'description',
      v_phase_id,
      v_bucket_id,
      COALESCE(v_work_package->>'status', 'open'),
      COALESCE((v_work_package->>'position')::integer, 0),
      COALESCE(
        ARRAY(SELECT jsonb_array_elements_text(v_work_package->'in_scope')),
        '{}'::text[]
      ),
      COALESCE(
        ARRAY(SELECT jsonb_array_elements_text(v_work_package->'out_of_scope')),
        '{}'::text[]
      ),
      v_work_package->>'assumptions',
      COALESCE(v_work_package->>'pricing_type', 'aufwand'),
      jsonb_build_object(
        'total_amount', v_work_package->'pricing_details'->'total_amount',
        'cap_amount', v_work_package->'pricing_details'->'cap_amount',
        'indicative_amount', v_work_package->'pricing_details'->'indicative_amount',
        'hourly_rates', COALESCE(v_work_package->'pricing_details'->'hourly_rates', '{}'::jsonb),
        'currency', COALESCE(v_work_package->'pricing_details'->>'currency', 'EUR')
      ),
      COALESCE(v_work_package->'questions', '[]'::jsonb),
      v_work_package->>'external_comments',
      COALESCE(v_work_package->>'currency', 'EUR'),
      _accepted_by
    )
    RETURNING id INTO v_new_wp_id;
  END LOOP;

  -- 7. Update RFP invitation status AND copy TBV
  UPDATE rfp_invitations
  SET 
    status = 'accepted',
    accepted_at = NOW(),
    accepted_by = _accepted_by,
    ttl_fixed_cap = COALESCE(v_tbv, 0),  -- Copy TBV from anbieter_rfp_boards
    updated_at = NOW()
  WHERE rfp_id = _rfp_id AND anbieter_id = _anbieter_id;

  -- 8. Update RFP status
  UPDATE rfps
  SET 
    status = 'awarded',
    updated_at = NOW()
  WHERE id = _rfp_id;

  -- 9. Reject other invitations
  UPDATE rfp_invitations
  SET 
    status = 'rejected',
    updated_at = NOW()
  WHERE rfp_id = _rfp_id 
    AND anbieter_id != _anbieter_id
    AND status NOT IN ('accepted', 'rejected');

  -- 10. Calculate and store savings
  PERFORM calculate_and_update_rfp_savings(_rfp_id);

  -- 11. Return success with new mandate details
  RETURN jsonb_build_object(
    'success', true,
    'original_mandate_id', v_mandate_id,
    'new_active_mandate_id', v_new_mandate_id,
    'frozen_at', NOW(),
    'tbv_copied', v_tbv,
    'work_packages_copied', (
      SELECT COUNT(*) FROM mandate_work_packages WHERE mandate_id = v_new_mandate_id
    )
  );

EXCEPTION
  WHEN others THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', SQLERRM,
      'detail', SQLSTATE
    );
END;
$function$;

-- Step 2: Backfill existing accepted invitations with TBV
UPDATE rfp_invitations ri
SET ttl_fixed_cap = COALESCE(arb.total_festpreis_amount, 0)
FROM anbieter_rfp_boards arb
WHERE ri.rfp_id = arb.rfp_id 
  AND ri.anbieter_id = arb.anbieter_id
  AND ri.accepted_at IS NOT NULL
  AND ri.status = 'accepted'
  AND (ri.ttl_fixed_cap = 0 OR ri.ttl_fixed_cap IS NULL);

-- Add comment documenting the change
COMMENT ON COLUMN rfp_invitations.ttl_fixed_cap IS 'Total Bid Value (TBV) - copied from anbieter_rfp_boards.total_festpreis_amount upon acceptance';