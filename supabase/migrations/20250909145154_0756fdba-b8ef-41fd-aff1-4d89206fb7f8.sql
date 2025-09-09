-- 1) Add total_festpreis_amount column (idempotent)
ALTER TABLE anbieter_rfp_boards 
  ADD COLUMN IF NOT EXISTS total_festpreis_amount NUMERIC DEFAULT 0;

-- 2) Calculation function that does NOT read from the same table; it uses parameters
CREATE OR REPLACE FUNCTION public.calculate_festpreis_total(
  _rfp_id uuid,
  _anbieter_id uuid,
  _board_data jsonb
) RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public AS $$
DECLARE
  total_board NUMERIC := 0;
  total_external NUMERIC := 0;
  wp JSONB;
  wp_id TEXT;
  fp_val TEXT;
  ext_wp_ids TEXT[] := ARRAY[]::TEXT[];
BEGIN
  -- Sum external submissions (prefer these if present)
  SELECT COALESCE(
    SUM(
      COALESCE(
        parse_de_number(ewps.pricing_data->>'fixed_price'),
        parse_de_number(ewps.pricing_data->>'total_amount')
      )
    ), 0
  )
  INTO total_external
  FROM external_work_package_submissions ewps
  JOIN rfp_invitations ri ON ri.id = ewps.rfp_invitation_id
  WHERE ri.rfp_id = _rfp_id
    AND ri.anbieter_id = _anbieter_id
    AND ewps.status = 'submitted'
    AND (
      ewps.pricing_data ? 'fixed_price' OR
      ewps.pricing_data ? 'total_amount'
    );

  -- Collect external work package ids to avoid double counting with board data
  SELECT COALESCE(array_agg(ewps.work_package_id::text), ARRAY[]::text[])
  INTO ext_wp_ids
  FROM external_work_package_submissions ewps
  JOIN rfp_invitations ri ON ri.id = ewps.rfp_invitation_id
  WHERE ri.rfp_id = _rfp_id
    AND ri.anbieter_id = _anbieter_id
    AND ewps.status = 'submitted'
    AND (
      ewps.pricing_data ? 'fixed_price' OR
      ewps.pricing_data ? 'total_amount'
    );

  -- Sum board data Festpreis where no external submission exists for that work package
  FOR wp IN 
    SELECT * FROM jsonb_array_elements(COALESCE(_board_data->'work_packages', _board_data->'workPackages', '[]'::jsonb))
  LOOP
    wp_id := wp->>'id';
    -- Skip if external submission exists for this WP
    IF wp_id IS NOT NULL AND ext_wp_ids @> ARRAY[wp_id] THEN
      CONTINUE;
    END IF;

    IF (
         wp->>'pricing_type' = 'festpreis' OR 
         wp->>'pricing' = 'Festpreis' OR 
         wp->>'fee_model' = 'Festpreis'
       ) THEN
      -- Look for fixed price in various shapes
      fp_val := COALESCE(
        wp->'pricing_details'->>'fixed_price',
        wp->'pricing_details'->>'total_amount',
        wp->>'fixed_price',
        wp->>'total_amount'
      );
      IF fp_val IS NOT NULL AND btrim(fp_val) <> '' THEN
        total_board := total_board + COALESCE(parse_de_number(fp_val), 0);
      END IF;
    END IF;
  END LOOP;

  RETURN COALESCE(total_external, 0) + COALESCE(total_board, 0);
END;
$$;

-- 3) BEFORE trigger on boards to set total when board_data changes
CREATE OR REPLACE FUNCTION public.set_board_total_before()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public AS $$
BEGIN
  NEW.total_festpreis_amount := calculate_festpreis_total(NEW.rfp_id, NEW.anbieter_id, NEW.board_data);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_set_board_total_before ON anbieter_rfp_boards;
CREATE TRIGGER trg_set_board_total_before
  BEFORE INSERT OR UPDATE OF board_data ON anbieter_rfp_boards
  FOR EACH ROW
  EXECUTE FUNCTION public.set_board_total_before();

-- 4) AFTER trigger on external submissions to refresh affected board totals
CREATE OR REPLACE FUNCTION public.refresh_board_total_on_submission()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public AS $$
DECLARE
  v_rfp uuid;
  v_anbieter uuid;
BEGIN
  SELECT ri.rfp_id, ri.anbieter_id
  INTO v_rfp, v_anbieter
  FROM rfp_invitations ri
  WHERE ri.id = COALESCE(NEW.rfp_invitation_id, OLD.rfp_invitation_id);

  IF v_rfp IS NULL OR v_anbieter IS NULL THEN
    RETURN COALESCE(NEW, OLD);
  END IF;

  -- Update only the totals column to avoid firing the board_data trigger
  UPDATE anbieter_rfp_boards b
  SET total_festpreis_amount = calculate_festpreis_total(b.rfp_id, b.anbieter_id, b.board_data),
      updated_at = now()
  WHERE b.rfp_id = v_rfp AND b.anbieter_id = v_anbieter;

  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trg_refresh_board_total_on_submission ON external_work_package_submissions;
CREATE TRIGGER trg_refresh_board_total_on_submission
  AFTER INSERT OR UPDATE OR DELETE ON external_work_package_submissions
  FOR EACH ROW
  EXECUTE FUNCTION public.refresh_board_total_on_submission();

-- 5) Backfill existing rows
UPDATE anbieter_rfp_boards b
SET total_festpreis_amount = calculate_festpreis_total(b.rfp_id, b.anbieter_id, b.board_data)
WHERE b.id IS NOT NULL;