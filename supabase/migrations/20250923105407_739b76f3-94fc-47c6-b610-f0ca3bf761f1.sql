-- Phase 3: Live Auction Interface Enhancements

-- Add realtime configuration for auctions and bids
ALTER TABLE public.auctions REPLICA IDENTITY FULL;
ALTER TABLE public.bids REPLICA IDENTITY FULL;
ALTER TABLE public.bidders REPLICA IDENTITY FULL;

-- Add publication for realtime
ALTER PUBLICATION supabase_realtime ADD TABLE auctions;
ALTER PUBLICATION supabase_realtime ADD TABLE bids;
ALTER PUBLICATION supabase_realtime ADD TABLE bidders;

-- Add auction status management
CREATE TYPE auction_phase AS ENUM ('setup', 'lobby', 'active', 'paused', 'ended', 'cancelled');

-- Add auction phase tracking and live bidding features
ALTER TABLE public.auctions ADD COLUMN IF NOT EXISTS current_phase auction_phase DEFAULT 'setup';
ALTER TABLE public.auctions ADD COLUMN IF NOT EXISTS next_phase_at timestamp with time zone;
ALTER TABLE public.auctions ADD COLUMN IF NOT EXISTS live_participants_count integer DEFAULT 0;
ALTER TABLE public.auctions ADD COLUMN IF NOT EXISTS minimum_bid_decrement numeric DEFAULT 1000;
ALTER TABLE public.auctions ADD COLUMN IF NOT EXISTS auto_end_enabled boolean DEFAULT true;

-- Add bidder state tracking
ALTER TABLE public.bidders ADD COLUMN IF NOT EXISTS is_connected boolean DEFAULT false;
ALTER TABLE public.bidders ADD COLUMN IF NOT EXISTS last_activity_at timestamp with time zone DEFAULT now();
ALTER TABLE public.bidders ADD COLUMN IF NOT EXISTS connection_status text DEFAULT 'offline';

-- Add bid validation and anti-sniping features
ALTER TABLE public.bids ADD COLUMN IF NOT EXISTS is_valid boolean DEFAULT true;
ALTER TABLE public.bids ADD COLUMN IF NOT EXISTS validation_message text;
ALTER TABLE public.bids ADD COLUMN IF NOT EXISTS triggered_extension boolean DEFAULT false;
ALTER TABLE public.bids ADD COLUMN IF NOT EXISTS time_remaining_seconds integer;

-- Function to validate bid amounts
CREATE OR REPLACE FUNCTION validate_bid_amount(_auction_id uuid, _bidder_id uuid, _new_price numeric)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  auction_record auctions;
  current_lowest numeric;
  min_decrement numeric;
  is_valid boolean := true;
  validation_msg text := 'Valid bid';
BEGIN
  -- Get auction details
  SELECT * INTO auction_record FROM auctions WHERE id = _auction_id;
  
  IF auction_record IS NULL THEN
    RETURN jsonb_build_object('valid', false, 'message', 'Auction not found');
  END IF;
  
  -- Check if auction is active
  IF auction_record.current_phase != 'active' THEN
    RETURN jsonb_build_object('valid', false, 'message', 'Auction is not active');
  END IF;
  
  -- Get current lowest bid
  SELECT COALESCE(MIN(price_eur), auction_record.reserve_price, 999999999) 
  INTO current_lowest
  FROM bids 
  WHERE auction_id = _auction_id AND is_valid = true;
  
  -- Get minimum decrement
  min_decrement := COALESCE(auction_record.minimum_bid_decrement, 1000);
  
  -- Validate bid amount
  IF _new_price >= current_lowest THEN
    is_valid := false;
    validation_msg := 'Bid must be lower than current lowest price';
  ELSIF (current_lowest - _new_price) < min_decrement THEN
    is_valid := false;
    validation_msg := 'Bid increment too small. Minimum decrement: €' || min_decrement;
  END IF;
  
  RETURN jsonb_build_object(
    'valid', is_valid,
    'message', validation_msg,
    'current_lowest', current_lowest,
    'min_decrement', min_decrement,
    'proposed_price', _new_price
  );
END;
$$;

-- Function to submit a bid with validation and anti-sniping
CREATE OR REPLACE FUNCTION submit_auction_bid(
  _auction_id uuid,
  _bidder_id uuid,
  _price_eur numeric,
  _user_id uuid DEFAULT auth.uid(),
  _note text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  auction_record auctions;
  validation_result jsonb;
  new_bid_id uuid;
  time_remaining integer;
  should_extend boolean := false;
  new_end_time timestamp with time zone;
BEGIN
  -- Get auction details
  SELECT * INTO auction_record FROM auctions WHERE id = _auction_id;
  
  -- Validate the bid
  validation_result := validate_bid_amount(_auction_id, _bidder_id, _price_eur);
  
  IF NOT (validation_result->>'valid')::boolean THEN
    RETURN validation_result;
  END IF;
  
  -- Calculate time remaining
  time_remaining := EXTRACT(EPOCH FROM (auction_record.current_end_time - now()));
  
  -- Check for anti-sniping extension
  IF time_remaining <= (auction_record.anti_sniping_window_min * 60) 
     AND auction_record.extension_count < auction_record.max_extensions THEN
    should_extend := true;
    new_end_time := auction_record.current_end_time + (auction_record.anti_sniping_extension_min || ' minutes')::interval;
  END IF;
  
  -- Insert the bid
  INSERT INTO bids (
    auction_id, 
    bidder_id, 
    price_eur, 
    user_id, 
    note,
    is_valid,
    triggered_extension,
    time_remaining_seconds
  )
  VALUES (
    _auction_id,
    _bidder_id,
    _price_eur,
    _user_id,
    _note,
    true,
    should_extend,
    time_remaining
  )
  RETURNING id INTO new_bid_id;
  
  -- Update auction if extension needed
  IF should_extend THEN
    UPDATE auctions 
    SET 
      current_end_time = new_end_time,
      extension_count = extension_count + 1,
      updated_at = now()
    WHERE id = _auction_id;
  END IF;
  
  -- Update bidder activity
  UPDATE bidders 
  SET last_activity_at = now()
  WHERE id = _bidder_id;
  
  RETURN jsonb_build_object(
    'success', true,
    'bid_id', new_bid_id,
    'extended', should_extend,
    'new_end_time', new_end_time,
    'time_remaining', time_remaining
  );
END;
$$;

-- Function to update auction phase
CREATE OR REPLACE FUNCTION update_auction_phase(_auction_id uuid, _new_phase auction_phase)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  UPDATE auctions 
  SET 
    current_phase = _new_phase,
    updated_at = now(),
    next_phase_at = CASE 
      WHEN _new_phase = 'active' THEN current_end_time
      ELSE NULL
    END
  WHERE id = _auction_id;
  
  RETURN FOUND;
END;
$$;

-- Function to update bidder connection status
CREATE OR REPLACE FUNCTION update_bidder_connection(_bidder_id uuid, _status text, _is_connected boolean DEFAULT true)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  UPDATE bidders 
  SET 
    is_connected = _is_connected,
    connection_status = _status,
    last_activity_at = now()
  WHERE id = _bidder_id;
  
  -- Update auction participant count
  UPDATE auctions 
  SET live_participants_count = (
    SELECT COUNT(*) FROM bidders 
    WHERE auction_id = auctions.id AND is_connected = true
  )
  WHERE id = (SELECT auction_id FROM bidders WHERE id = _bidder_id);
  
  RETURN FOUND;
END;
$$;