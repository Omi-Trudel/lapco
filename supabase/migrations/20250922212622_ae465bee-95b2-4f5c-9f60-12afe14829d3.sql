-- Phase 1: Drop the problematic trigger that causes circular calls
DROP TRIGGER IF EXISTS trg_optimized_refresh_board_total_on_submission ON external_work_package_submissions;

-- Phase 2: Create a manual refresh function that can be called from application code
CREATE OR REPLACE FUNCTION public.manual_refresh_board_total(
  _rfp_id uuid, 
  _anbieter_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_total numeric;
  board_exists boolean;
BEGIN
  -- Check if the board exists
  SELECT EXISTS(
    SELECT 1 FROM anbieter_rfp_boards 
    WHERE rfp_id = _rfp_id AND anbieter_id = _anbieter_id
  ) INTO board_exists;
  
  IF NOT board_exists THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Board not found for this RFP and Anbieter combination'
    );
  END IF;
  
  -- Calculate total using existing function
  SELECT calculate_festpreis_total(_rfp_id, _anbieter_id, board_data)
  INTO new_total
  FROM anbieter_rfp_boards
  WHERE rfp_id = _rfp_id AND anbieter_id = _anbieter_id;
  
  -- Update only the total field (this won't trigger the problematic trigger since we dropped it)
  UPDATE anbieter_rfp_boards
  SET total_festpreis_amount = COALESCE(new_total, 0),
      updated_at = now()
  WHERE rfp_id = _rfp_id AND anbieter_id = _anbieter_id;
  
  RETURN jsonb_build_object(
    'success', true,
    'rfp_id', _rfp_id,
    'anbieter_id', _anbieter_id,
    'new_total', COALESCE(new_total, 0)
  );
  
EXCEPTION
  WHEN others THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', SQLERRM,
      'rfp_id', _rfp_id,
      'anbieter_id', _anbieter_id
    );
END;
$$;