-- Phase 1 (revised): Database Schema Enhancements for User Management
-- Idempotent and safe: only add what's missing; do not touch reserved schemas

-- 1) Create user_type enum
DO $$ BEGIN
  CREATE TYPE public.user_type AS ENUM ('inhouse', 'external', 'provider');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2) Extend existing profiles table with user management fields
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS user_type public.user_type NOT NULL DEFAULT 'inhouse',
  ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS last_login_ip TEXT,
  ADD COLUMN IF NOT EXISTS failed_login_attempts INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS account_locked_until TIMESTAMPTZ;

-- 3) Ensure RLS is enabled on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 4) Profiles policies (create if missing)
DO $$ BEGIN
  CREATE POLICY "Profiles: users can view own" ON public.profiles
    FOR SELECT USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Profiles: users can update own" ON public.profiles
    FOR UPDATE USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Profiles: users can insert own" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Profiles: admins can view all" ON public.profiles
    FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Profiles: admins can update all" ON public.profiles
    FOR UPDATE USING (has_role(auth.uid(), 'admin'::app_role));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 5) Update trigger for updated_at on profiles
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'update_profiles_updated_at'
  ) THEN
    CREATE TRIGGER update_profiles_updated_at
      BEFORE UPDATE ON public.profiles
      FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;

-- 6) Password reset tokens table
CREATE TABLE IF NOT EXISTS public.password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reset_code TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.password_reset_tokens ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user_id ON public.password_reset_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_code ON public.password_reset_tokens(reset_code);
CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_expires_at ON public.password_reset_tokens(expires_at);

DO $$ BEGIN
  CREATE POLICY "PRT: users can view own" ON public.password_reset_tokens
    FOR SELECT USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "PRT: system insert" ON public.password_reset_tokens
    FOR INSERT WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "PRT: system update" ON public.password_reset_tokens
    FOR UPDATE USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 7) Login attempts table
CREATE TABLE IF NOT EXISTS public.login_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  success BOOLEAN NOT NULL DEFAULT FALSE,
  failure_reason TEXT,
  attempted_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.login_attempts ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_login_attempts_email ON public.login_attempts(email);
CREATE INDEX IF NOT EXISTS idx_login_attempts_attempted_at ON public.login_attempts(attempted_at);

DO $$ BEGIN
  CREATE POLICY "Login: admins can view all" ON public.login_attempts
    FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Login: system insert" ON public.login_attempts
    FOR INSERT WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 8) Helper functions for reset code
CREATE OR REPLACE FUNCTION public.generate_reset_code()
RETURNS TEXT AS $$
BEGIN
  RETURN LPAD(FLOOR(RANDOM() * 1000000)::TEXT, 6, '0');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.create_password_reset_token(user_email TEXT, ip_addr TEXT DEFAULT NULL, user_agent_str TEXT DEFAULT NULL)
RETURNS TEXT AS $$
DECLARE
  user_uuid UUID;
  reset_code TEXT;
  existing_tokens_count INTEGER;
BEGIN
  SELECT au.id INTO user_uuid FROM auth.users au WHERE au.email = user_email;
  IF user_uuid IS NULL THEN
    RAISE EXCEPTION 'User not found';
  END IF;

  SELECT COUNT(*) INTO existing_tokens_count
  FROM public.password_reset_tokens
  WHERE user_id = user_uuid AND created_at > NOW() - INTERVAL '1 hour';
  IF existing_tokens_count >= 3 THEN
    RAISE EXCEPTION 'Too many reset attempts. Please try again later.';
  END IF;

  reset_code := public.generate_reset_code();
  INSERT INTO public.password_reset_tokens (user_id, reset_code, expires_at, ip_address, user_agent)
  VALUES (user_uuid, reset_code, NOW() + INTERVAL '15 minutes', ip_addr, user_agent_str);

  RETURN reset_code;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;