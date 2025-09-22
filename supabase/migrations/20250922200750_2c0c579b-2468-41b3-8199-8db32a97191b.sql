-- Fix the security warnings by setting proper search_path for functions
-- This addresses the "Function Search Path Mutable" warnings

-- Update existing functions to have proper search_path
CREATE OR REPLACE FUNCTION public.parse_de_number(txt text)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  s text;
BEGIN
  IF txt IS NULL THEN RETURN NULL; END IF;
  s := btrim(txt);
  IF s = '' OR lower(s) = 'null' THEN RETURN NULL; END IF;
  IF position(',' in s) > 0 THEN
    s := replace(replace(s, '.', ''), ',', '.');
  END IF;
  BEGIN
    RETURN s::numeric;
  EXCEPTION WHEN others THEN
    RETURN NULL;
  END;
END;
$$;

CREATE OR REPLACE FUNCTION public.calculate_festpreis_total(_rfp_id uuid, _anbieter_id uuid, _board_data jsonb)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  total_board NUMERIC := 0;
  total_external NUMERIC := 0;
  wp JSONB;
  wp_id TEXT;
  fp_val TEXT;
  ext_wp_ids TEXT[] := ARRAY[]::TEXT[];
BEGIN
  -- Sum external submissions (prefer these if present) - now includes both draft and submitted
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
    AND ewps.status IN ('submitted', 'draft')  -- Include both submitted and draft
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
    AND ewps.status IN ('submitted', 'draft')  -- Include both submitted and draft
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