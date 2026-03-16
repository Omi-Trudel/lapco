
-- BUG-A6-03 Fix: Add TBV recalculation fallback in accept_rfp_proposal step 10
-- If total_festpreis_amount is NULL/0, recalculate dynamically before budget commitment

CREATE OR REPLACE FUNCTION public.accept_rfp_proposal(_rfp_id uuid, _anbieter_id uuid, _accepted_by uuid DEFAULT auth.uid())
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_mandate_id uuid;
  v_board_data jsonb;
  v_work_package jsonb;
  v_wp_id text;
  v_new_wp_id uuid;
  v_bucket_id text;
  v_tbv numeric;
  v_rfp_invitation_id uuid;
  v_budget_result jsonb;
BEGIN
  RAISE NOTICE '[accept_rfp_proposal] Starting with RFP: %, Anbieter: %', _rfp_id, _anbieter_id;
  
  -- 1. Validate RFP and anbieter exist
  IF NOT EXISTS (SELECT 1 FROM rfps WHERE id = _rfp_id) THEN
    RETURN jsonb_build_object('success', false, 'error', 'RFP not found');
  END IF;

  -- Get invitation ID
  SELECT id INTO v_rfp_invitation_id
  FROM rfp_invitations 
  WHERE rfp_id = _rfp_id AND anbieter_id = _anbieter_id;

  IF v_rfp_invitation_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Invitation not found');
  END IF;

  -- 2. Get original mandate ID
  SELECT m.id
  INTO v_mandate_id
  FROM rfps r
  JOIN mandates m ON m.id = r.mandate_id
  WHERE r.id = _rfp_id;

  IF v_mandate_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Mandate not found for RFP');
  END IF;

  -- 3. Get winning bidder's board data and TBV
  SELECT board_data, total_festpreis_amount 
  INTO v_board_data, v_tbv
  FROM anbieter_rfp_boards
  WHERE rfp_id = _rfp_id AND anbieter_id = _anbieter_id;

  IF v_board_data IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'No proposal data found for this bidder');
  END IF;

  -- 4. UPDATE MANDATE IN-PLACE (no freeze-and-copy)
  UPDATE mandates
  SET 
    status = 'instructed',
    source_rfp_id = _rfp_id,
    updated_at = NOW()
  WHERE id = v_mandate_id;

  RAISE NOTICE '[accept_rfp_proposal] Mandate % updated to instructed', v_mandate_id;

  -- 5. Copy work packages from winning bidder's board_data to the ORIGINAL mandate
  FOR v_work_package IN 
    SELECT * FROM jsonb_array_elements(COALESCE(v_board_data->'work_packages', v_board_data->'workPackages', '[]'::jsonb))
  LOOP
    v_wp_id := v_work_package->>'id';
    v_bucket_id := COALESCE(
      v_work_package->>'bucket_id',
      v_work_package->>'phase_id',
      'preparation'
    );
    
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
      v_mandate_id,
      v_wp_id,
      v_work_package->>'title',
      v_work_package->>'description',
      NULL,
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
    ON CONFLICT (mandate_id, work_package_id) DO NOTHING
    RETURNING id INTO v_new_wp_id;
  END LOOP;

  -- 6. Update RFP invitation status AND copy TBV
  UPDATE rfp_invitations
  SET 
    status = 'accepted',
    accepted_at = NOW(),
    accepted_by = _accepted_by,
    ttl_fixed_cap = COALESCE(v_tbv, 0),
    updated_at = NOW()
  WHERE rfp_id = _rfp_id AND anbieter_id = _anbieter_id;

  -- 7. Update RFP status
  UPDATE rfps
  SET 
    status = 'awarded',
    updated_at = NOW()
  WHERE id = _rfp_id;

  -- 8. Reject other invitations
  UPDATE rfp_invitations
  SET 
    status = 'rejected',
    updated_at = NOW()
  WHERE rfp_id = _rfp_id 
    AND anbieter_id != _anbieter_id
    AND status NOT IN ('accepted', 'rejected');

  -- 9. Calculate and store savings
  PERFORM calculate_and_update_rfp_savings(_rfp_id);

  -- 10. Create budget commitment (with TBV recalculation fallback)
  -- FIX BUG-A6-03: If v_tbv is NULL or 0, recalculate dynamically from submission data
  IF v_tbv IS NULL OR v_tbv <= 0 THEN
    RAISE NOTICE '[accept_rfp_proposal] TBV is NULL or 0, recalculating from submissions...';
    v_tbv := calculate_festpreis_total(_rfp_id, _anbieter_id, v_board_data);
    RAISE NOTICE '[accept_rfp_proposal] Recalculated TBV: %', v_tbv;
    
    -- Also update the stored total so it stays consistent
    UPDATE anbieter_rfp_boards
    SET total_festpreis_amount = COALESCE(v_tbv, 0),
        updated_at = NOW()
    WHERE rfp_id = _rfp_id AND anbieter_id = _anbieter_id;
  END IF;

  IF v_tbv IS NOT NULL AND v_tbv > 0 THEN
    v_budget_result := auto_create_budget_commitment(
      v_mandate_id,
      v_rfp_invitation_id,
      v_tbv
    );
  ELSE
    v_budget_result := jsonb_build_object('success', false, 'error', 'No TBV amount even after recalculation');
  END IF;

  RAISE NOTICE '[accept_rfp_proposal] Completed. Mandate: %, TBV: %, Budget: %', v_mandate_id, v_tbv, v_budget_result;

  -- 11. Return success with mandate details
  RETURN jsonb_build_object(
    'success', true,
    'mandate_id', v_mandate_id,
    'tbv_copied', v_tbv,
    'work_packages_copied', (
      SELECT COUNT(*) FROM mandate_work_packages WHERE mandate_id = v_mandate_id
    ),
    'budget_commitment', v_budget_result
  );

EXCEPTION
  WHEN others THEN
    RAISE NOTICE '[accept_rfp_proposal] Exception: %, SQLSTATE: %', SQLERRM, SQLSTATE;
    RETURN jsonb_build_object(
      'success', false,
      'error', SQLERRM,
      'sqlstate', SQLSTATE
    );
END;
$function$;
