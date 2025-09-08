-- Alter work_package_id to text to accept both UUIDs and prefixed IDs like "wp-..."
ALTER TABLE public.external_work_package_submissions
ALTER COLUMN work_package_id TYPE text USING work_package_id::text;

-- Optional: ensure there is a uniqueness guarantee per invitation/user/wp if already present; create if missing
-- Note: This will be a no-op if a similar index exists; adjust name if conflict arises
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE schemaname = 'public' AND indexname = 'idx_external_wp_submissions_inv_user_wp'
  ) THEN
    CREATE INDEX idx_external_wp_submissions_inv_user_wp
      ON public.external_work_package_submissions (rfp_invitation_id, external_user_id, work_package_id);
  END IF;
END $$;
