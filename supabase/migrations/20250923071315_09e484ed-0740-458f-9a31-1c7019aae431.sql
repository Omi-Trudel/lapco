-- Create RFP to Auction integration tables and enhance existing auction schema

-- Add RFP integration to auctions table
ALTER TABLE public.auctions ADD COLUMN IF NOT EXISTS rfp_id uuid REFERENCES public.rfps(id);
ALTER TABLE public.auctions ADD COLUMN IF NOT EXISTS visibility_mode text DEFAULT 'rank_only' CHECK (visibility_mode IN ('rank_only', 'rank_lowest', 'rank_all', 'phase_rank_lowest'));
ALTER TABLE public.auctions ADD COLUMN IF NOT EXISTS comparison_value text DEFAULT 'total_price' CHECK (comparison_value IN ('total_price', 'comparison_value'));
ALTER TABLE public.auctions ADD COLUMN IF NOT EXISTS auction_phases jsonb DEFAULT '[]'::jsonb;
ALTER TABLE public.auctions ADD COLUMN IF NOT EXISTS min_participants integer DEFAULT 2;

-- Create auction access tokens for external bidders  
CREATE TABLE IF NOT EXISTS public.auction_access_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auction_id uuid NOT NULL REFERENCES public.auctions(id) ON DELETE CASCADE,
  anbieter_id uuid NOT NULL REFERENCES public.anbieter(id) ON DELETE CASCADE,
  access_token text NOT NULL UNIQUE DEFAULT generate_access_token(),
  invitation_sent_at timestamp with time zone,
  first_access_at timestamp with time zone,
  last_access_at timestamp with time zone,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'accessed', 'declined', 'expired')),
  created_at timestamp with time zone DEFAULT now(),
  UNIQUE(auction_id, anbieter_id)
);

-- Create auction lobby activities for tracking pre-auction behavior
CREATE TABLE IF NOT EXISTS public.auction_lobby_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auction_id uuid NOT NULL REFERENCES public.auctions(id) ON DELETE CASCADE,
  anbieter_id uuid NOT NULL REFERENCES public.anbieter(id) ON DELETE CASCADE,
  activity_type text NOT NULL CHECK (activity_type IN ('joined_lobby', 'connection_test', 'ready_signal', 'left_lobby')),
  activity_data jsonb DEFAULT '{}'::jsonb,
  created_at timestamp with time zone DEFAULT now()
);

-- Create bid revisions for tracking price changes over time
CREATE TABLE IF NOT EXISTS public.bid_revisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auction_id uuid NOT NULL REFERENCES public.auctions(id) ON DELETE CASCADE,
  bidder_id uuid NOT NULL REFERENCES public.bidders(id) ON DELETE CASCADE,
  phase_id text,
  previous_price numeric,
  new_price numeric,
  revision_reason text,
  is_anti_sniping_trigger boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on new tables
ALTER TABLE public.auction_access_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auction_lobby_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bid_revisions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for auction_access_tokens
CREATE POLICY "Auction owners can manage access tokens" ON public.auction_access_tokens
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.auctions a 
      WHERE a.id = auction_access_tokens.auction_id 
      AND a.created_by = auth.uid()
    )
  );

CREATE POLICY "External users can view their own tokens" ON public.auction_access_tokens
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.external_user_anbieter eua
      JOIN public.external_users eu ON eu.id = eua.external_user_id
      WHERE eua.anbieter_id = auction_access_tokens.anbieter_id 
      AND eu.user_id = auth.uid()
    )
  );

-- RLS Policies for auction_lobby_activities  
CREATE POLICY "Auction participants can view lobby activities" ON public.auction_lobby_activities
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.auctions a 
      WHERE a.id = auction_lobby_activities.auction_id 
      AND (
        a.created_by = auth.uid() OR
        EXISTS (
          SELECT 1 FROM public.external_user_anbieter eua
          JOIN public.external_users eu ON eu.id = eua.external_user_id
          WHERE eua.anbieter_id = auction_lobby_activities.anbieter_id 
          AND eu.user_id = auth.uid()
        )
      )
    )
  );

CREATE POLICY "External users can create their lobby activities" ON public.auction_lobby_activities
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.external_user_anbieter eua
      JOIN public.external_users eu ON eu.id = eua.external_user_id
      WHERE eua.anbieter_id = auction_lobby_activities.anbieter_id 
      AND eu.user_id = auth.uid()
    )
  );

-- RLS Policies for bid_revisions
CREATE POLICY "Auction owners can view all bid revisions" ON public.bid_revisions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.auctions a 
      WHERE a.id = bid_revisions.auction_id 
      AND a.created_by = auth.uid()
    )
  );

CREATE POLICY "Bidders can view their own revisions" ON public.bid_revisions  
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.bidders b
      JOIN public.external_user_anbieter eua ON eua.anbieter_id = b.anbieter_id
      JOIN public.external_users eu ON eu.id = eua.external_user_id
      WHERE b.id = bid_revisions.bidder_id 
      AND eu.user_id = auth.uid()
    )
  );

-- Function to create auction from RFP
CREATE OR REPLACE FUNCTION public.create_auction_from_rfp(
  _rfp_id uuid,
  _auction_config jsonb
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _auction_id uuid;
  _rfp_record record;
  _phase record;
  _invitation record;
BEGIN
  -- Get RFP details
  SELECT * INTO _rfp_record FROM public.rfps WHERE id = _rfp_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'RFP not found';
  END IF;
  
  -- Verify user can create auction for this RFP
  IF _rfp_record.user_id != auth.uid() THEN
    RAISE EXCEPTION 'Insufficient permissions';
  END IF;
  
  -- Create auction
  INSERT INTO public.auctions (
    rfp_id,
    project_name,
    start_time,
    scheduled_end_time,
    current_end_time,
    status,
    anti_sniping_window_min,
    anti_sniping_extension_min,
    max_extensions,
    currency,
    visibility_mode,
    comparison_value,
    auction_phases,
    min_participants,
    created_by
  ) VALUES (
    _rfp_id,
    COALESCE(_auction_config->>'title', 'Auction for ' || _rfp_record.id),
    (_auction_config->>'startTime')::timestamp with time zone,
    (_auction_config->>'endTime')::timestamp with time zone,
    (_auction_config->>'endTime')::timestamp with time zone,
    'setup',
    COALESCE((_auction_config->>'antiSnipingWindow')::integer, 5),
    COALESCE((_auction_config->>'antiSnipingExtension')::integer, 5),
    COALESCE((_auction_config->>'maxExtensions')::integer, 10),
    COALESCE(_auction_config->>'currency', 'EUR'),
    COALESCE(_auction_config->>'visibilityMode', 'rank_only'),
    COALESCE(_auction_config->>'comparisonValue', 'total_price'),
    COALESCE(_auction_config->'phases', '[]'::jsonb),
    COALESCE((_auction_config->>'minParticipants')::integer, 2),
    auth.uid()
  ) RETURNING id INTO _auction_id;
  
  -- Create access tokens for invited anbieter
  FOR _invitation IN 
    SELECT anbieter_id FROM public.rfp_invitations 
    WHERE rfp_id = _rfp_id AND status IN ('submitted', 'accessed')
  LOOP
    INSERT INTO public.auction_access_tokens (auction_id, anbieter_id)
    VALUES (_auction_id, _invitation.anbieter_id);
  END LOOP;
  
  RETURN _auction_id;
END;
$$;