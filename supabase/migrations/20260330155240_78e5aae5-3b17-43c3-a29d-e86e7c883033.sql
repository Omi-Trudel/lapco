ALTER TABLE public.mandates ADD COLUMN IF NOT EXISTS jurisdiction TEXT NULL;
ALTER TABLE public.mandates ADD COLUMN IF NOT EXISTS matter_category TEXT NULL;