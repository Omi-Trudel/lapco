-- Fix auction initial price calculation to use dynamic TBV calculation
-- instead of stale total_festpreis_amount column

CREATE OR REPLACE FUNCTION public.create_auction_from_rfp(
  _rfp_id uuid,
  _auction_config jsonb,
  _selected_bidder_ids uuid[] DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  _auction_id uuid;
  _invitation RECORD;
  _bidder_id uuid;
  _initial_price numeric;
  _calculated_tbv numeric;
  _bidder_color text;
  _color_index integer := 0;
  _colors text[] := ARRAY['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'];
BEGIN
  -- Validate required config fields
  IF _auction_config->>'project_name' IS NULL OR 
     _auction_config->>'start_time' IS NULL OR 
     _auction_config->>'scheduled_end_time' IS NULL THEN
    RAISE EXCEPTION 'Missing required auction configuration fields';
  END IF;

  -- Create the auction
  INSERT INTO public.auctions (
    project_name,
    start_time,
    scheduled_end_time,
    current_end_time,
    status,
    rfp_id,
    currency,
    minimum_bid_decrement,
    anti_sniping_window_min,
    anti_sniping_extension_min,
    max_extensions,
    reserve_price,
    visibility_mode,
    auction_phases,
    current_phase,
    created_by
  )
  VALUES (
    _auction_config->>'project_name',
    (_auction_config->>'start_time')::timestamp with time zone,
    (_auction_config->>'scheduled_end_time')::timestamp with time zone,
    (_auction_config->>'scheduled_end_time')::timestamp with time zone,
    'scheduled',
    _rfp_id,
    COALESCE(_auction_config->>'currency', 'EUR'),
    COALESCE((_auction_config->>'minimum_bid_decrement')::numeric, 1000),
    COALESCE((_auction_config->>'anti_sniping_window_min')::integer, 5),
    COALESCE((_auction_config->>'anti_sniping_extension_min')::integer, 5),
    COALESCE((_auction_config->>'max_extensions')::integer, 3),
    (_auction_config->>'reserve_price')::numeric,
    COALESCE(_auction_config->>'visibility_mode', 'open'),
    _auction_config->'auction_phases',
    'lobby'::auction_phase,
    auth.uid()
  )
  RETURNING id INTO _auction_id;

  -- Create bidders with DYNAMICALLY CALCULATED TBV from submissions
  FOR _invitation IN 
    SELECT 
      ri.id as invitation_id,
      ri.anbieter_id,
      a.name as anbieter_name,
      a.logo_url,
      arb.board_data
    FROM public.rfp_invitations ri
    JOIN public.anbieter a ON a.id = ri.anbieter_id
    LEFT JOIN public.anbieter_rfp_boards arb 
      ON arb.rfp_id = _rfp_id AND arb.anbieter_id = ri.anbieter_id
    WHERE ri.rfp_id = _rfp_id 
      AND ri.status IN ('submitted', 'accessed')
      AND (_selected_bidder_ids IS NULL OR ri.anbieter_id = ANY(_selected_bidder_ids))
  LOOP
    -- DYNAMICALLY CALCULATE TBV using existing function
    -- This sums: Festpreis + Cap + Indicative amounts from actual submission data
    _calculated_tbv := calculate_festpreis_total(
      _rfp_id, 
      _invitation.anbieter_id, 
      COALESCE(_invitation.board_data, '{}'::jsonb)
    );
    
    -- Use calculated TBV, fall back to 100000 if 0 or NULL
    _initial_price := COALESCE(NULLIF(_calculated_tbv, 0), 100000);
    
    -- Assign color
    _bidder_color := _colors[(_color_index % array_length(_colors, 1)) + 1];
    _color_index := _color_index + 1;
    
    -- Create bidder entry with accurate initial price
    INSERT INTO public.bidders (
      auction_id,
      anbieter_id,
      name,
      logo_url,
      initial_price,
      color,
      is_connected,
      connection_status
    )
    VALUES (
      _auction_id,
      _invitation.anbieter_id,
      _invitation.anbieter_name,
      _invitation.logo_url,
      _initial_price,
      _bidder_color,
      false,
      'pending'
    )
    RETURNING id INTO _bidder_id;
    
    -- Create access token for this bidder
    INSERT INTO public.auction_access_tokens (
      auction_id,
      anbieter_id,
      access_token,
      status
    )
    VALUES (
      _auction_id,
      _invitation.anbieter_id,
      generate_access_token(),
      'pending'
    );
  END LOOP;

  RETURN _auction_id;
END;
$function$;