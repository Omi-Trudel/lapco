-- Drop incorrect FK that forces external submissions to reference internal work_packages
ALTER TABLE public.external_work_package_submissions
  DROP CONSTRAINT IF EXISTS external_work_package_submissions_work_package_id_fkey;

-- (Optional safety) Keep useful index for lookups if not present
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE schemaname = 'public' 
      AND indexname = 'idx_ext_submissions_wp_user_inv'
  ) THEN
    CREATE INDEX idx_ext_submissions_wp_user_inv
      ON public.external_work_package_submissions (work_package_id, external_user_id, rfp_invitation_id);
  END IF;
END $$;