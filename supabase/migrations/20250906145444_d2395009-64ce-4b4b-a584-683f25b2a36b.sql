-- Fix security warnings from Phase 1

-- Fix WARN 1: Function Search Path Mutable
-- Update functions to have proper search_path settings

CREATE OR REPLACE FUNCTION public.generate_reset_code()
RETURNS TEXT 
LANGUAGE plpgsql 
SECURITY DEFINER 
SET search_path = public
AS $$
BEGIN
  RETURN LPAD(FLOOR(RANDOM() * 1000000)::TEXT, 6, '0');
END;
$$;

CREATE OR REPLACE FUNCTION public.create_password_reset_token(user_email TEXT, ip_addr TEXT DEFAULT NULL, user_agent_str TEXT DEFAULT NULL)
RETURNS TEXT 
LANGUAGE plpgsql 
SECURITY DEFINER 
SET search_path = public
AS $$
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
$$;