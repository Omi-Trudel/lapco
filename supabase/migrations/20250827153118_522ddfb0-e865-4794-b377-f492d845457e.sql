-- Add in_scope and out_of_scope columns to work_packages
ALTER TABLE public.work_packages
  ADD COLUMN IF NOT EXISTS in_scope text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS out_of_scope text[] NOT NULL DEFAULT '{}';

-- Note: RLS policies remain valid; no changes required.
