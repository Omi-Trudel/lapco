-- Modify create_auction_from_rfp function to accept optional array of selected bidder IDs
-- This allows selective bidder invitation to auctions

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
BEGIN
  -- Create the auction
  INSERT INTO public.auctions (
    rfp_id,
    project_name,
    start_time,
    scheduled_end_time,
    current_end_time,
    currency,
    visibility_mode,
    comparison_value,
    auction_phases,
    min_participants,
    anti_sniping_window_min,
    anti_sniping_extension_min,
    max_extensions,
    status
  )
  VALUES (
    _rfp_id,
    _auction_config->>'title',
    (_auction_config->>'startTime')::timestamp with time zone,
    (_auction_config->>'endTime')::timestamp with time zone,
    (_auction_config->>'endTime')::timestamp with time zone,
    _auction_config->>'currency',
    _auction_config->>'visibilityMode',
    _auction_config->>'comparisonValue',
    _auction_config->'phases',
    COALESCE((_auction_config->>'minParticipants')::integer, 2),
    COALESCE((_auction_config->>'antiSnipingWindow')::integer, 5),
    COALESCE((_auction_config->>'antiSnipingExtension')::integer, 5),
    COALESCE((_auction_config->>'maxExtensions')::integer, 10),
    'setup'
  )
  RETURNING id INTO _auction_id;

  -- Create bidders and access tokens for invited anbieter
  -- Filter by selected_bidder_ids if provided
  FOR _invitation IN 
    SELECT 
      ri.anbieter_id,
      a.name,
      a.logo_url,
      arb.total_festpreis_amount
    FROM public.rfp_invitations ri
    JOIN public.anbieter a ON a.id = ri.anbieter_id
    LEFT JOIN public.anbieter_rfp_boards arb ON arb.rfp_id = _rfp_id AND arb.anbieter_id = ri.anbieter_id
    WHERE ri.rfp_id = _rfp_id 
      AND ri.status IN ('submitted', 'accessed')
      AND (_selected_bidder_ids IS NULL OR ri.anbieter_id = ANY(_selected_bidder_ids))
  LOOP
    -- Use submitted price or default
    _initial_price := COALESCE(_invitation.total_festpreis_amount, 100000);
    
    -- Create bidder entry
    INSERT INTO public.bidders (
      auction_id,
      anbieter_id,
      name,
      logo_url,
      initial_price,
      color
    )
    VALUES (
      _auction_id,
      _invitation.anbieter_id,
      _invitation.name,
      _invitation.logo_url,
      _initial_price,
      '#' || substring(md5(random()::text) from 1 for 6)
    )
    RETURNING id INTO _bidder_id;
    
    -- Create access token
    INSERT INTO public.auction_access_tokens (
      auction_id,
      anbieter_id,
      access_token,
      status
    )
    VALUES (
      _auction_id,
      _invitation.anbieter_id,
      public.generate_access_token(),
      'pending'
    );
  END LOOP;

  RETURN _auction_id;
END;
$function$;