-- Step 1: Create helper function to build hourly_rates JSON from flat pricing_data
CREATE OR REPLACE FUNCTION build_hourly_rates_from_submission(pricing_data jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN jsonb_build_object(
    'equity_partner', NULLIF((pricing_data->>'rate_equity_partner')::numeric, 0),
    'partner', NULLIF((pricing_data->>'rate_partner')::numeric, 0),
    'counsel', NULLIF((pricing_data->>'rate_counsel')::numeric, 0),
    'senior_associate', NULLIF((pricing_data->>'rate_senior_associate')::numeric, 0),
    'associate', NULLIF((pricing_data->>'rate_associate')::numeric, 0),
    'junior_associate', NULLIF((pricing_data->>'rate_junior_associate')::numeric, 0),
    'associate_8', NULLIF((pricing_data->>'rate_associate_8')::numeric, 0),
    'associate_7', NULLIF((pricing_data->>'rate_associate_7')::numeric, 0),
    'associate_6', NULLIF((pricing_data->>'rate_associate_6')::numeric, 0),
    'associate_5', NULLIF((pricing_data->>'rate_associate_5')::numeric, 0),
    'associate_4', NULLIF((pricing_data->>'rate_associate_4')::numeric, 0),
    'associate_3', NULLIF((pricing_data->>'rate_associate_3')::numeric, 0),
    'associate_2', NULLIF((pricing_data->>'rate_associate_2')::numeric, 0),
    'associate_1', NULLIF((pricing_data->>'rate_associate_1')::numeric, 0)
  );
END;
$$;

-- Step 2: Drop existing accept_rfp_proposal function
DROP FUNCTION IF EXISTS accept_rfp_proposal(uuid, uuid);

-- Step 3: Create new accept_rfp_proposal with pricing data enrichment
CREATE FUNCTION accept_rfp_proposal(
  rfp_invitation_id uuid,
  accepted_by uuid DEFAULT auth.uid()
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_rfp_id uuid;
  v_anbieter_id uuid;
  v_mandate_id uuid;
  v_board_data jsonb;
  v_work_package jsonb;
  v_wp_id text;
  v_submitted_pricing jsonb;
  v_enriched_pricing_details jsonb;
  v_pricing_type text;
BEGIN
  -- Get RFP and Anbieter info
  SELECT rfp_id, anbieter_id 
  INTO v_rfp_id, v_anbieter_id
  FROM rfp_invitations
  WHERE id = rfp_invitation_id;

  IF v_rfp_id IS NULL OR v_anbieter_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'RFP invitation not found');
  END IF;

  -- Get mandate associated with this RFP
  SELECT id INTO v_mandate_id
  FROM mandates
  WHERE source_rfp_id = v_rfp_id;

  IF v_mandate_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'No mandate found for this RFP');
  END IF;

  -- Get board data for this anbieter
  SELECT board_data INTO v_board_data
  FROM anbieter_rfp_boards
  WHERE rfp_id = v_rfp_id AND anbieter_id = v_anbieter_id;

  IF v_board_data IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'No board data found for this anbieter');
  END IF;

  -- Copy work packages to mandate_work_packages with enriched pricing data
  FOR v_work_package IN 
    SELECT * FROM jsonb_array_elements(
      COALESCE(v_board_data->'workPackages', v_board_data->'work_packages', '[]'::jsonb)
    )
  LOOP
    v_wp_id := v_work_package->>'id';
    
    -- Get submitted pricing data from external_work_package_submissions
    SELECT pricing_data INTO v_submitted_pricing
    FROM external_work_package_submissions
    WHERE rfp_invitation_id = rfp_invitation_id
      AND work_package_id = v_wp_id;

    -- Get pricing type
    v_pricing_type := COALESCE(
      v_work_package->>'pricing_type',
      v_work_package->>'fee_model',
      'aufwand'
    );

    -- Build enriched pricing_details by merging submitted data
    v_enriched_pricing_details := jsonb_build_object(
      'currency', 'EUR',
      'total_amount', COALESCE(
        (v_submitted_pricing->>'fixed_price')::numeric,
        (v_work_package->'pricing_details'->>'total_amount')::numeric
      ),
      'cap_amount', COALESCE(
        (v_submitted_pricing->>'cap_amount')::numeric,
        (v_work_package->'pricing_details'->>'cap_amount')::numeric
      ),
      'indicative_amount', COALESCE(
        (v_submitted_pricing->>'indicative_amount')::numeric,
        (v_work_package->'pricing_details'->>'indicative_amount')::numeric
      ),
      'hourly_rates', CASE
        WHEN v_submitted_pricing IS NOT NULL THEN build_hourly_rates_from_submission(v_submitted_pricing)
        ELSE COALESCE(v_work_package->'pricing_details'->'hourly_rates', '{}'::jsonb)
      END
    );

    -- Insert or update mandate_work_packages
    INSERT INTO mandate_work_packages (
      mandate_id,
      work_package_id,
      title,
      description,
      phase_id,
      bucket_id,
      position,
      status,
      in_scope,
      out_of_scope,
      assumptions,
      pricing_type,
      pricing_details,
      currency,
      timesheet_code
    )
    VALUES (
      v_mandate_id,
      v_wp_id,
      v_work_package->>'title',
      v_work_package->>'description',
      v_work_package->>'phase_id',
      v_work_package->>'bucket_id',
      COALESCE((v_work_package->>'position')::integer, 0),
      COALESCE(v_work_package->>'status', 'open'),
      COALESCE(v_work_package->'in_scope', '[]'::jsonb),
      COALESCE(v_work_package->'out_of_scope', '[]'::jsonb),
      COALESCE(v_work_package->>'assumptions', ''),
      v_pricing_type,
      v_enriched_pricing_details,
      'EUR',
      v_work_package->>'timesheet_code'
    )
    ON CONFLICT (mandate_id, work_package_id) DO UPDATE
    SET 
      pricing_details = EXCLUDED.pricing_details,
      updated_at = now();
  END LOOP;

  -- Update invitation status to accepted
  UPDATE rfp_invitations
  SET status = 'accepted', updated_at = now()
  WHERE id = rfp_invitation_id;

  -- Update mandate status
  UPDATE mandates
  SET status = 'awarded', awarded_anbieter_id = v_anbieter_id, updated_at = now()
  WHERE id = v_mandate_id;

  RETURN jsonb_build_object(
    'success', true,
    'mandate_id', v_mandate_id,
    'anbieter_id', v_anbieter_id
  );
END;
$$;

-- Step 4: Repair existing mandates - backfill missing pricing data
UPDATE mandate_work_packages mwp
SET 
  pricing_details = jsonb_build_object(
    'currency', 'EUR',
    'total_amount', COALESCE(
      (sub.pricing_data->>'fixed_price')::numeric,
      (mwp.pricing_details->>'total_amount')::numeric
    ),
    'cap_amount', COALESCE(
      (sub.pricing_data->>'cap_amount')::numeric,
      (mwp.pricing_details->>'cap_amount')::numeric
    ),
    'indicative_amount', COALESCE(
      (sub.pricing_data->>'indicative_amount')::numeric,
      (mwp.pricing_details->>'indicative_amount')::numeric
    ),
    'hourly_rates', build_hourly_rates_from_submission(sub.pricing_data)
  ),
  updated_at = now()
FROM external_work_package_submissions sub
JOIN rfp_invitations inv ON inv.id = sub.rfp_invitation_id
JOIN mandates m ON m.source_rfp_id = inv.rfp_id
WHERE 
  mwp.mandate_id = m.id
  AND inv.status = 'accepted'
  AND sub.work_package_id = mwp.work_package_id
  AND sub.pricing_data IS NOT NULL;