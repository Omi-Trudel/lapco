-- Ensure profiles.user_id is unique so it can be referenced by foreign keys
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint c
    JOIN pg_class t ON c.conrelid = t.oid
    WHERE t.relname = 'profiles' AND c.conname = 'profiles_user_id_key'
  ) THEN
    ALTER TABLE public.profiles
    ADD CONSTRAINT profiles_user_id_key UNIQUE (user_id);
  END IF;
END$$;

-- Create FK from mandates.owner_id -> profiles.user_id so PostgREST can infer the relationship
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint c
    JOIN pg_class t ON c.conrelid = t.oid
    WHERE t.relname = 'mandates' AND c.conname = 'mandates_owner_id_fkey'
  ) THEN
    ALTER TABLE public.mandates
    ADD CONSTRAINT mandates_owner_id_fkey
    FOREIGN KEY (owner_id) REFERENCES public.profiles(user_id);
  END IF;
END$$;