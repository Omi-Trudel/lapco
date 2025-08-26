-- Tighten RLS on auctions: restrict read access to owners and participants only

-- Drop overly permissive public read policy
DROP POLICY IF EXISTS "Allow public read access to auctions" ON public.auctions;

-- Allow owners to view their auctions
CREATE POLICY "Auction owners can view their auctions"
ON public.auctions
FOR SELECT
USING (created_by = auth.uid());

-- Allow participants to view auctions they've joined
CREATE POLICY "Participants can view their auctions"
ON public.auctions
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.auction_participants ap
    WHERE ap.auction_id = auctions.id
      AND ap.user_id = auth.uid()
  )
);