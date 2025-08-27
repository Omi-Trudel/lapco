-- Add Ansprechpartner (contact person) to providers table
ALTER TABLE public.anbieter
ADD COLUMN IF NOT EXISTS ansprechpartner text;

-- Optional: document the column purpose
COMMENT ON COLUMN public.anbieter.ansprechpartner IS 'Primary contact person name or details for the provider';