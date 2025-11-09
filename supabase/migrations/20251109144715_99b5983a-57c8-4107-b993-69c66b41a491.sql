-- Update calculate_festpreis_total to include 'final' status submissions
CREATE OR REPLACE FUNCTION public.calculate_festpreis_total(_rfp_id uuid, _anbieter_id uuid, _board_data jsonb)
 RETURNS numeric
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  total_festpreis NUMERIC := 0;
  total_cap NUMERIC := 0;
  total_aufwand NUMERIC := 0;
  total_external NUMERIC := 0;
  wp JSONB;
  wp_id TEXT;
  pricing_type_val TEXT;
  price_val TEXT;
  ext_wp_ids TEXT[] := ARRAY[]::TEXT[];
BEGIN
  -- Sum ALL external submissions (Festpreis, Cap, and Aufwand) - includes draft, submitted, and final
  SELECT COALESCE(
    SUM(
      COALESCE(
        parse_de_number(ewps.pricing_data->>'fixed_price'),
        parse_de_number(ewps.pricing_data->>'total_amount'),
        parse_de_number(ewps.pricing_data->>'cap_amount'),
        parse_de_number(ewps.pricing_data->>'indicative_amount'),
        parse_de_number(ewps.pricing_data->>'estimated_total')
      )
    ), 0
  )
  INTO total_external
  FROM external_work_package_submissions ewps
  JOIN rfp_invitations ri ON ri.id = ewps.rfp_invitation_id
  WHERE ri.rfp_id = _rfp_id
    AND ri.anbieter_id = _anbieter_id
    AND ewps.status IN ('submitted', 'draft', 'final');

  -- Collect external work package ids to avoid double counting
  SELECT COALESCE(array_agg(ewps.work_package_id::text), ARRAY[]::text[])
  INTO ext_wp_ids
  FROM external_work_package_submissions ewps
  JOIN rfp_invitations ri ON ri.id = ewps.rfp_invitation_id
  WHERE ri.rfp_id = _rfp_id
    AND ri.anbieter_id = _anbieter_id
    AND ewps.status IN ('submitted', 'draft', 'final');

  -- Sum board data for work packages NOT in external submissions
  FOR wp IN 
    SELECT * FROM jsonb_array_elements(COALESCE(_board_data->'work_packages', _board_data->'workPackages', '[]'::jsonb))
  LOOP
    wp_id := wp->>'id';
    -- Skip if external submission exists for this WP
    IF wp_id IS NOT NULL AND ext_wp_ids @> ARRAY[wp_id] THEN
      CONTINUE;
    END IF;

    -- Get pricing type
    pricing_type_val := LOWER(COALESCE(
      wp->>'pricing_type',
      wp->>'pricing',
      wp->>'fee_model',
      ''
    ));

    -- Sum based on pricing type
    IF pricing_type_val IN ('festpreis', 'fixed_fee', 'fixed') THEN
      -- Festpreis
      price_val := COALESCE(
        wp->'pricing_details'->>'fixed_price',
        wp->'pricing_details'->>'total_amount',
        wp->>'fixed_price',
        wp->>'total_amount'
      );
      IF price_val IS NOT NULL AND btrim(price_val) <> '' THEN
        total_festpreis := total_festpreis + COALESCE(parse_de_number(price_val), 0);
      END IF;
      
    ELSIF pricing_type_val = 'cap' THEN
      -- Cap
      price_val := COALESCE(
        wp->'pricing_details'->>'cap_amount',
        wp->>'cap_amount'
      );
      IF price_val IS NOT NULL AND btrim(price_val) <> '' THEN
        total_cap := total_cap + COALESCE(parse_de_number(price_val), 0);
      END IF;
      
    ELSIF pricing_type_val IN ('aufwand', 'hourly', 'time_and_materials') THEN
      -- Aufwand / Indikative Gesamtpreis
      price_val := COALESCE(
        wp->'pricing_details'->>'indicative_amount',
        wp->'pricing_details'->>'estimated_total',
        wp->>'indicative_amount',
        wp->>'estimated_total'
      );
      IF price_val IS NOT NULL AND btrim(price_val) <> '' THEN
        total_aufwand := total_aufwand + COALESCE(parse_de_number(price_val), 0);
      END IF;
    END IF;
  END LOOP;

  -- Return complete TBV: external submissions + board data (Festpreis + Cap + Aufwand)
  RETURN COALESCE(total_external, 0) + COALESCE(total_festpreis, 0) + COALESCE(total_cap, 0) + COALESCE(total_aufwand, 0);
END;
$function$;

-- Recalculate TBV for all boards again with the corrected function
ALTER TABLE anbieter_rfp_boards DISABLE TRIGGER ALL;

UPDATE anbieter_rfp_boards
SET total_festpreis_amount = calculate_festpreis_total(rfp_id, anbieter_id, board_data),
    updated_at = now();

ALTER TABLE anbieter_rfp_boards ENABLE TRIGGER ALL;