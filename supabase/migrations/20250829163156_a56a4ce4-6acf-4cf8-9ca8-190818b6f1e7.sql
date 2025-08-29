-- 1) Create enum type for panel category if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'panel_category') THEN
    CREATE TYPE public.panel_category AS ENUM ('panel_1st_tier', 'panel_2nd_tier');
  END IF;
END $$;

-- 2) Add column to anbieter table if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'anbieter'
      AND column_name = 'category'
  ) THEN
    ALTER TABLE public.anbieter
      ADD COLUMN category public.panel_category NULL;
  END IF;
END $$;

-- 3) Optional: comment for clarity
COMMENT ON COLUMN public.anbieter.category IS 'Panel tier category: panel_1st_tier or panel_2nd_tier';