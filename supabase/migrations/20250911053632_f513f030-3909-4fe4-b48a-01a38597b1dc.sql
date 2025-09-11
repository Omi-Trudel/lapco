-- 1) Break RLS recursion by avoiding referencing auctions from auction_participants policies
-- Add denormalized owner_id to auction_participants and keep it in sync via triggers

-- Add column if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema='public' AND table_name='auction_participants' AND column_name='owner_id'
  ) THEN
    ALTER TABLE public.auction_participants ADD COLUMN owner_id uuid;
  END IF;
END$$;

-- Backfill owner_id from auctions.created_by
UPDATE public.auction_participants ap
SET owner_id = a.created_by
FROM public.auctions a
WHERE ap.auction_id = a.id
  AND ap.owner_id IS NULL;

-- Function to set owner_id on auction_participants before insert/update
CREATE OR REPLACE FUNCTION public.set_ap_owner_id_from_auction()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public AS $$
BEGIN
  IF NEW.owner_id IS NULL THEN
    SELECT created_by INTO NEW.owner_id FROM public.auctions WHERE id = NEW.auction_id;
  END IF;
  RETURN NEW;
END;$$;

-- Trigger on auction_participants
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_set_ap_owner_id'
  ) THEN
    CREATE TRIGGER trg_set_ap_owner_id
    BEFORE INSERT OR UPDATE ON public.auction_participants
    FOR EACH ROW EXECUTE FUNCTION public.set_ap_owner_id_from_auction();
  END IF;
END$$;

-- Keep auction_participants.owner_id synced when auctions.created_by changes
CREATE OR REPLACE FUNCTION public.sync_ap_owner_on_auction_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public AS $$
BEGIN
  IF NEW.created_by IS DISTINCT FROM OLD.created_by THEN
    UPDATE public.auction_participants ap
      SET owner_id = NEW.created_by
    WHERE ap.auction_id = NEW.id;
  END IF;
  RETURN NEW;
END;$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_sync_ap_owner_on_auction_update'
  ) THEN
    CREATE TRIGGER trg_sync_ap_owner_on_auction_update
    AFTER UPDATE OF created_by ON public.auctions
    FOR EACH ROW EXECUTE FUNCTION public.sync_ap_owner_on_auction_update();
  END IF;
END$$;

-- Replace the recursive policy on auction_participants
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname='public' AND tablename='auction_participants' 
      AND policyname='Auction owners can view participants'
  ) THEN
    DROP POLICY "Auction owners can view participants" ON public.auction_participants;
  END IF;
END$$;

CREATE POLICY "Auction owners can view participants"
ON public.auction_participants
FOR SELECT
USING (owner_id = auth.uid());

-- 2) Future-proof auctions.created_by population (without forcing NOT NULL to avoid failures)
-- Create trigger to set created_by from auth on INSERT when missing
CREATE OR REPLACE FUNCTION public.set_auction_created_by_from_auth()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public AS $$
BEGIN
  IF NEW.created_by IS NULL THEN
    NEW.created_by := auth.uid();
  END IF;
  RETURN NEW;
END;$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_set_auction_created_by'
  ) THEN
    CREATE TRIGGER trg_set_auction_created_by
    BEFORE INSERT ON public.auctions
    FOR EACH ROW EXECUTE FUNCTION public.set_auction_created_by_from_auth();
  END IF;
END$$;

-- Backfill auctions.created_by using earliest participant if available
UPDATE public.auctions a
SET created_by = ap.user_id
FROM (
  SELECT ap_inner.auction_id, ap_inner.user_id
  FROM public.auction_participants ap_inner
  JOIN (
    SELECT auction_id, MIN(created_at) AS first_created_at
    FROM public.auction_participants
    GROUP BY auction_id
  ) first_ap ON first_ap.auction_id = ap_inner.auction_id AND first_ap.first_created_at = ap_inner.created_at
) ap
WHERE a.id = ap.auction_id
  AND a.created_by IS NULL;