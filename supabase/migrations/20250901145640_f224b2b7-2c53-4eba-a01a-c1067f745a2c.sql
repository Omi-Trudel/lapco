-- 1) Create enum type for RFP status if not exists
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'rfp_status') THEN
    CREATE TYPE public.rfp_status AS ENUM ('open', 'sent', 'pending', 'closed');
  END IF;
END $$;

-- 2) Backfill existing rfps.status values to valid ones before type change
-- Map any unknown/null (e.g., 'draft') to 'open'
UPDATE public.rfps
SET status = 'open'
WHERE status IS NULL OR status NOT IN ('open','sent','pending','closed');

-- 3) Alter column type to the new enum
ALTER TABLE public.rfps
ALTER COLUMN status TYPE public.rfp_status
USING (
  CASE status
    WHEN 'open' THEN 'open'::public.rfp_status
    WHEN 'sent' THEN 'sent'::public.rfp_status
    WHEN 'pending' THEN 'pending'::public.rfp_status
    WHEN 'closed' THEN 'closed'::public.rfp_status
    ELSE 'open'::public.rfp_status
  END
);

-- 4) Ensure default is set to 'open'
ALTER TABLE public.rfps ALTER COLUMN status SET DEFAULT 'open'::public.rfp_status;