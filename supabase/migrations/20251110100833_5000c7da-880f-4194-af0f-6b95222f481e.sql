-- Implement Matter Copy Architecture
-- Add new columns to mandates table to support proposal freezing and matter lifecycle

-- Step 1: Add new columns to mandates table
ALTER TABLE mandates 
ADD COLUMN IF NOT EXISTS is_proposal_template boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS active_copy_of uuid REFERENCES mandates(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS source_rfp_id uuid REFERENCES rfps(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS frozen_at timestamp with time zone;

-- Step 2: Create indexes for efficient queries
CREATE INDEX IF NOT EXISTS idx_mandates_is_proposal_template ON mandates(is_proposal_template);
CREATE INDEX IF NOT EXISTS idx_mandates_active_copy_of ON mandates(active_copy_of);
CREATE INDEX IF NOT EXISTS idx_mandates_source_rfp_id ON mandates(source_rfp_id);

-- Step 3: Add comments for documentation
COMMENT ON COLUMN mandates.is_proposal_template IS 'True if this mandate is a frozen proposal template (immutable baseline)';
COMMENT ON COLUMN mandates.active_copy_of IS 'References the original frozen proposal template that this active matter was copied from';
COMMENT ON COLUMN mandates.source_rfp_id IS 'References the RFP that created this mandate (for traceability)';
COMMENT ON COLUMN mandates.frozen_at IS 'Timestamp when this proposal template was frozen (upon acceptance)';

-- Step 4: Grandfather existing active matters
-- Mark them as NOT proposal templates, leave other new fields null
UPDATE mandates 
SET is_proposal_template = false
WHERE status = 'active';

-- Step 5: Drop old function and create new one with Matter Copy implementation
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

  -- 3. Get winning bidder's board data
  SELECT board_data INTO v_board_data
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

  -- 7. Update RFP invitation status
  UPDATE rfp_invitations
  SET 
    status = 'accepted',
    accepted_at = NOW(),
    accepted_by = _accepted_by,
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