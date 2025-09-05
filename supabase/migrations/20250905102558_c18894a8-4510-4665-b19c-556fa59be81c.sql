-- Ensure pgcrypto is accessible when search_path is restricted
CREATE OR REPLACE FUNCTION public.generate_access_token()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
BEGIN
  RETURN encode(gen_random_bytes(32), 'base64url');
END;
$$;