-- Restrict bidders table visibility: remove public read access and allow only admins, auction owners, and participants

-- 1) Drop existing public read policy if present
DROP POLICY IF EXISTS "Allow public read access to bidders" ON public.bidders;

-- 2) Allow admins to view all bidders
CREATE POLICY "Admins can view bidders"
ON public.bidders
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- 3) Allow auction owners to view bidders of their auctions
CREATE POLICY "Auction owners can view bidders"
ON public.bidders
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM public.auctions a
    WHERE a.id = public.bidders.auction_id
      AND a.created_by = auth.uid()
  )
);

-- 4) Allow participants to view bidders of auctions they participate in
CREATE POLICY "Participants can view bidders"
ON public.bidders
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM public.auction_participants ap
    WHERE ap.auction_id = public.bidders.auction_id
      AND ap.user_id = auth.uid()
  )
);
