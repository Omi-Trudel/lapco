-- 1) Add normalized numeric columns to work_packages
ALTER TABLE public.work_packages
  ADD COLUMN IF NOT EXISTS currency text,
  ADD COLUMN IF NOT EXISTS total_amount numeric,
  ADD COLUMN IF NOT EXISTS cap_amount numeric;

-- 2) Create normalized table for hourly rates
CREATE TABLE IF NOT EXISTS public.work_package_hourly_rates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  work_package_id uuid NOT NULL REFERENCES public.work_packages(id) ON DELETE CASCADE,
  role text NOT NULL,
  rate numeric NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Unique constraint to support upserts and avoid duplicates per role
CREATE UNIQUE INDEX IF NOT EXISTS uq_work_package_hourly_rates_wp_role
  ON public.work_package_hourly_rates(work_package_id, role);

CREATE INDEX IF NOT EXISTS idx_work_package_hourly_rates_wp
  ON public.work_package_hourly_rates(work_package_id);

-- 3) Enable RLS and add policies aligned with work_packages access rules
ALTER TABLE public.work_package_hourly_rates ENABLE ROW LEVEL SECURITY;

-- Members can view hourly rates (mirrors work_packages)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'work_package_hourly_rates' AND policyname = 'Members can view work_package_hourly_rates'
  ) THEN
    CREATE POLICY "Members can view work_package_hourly_rates"
    ON public.work_package_hourly_rates
    FOR SELECT
    USING (
      is_member_of_mandate(get_mandate_id_for_work_package(work_package_id), auth.uid())
    );
  END IF;
END $$;

-- Owners can view hourly rates (mirrors work_packages)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'work_package_hourly_rates' AND policyname = 'Owners can view work_package_hourly_rates'
  ) THEN
    CREATE POLICY "Owners can view work_package_hourly_rates"
    ON public.work_package_hourly_rates
    FOR SELECT
    USING (
      is_owner_of_mandate(get_mandate_id_for_work_package(work_package_id), auth.uid())
    );
  END IF;
END $$;

-- Owners can insert
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'work_package_hourly_rates' AND policyname = 'Owners can insert hourly rates'
  ) THEN
    CREATE POLICY "Owners can insert hourly rates"
    ON public.work_package_hourly_rates
    FOR INSERT
    WITH CHECK (
      EXISTS (
        SELECT 1
        FROM public.work_packages wp
        JOIN public.phases p ON p.id = wp.phase_id
        JOIN public.mandates m ON m.id = p.mandate_id
        WHERE wp.id = work_package_id AND m.owner_id = auth.uid()
      )
    );
  END IF;
END $$;

-- Owners can update
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'work_package_hourly_rates' AND policyname = 'Owners can update hourly rates'
  ) THEN
    CREATE POLICY "Owners can update hourly rates"
    ON public.work_package_hourly_rates
    FOR UPDATE
    USING (
      EXISTS (
        SELECT 1
        FROM public.work_packages wp
        JOIN public.phases p ON p.id = wp.phase_id
        JOIN public.mandates m ON m.id = p.mandate_id
        WHERE wp.id = work_package_id AND m.owner_id = auth.uid()
      )
    )
    WITH CHECK (
      EXISTS (
        SELECT 1
        FROM public.work_packages wp
        JOIN public.phases p ON p.id = wp.phase_id
        JOIN public.mandates m ON m.id = p.mandate_id
        WHERE wp.id = work_package_id AND m.owner_id = auth.uid()
      )
    );
  END IF;
END $$;

-- Owners can delete
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'work_package_hourly_rates' AND policyname = 'Owners can delete hourly rates'
  ) THEN
    CREATE POLICY "Owners can delete hourly rates"
    ON public.work_package_hourly_rates
    FOR DELETE
    USING (
      EXISTS (
        SELECT 1
        FROM public.work_packages wp
        JOIN public.phases p ON p.id = wp.phase_id
        JOIN public.mandates m ON m.id = p.mandate_id
        WHERE wp.id = work_package_id AND m.owner_id = auth.uid()
      )
    );
  END IF;
END $$;

-- 4) Trigger for updated_at
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_update_wphr_updated_at'
  ) THEN
    CREATE TRIGGER trg_update_wphr_updated_at
    BEFORE UPDATE ON public.work_package_hourly_rates
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;

-- 5) Helper to parse German-formatted numbers like '1.950,00'
CREATE OR REPLACE FUNCTION public.parse_de_number(txt text)
RETURNS numeric
LANGUAGE plpgsql
AS $$
DECLARE
  s text;
BEGIN
  IF txt IS NULL OR btrim(txt) = '' THEN
    RETURN NULL;
  END IF;
  s := btrim(txt);
  IF position(',' in s) > 0 THEN
    -- German format: remove thousands '.' and replace decimal ',' with '.'
    s := replace(replace(s, '.', ''), ',', '.');
    RETURN s::numeric;
  ELSE
    -- Assume standard numeric text
    RETURN s::numeric;
  END IF;
END;
$$;

-- 6) Backfill new columns from pricing_details JSONB if present
UPDATE public.work_packages wp
SET currency = COALESCE(wp.currency, COALESCE(wp.pricing_details->>'currency', 'EUR'))
WHERE wp.currency IS NULL;

UPDATE public.work_packages wp
SET total_amount = COALESCE(wp.total_amount, public.parse_de_number(wp.pricing_details->>'total_amount'))
WHERE (wp.pricing_details ? 'total_amount') AND wp.total_amount IS NULL;

UPDATE public.work_packages wp
SET cap_amount = COALESCE(wp.cap_amount, public.parse_de_number(wp.pricing_details->>'cap_amount'))
WHERE (wp.pricing_details ? 'cap_amount') AND wp.cap_amount IS NULL;

-- 7) Backfill hourly rates from pricing_details.hourly_rates JSONB
INSERT INTO public.work_package_hourly_rates (work_package_id, role, rate)
SELECT 
  wp.id AS work_package_id,
  r.key AS role,
  CASE 
    WHEN jsonb_typeof(r.value) = 'number' THEN (r.value)::numeric
    ELSE public.parse_de_number(trim(both '"' from r.value::text))
  END AS rate
FROM public.work_packages wp
CROSS JOIN LATERAL jsonb_each(COALESCE(wp.pricing_details->'hourly_rates', '{}'::jsonb)) AS r(key, value)
WHERE wp.pricing_details ? 'hourly_rates'
ON CONFLICT (work_package_id, role) DO UPDATE
SET rate = EXCLUDED.rate,
    updated_at = now();