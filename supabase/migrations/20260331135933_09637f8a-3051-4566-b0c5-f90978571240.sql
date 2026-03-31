CREATE OR REPLACE FUNCTION public.auto_create_budget_commitment(
  p_mandate_id uuid,
  p_rfp_invitation_id uuid,
  p_tbv_amount numeric
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_matter_type text;
  v_organization_id uuid;
  v_annual_budget_id uuid;
  v_allocation_id uuid;
  v_commitment_id uuid;
  v_allocated_amount numeric;
BEGIN
  RAISE NOTICE '[auto_create_budget_commitment] Starting for mandate: %, TBV: %', p_mandate_id, p_tbv_amount;
  
  SELECT matter_type, organization_id
  INTO v_matter_type, v_organization_id
  FROM mandates
  WHERE id = p_mandate_id;
  
  IF v_matter_type IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Mandate not found');
  END IF;
  
  -- Find annual budget: prefer approved, fall back to draft
  SELECT id INTO v_annual_budget_id
  FROM annual_budgets
  WHERE organization_id = v_organization_id
    AND fiscal_year = EXTRACT(YEAR FROM CURRENT_DATE)
    AND status IN ('approved', 'draft')
  ORDER BY
    CASE status WHEN 'approved' THEN 0 ELSE 1 END,
    created_at DESC
  LIMIT 1;
  
  IF v_annual_budget_id IS NULL THEN
    RETURN jsonb_build_object(
      'success', false, 
      'error', 'No annual budget found for organization',
      'requires_manual_allocation', true
    );
  END IF;
  
  SELECT id, allocated_amount INTO v_allocation_id, v_allocated_amount
  FROM budget_allocations
  WHERE annual_budget_id = v_annual_budget_id
    AND matter_type = v_matter_type
  LIMIT 1;
  
  IF v_allocation_id IS NULL THEN
    INSERT INTO budget_allocations (
      annual_budget_id, matter_type, allocated_amount, reserved_amount, consumed_amount, notes
    ) VALUES (
      v_annual_budget_id, v_matter_type, p_tbv_amount, 0, 0,
      'Auto-created for mandate ' || p_mandate_id
    )
    RETURNING id, allocated_amount INTO v_allocation_id, v_allocated_amount;
  END IF;
  
  INSERT INTO budget_commitments (
    mandate_id, budget_allocation_id, rfp_invitation_id,
    commitment_amount, consumed_amount, status, commitment_date
  ) VALUES (
    p_mandate_id, v_allocation_id, p_rfp_invitation_id,
    p_tbv_amount, 0, 'active', now()
  )
  RETURNING id INTO v_commitment_id;
  
  UPDATE budget_allocations
  SET reserved_amount = reserved_amount + p_tbv_amount, updated_at = now()
  WHERE id = v_allocation_id;
  
  RETURN jsonb_build_object(
    'success', true,
    'commitment_id', v_commitment_id,
    'allocation_id', v_allocation_id,
    'reserved_amount', p_tbv_amount,
    'annual_budget_id', v_annual_budget_id
  );
  
EXCEPTION
  WHEN others THEN
    RETURN jsonb_build_object('success', false, 'error', SQLERRM, 'detail', SQLSTATE);
END;
$function$;