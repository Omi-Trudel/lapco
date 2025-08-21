-- Add pricing_type to work_packages and remove status/deadline fields

-- 1) Create enum for pricing types
DO $$ BEGIN
  CREATE TYPE public.pricing_type AS ENUM ('aufwand', 'festpreis', 'cap');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 2) Add pricing_type column to work_packages (with default)
ALTER TABLE public.work_packages 
ADD COLUMN IF NOT EXISTS pricing_type public.pricing_type DEFAULT 'aufwand';

-- 3) Remove status and deadline columns from work_packages
ALTER TABLE public.work_packages 
DROP COLUMN IF EXISTS status,
DROP COLUMN IF EXISTS deadline;