-- Add savings tracking columns to support fixed fee and cap savings calculations

-- Add ttl_fixed_cap column to rfp_invitations to store each bidder's total fixed fee + cap amount
ALTER TABLE public.rfp_invitations 
ADD COLUMN ttl_fixed_cap NUMERIC DEFAULT 0;

-- Add savings_fixed_caps column to rfps to store calculated savings for accepted proposals  
ALTER TABLE public.rfps
ADD COLUMN savings_fixed_caps NUMERIC DEFAULT 0;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_rfp_invitations_ttl_fixed_cap ON public.rfp_invitations(ttl_fixed_cap);
CREATE INDEX IF NOT EXISTS idx_rfps_savings_fixed_caps ON public.rfps(savings_fixed_caps);

-- Create function to calculate fixed fee and cap totals from board data
CREATE OR REPLACE FUNCTION public.calculate_fixed_cap_total(_rfp_id uuid, _anbieter_id uuid)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  total_fixed_caps NUMERIC := 0;
  board_data_json JSONB;
  wp JSONB;
  pricing_type TEXT;
  pricing_value TEXT;
BEGIN
  -- Get board data for this RFP/Anbieter combination
  SELECT board_data INTO board_data_json
  FROM anbieter_rfp_boards
  WHERE rfp_id = _rfp_id AND anbieter_id = _anbieter_id;
  
  IF board_data_json IS NULL THEN
    RETURN 0;
  END IF;
  
  -- Process work packages from board data
  FOR wp IN 
    SELECT * FROM jsonb_array_elements(COALESCE(board_data_json->'work_packages', board_data_json->'workPackages', '[]'::jsonb))
  LOOP
    -- Get pricing type
    pricing_type := COALESCE(
      wp->>'pricing_type',
      wp->>'pricing',
      wp->>'fee_model'
    );
    
    -- Only process fixed fee and cap pricing types
    IF LOWER(pricing_type) IN ('festpreis', 'fixed_fee', 'cap') THEN
      -- Get pricing value from various possible locations
      pricing_value := COALESCE(
        wp->'pricing_details'->>'fixed_price',
        wp->'pricing_details'->>'total_amount',
        wp->'pricing_details'->>'cap_amount',
        wp->>'fixed_price',
        wp->>'total_amount',
        wp->>'cap_amount'
      );
      
      IF pricing_value IS NOT NULL AND btrim(pricing_value) <> '' THEN
        total_fixed_caps := total_fixed_caps + COALESCE(parse_de_number(pricing_value), 0);
      END IF;
    END IF;
  END LOOP;
  
  RETURN COALESCE(total_fixed_caps, 0);
END;
$function$;

-- Create function to calculate and update RFP savings
CREATE OR REPLACE FUNCTION public.calculate_and_update_rfp_savings(_rfp_id uuid)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  accepted_anbieter_id UUID;
  accepted_total NUMERIC := 0;
  market_average NUMERIC := 0;
  savings_amount NUMERIC := 0;
  bidder_count INTEGER := 0;
BEGIN
  -- Find the accepted anbieter for this RFP
  SELECT anbieter_id INTO accepted_anbieter_id
  FROM rfp_invitations
  WHERE rfp_id = _rfp_id AND accepted_at IS NOT NULL
  LIMIT 1;
  
  IF accepted_anbieter_id IS NULL THEN
    RAISE NOTICE 'No accepted anbieter found for RFP %', _rfp_id;
    RETURN 0;
  END IF;
  
  -- Update ttl_fixed_cap for all submitted invitations
  UPDATE rfp_invitations
  SET ttl_fixed_cap = calculate_fixed_cap_total(_rfp_id, anbieter_id)
  WHERE rfp_id = _rfp_id AND status = 'submitted';
  
  -- Calculate market average from all submitted proposals
  SELECT 
    COALESCE(AVG(ttl_fixed_cap), 0),
    COUNT(*)
  INTO market_average, bidder_count
  FROM rfp_invitations
  WHERE rfp_id = _rfp_id 
    AND status = 'submitted' 
    AND ttl_fixed_cap > 0;
  
  -- Get accepted bidder's total
  SELECT COALESCE(ttl_fixed_cap, 0) INTO accepted_total
  FROM rfp_invitations
  WHERE rfp_id = _rfp_id AND anbieter_id = accepted_anbieter_id;
  
  -- Calculate savings (only if we have multiple bidders for comparison)
  IF bidder_count > 1 AND market_average > accepted_total THEN
    savings_amount := market_average - accepted_total;
  ELSE
    savings_amount := 0;
  END IF;
  
  -- Update RFP with calculated savings
  UPDATE rfps
  SET savings_fixed_caps = savings_amount
  WHERE id = _rfp_id;
  
  RAISE NOTICE 'Calculated savings for RFP %: € % (Market avg: € %, Accepted: € %, Bidders: %)', 
    _rfp_id, savings_amount, market_average, accepted_total, bidder_count;
  
  RETURN savings_amount;
END;
$function$;

-- Create trigger to automatically calculate savings when proposal is accepted
CREATE OR REPLACE FUNCTION public.trigger_savings_calculation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- Only trigger when accepted_at is newly set (proposal just got accepted)
  IF NEW.accepted_at IS NOT NULL AND OLD.accepted_at IS NULL THEN
    PERFORM calculate_and_update_rfp_savings(NEW.rfp_id);
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Create the trigger
DROP TRIGGER IF EXISTS calculate_savings_on_acceptance ON public.rfp_invitations;
CREATE TRIGGER calculate_savings_on_acceptance
  AFTER UPDATE ON public.rfp_invitations
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_savings_calculation();