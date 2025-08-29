-- 1) Ensure profiles.user_id is unique to allow FK references
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'profiles_user_id_key'
  ) THEN
    ALTER TABLE public.profiles
    ADD CONSTRAINT profiles_user_id_key UNIQUE (user_id);
  END IF;
END $$;

-- 2) Backfill profiles for any missing auth users (idempotent)
INSERT INTO public.profiles (user_id, display_name)
SELECT au.id, COALESCE(au.raw_user_meta_data ->> 'full_name', au.email)
FROM auth.users au
LEFT JOIN public.profiles p ON p.user_id = au.id
WHERE p.user_id IS NULL
ON CONFLICT (user_id) DO NOTHING;

-- 3) Create FK from mandates.owner_id -> profiles.user_id so PostgREST can infer relationship
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'mandates_owner_id_fkey_profiles_user_id'
  ) THEN
    ALTER TABLE public.mandates
    ADD CONSTRAINT mandates_owner_id_fkey_profiles_user_id
      FOREIGN KEY (owner_id)
      REFERENCES public.profiles(user_id)
      ON UPDATE CASCADE
      ON DELETE RESTRICT;
  END IF;
END $$;

-- 4) Helpful index for join performance
CREATE INDEX IF NOT EXISTS idx_mandates_owner_id ON public.mandates(owner_id);
