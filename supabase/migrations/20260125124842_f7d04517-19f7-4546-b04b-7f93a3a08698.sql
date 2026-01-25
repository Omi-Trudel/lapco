-- =====================================================
-- PHASE 1: SECURITY & COMPLIANCE FOUNDATION
-- Fixed version - drops functions before recreating
-- =====================================================

-- =====================================================
-- STEP 1: Fix search_path for all 7 functions
-- =====================================================

-- 1.1 update_updated_at_column
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 1.2 update_budget_timestamp
CREATE OR REPLACE FUNCTION public.update_budget_timestamp()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 1.3 update_conflict_version
CREATE OR REPLACE FUNCTION public.update_conflict_version()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.version = COALESCE(OLD.version, 0) + 1;
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 1.4 update_kyc_document_updated_at
CREATE OR REPLACE FUNCTION public.update_kyc_document_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 1.5 update_submission_activity
CREATE OR REPLACE FUNCTION public.update_submission_activity()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.last_activity_at = now();
  RETURN NEW;
END;
$$;

-- 1.6 Drop and recreate deallocate_invoice with correct parameter name
DROP FUNCTION IF EXISTS public.deallocate_invoice(uuid);

CREATE FUNCTION public.deallocate_invoice(p_invoice_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_deleted_count integer;
BEGIN
  DELETE FROM invoice_allocations WHERE invoice_id = p_invoice_id;
  GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
  
  UPDATE invoices 
  SET allocation_status = 'unallocated', updated_at = now()
  WHERE id = p_invoice_id;

  RETURN jsonb_build_object('success', true, 'deleted_allocations', v_deleted_count);
END;
$$;

-- 1.7 allocate_invoice_to_work_packages - add search_path
DROP FUNCTION IF EXISTS public.allocate_invoice_to_work_packages(uuid, jsonb);

CREATE FUNCTION public.allocate_invoice_to_work_packages(
  p_invoice_id uuid,
  p_allocations jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_allocation jsonb;
  v_work_package_id uuid;
  v_amount numeric;
  v_total_allocated numeric := 0;
  v_invoice_amount numeric;
  v_result jsonb := '[]'::jsonb;
BEGIN
  SELECT amount INTO v_invoice_amount FROM invoices WHERE id = p_invoice_id;
  
  IF v_invoice_amount IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Invoice not found');
  END IF;

  FOR v_allocation IN SELECT * FROM jsonb_array_elements(p_allocations)
  LOOP
    v_work_package_id := (v_allocation->>'work_package_id')::uuid;
    v_amount := (v_allocation->>'amount')::numeric;
    
    INSERT INTO invoice_allocations (invoice_id, work_package_id, allocated_amount)
    VALUES (p_invoice_id, v_work_package_id, v_amount)
    ON CONFLICT (invoice_id, work_package_id) 
    DO UPDATE SET allocated_amount = EXCLUDED.allocated_amount, updated_at = now();
    
    v_total_allocated := v_total_allocated + v_amount;
    v_result := v_result || jsonb_build_object('work_package_id', v_work_package_id, 'amount', v_amount);
  END LOOP;

  UPDATE invoices 
  SET allocation_status = CASE 
    WHEN v_total_allocated >= v_invoice_amount THEN 'fully_allocated'
    WHEN v_total_allocated > 0 THEN 'partially_allocated'
    ELSE 'unallocated'
  END,
  updated_at = now()
  WHERE id = p_invoice_id;

  RETURN jsonb_build_object('success', true, 'allocations', v_result, 'total_allocated', v_total_allocated);
END;
$$;