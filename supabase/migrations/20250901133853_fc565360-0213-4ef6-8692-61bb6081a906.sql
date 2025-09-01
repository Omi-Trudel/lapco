-- Add FK from rfps.mandate_id to mandates.id, without breaking existing rows
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'rfps_mandate_id_fkey'
  ) THEN
    ALTER TABLE public.rfps
    ADD CONSTRAINT rfps_mandate_id_fkey
    FOREIGN KEY (mandate_id)
    REFERENCES public.mandates (id)
    ON DELETE CASCADE
    NOT VALID; -- enforce for new rows, existing rows can be validated later
  END IF;
END $$;

-- Optionally validate later (will fail if bad data exists):
-- ALTER TABLE public.rfps VALIDATE CONSTRAINT rfps_mandate_id_fkey;