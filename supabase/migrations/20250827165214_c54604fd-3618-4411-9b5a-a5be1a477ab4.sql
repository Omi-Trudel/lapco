-- Add JSONB pricing_details to work_packages
ALTER TABLE public.work_packages
ADD COLUMN IF NOT EXISTS pricing_details JSONB NULL;