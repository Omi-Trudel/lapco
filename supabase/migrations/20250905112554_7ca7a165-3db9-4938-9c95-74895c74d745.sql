-- Fix generate_access_token to avoid unsupported 'base64url' encoding by building URL-safe base64 manually
CREATE OR REPLACE FUNCTION public.generate_access_token()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  token text;
BEGIN
  -- Generate random bytes and encode in standard base64
  token := encode(gen_random_bytes(32), 'base64');
  -- Make it URL-safe: replace '+' with '-', '/' with '_' and remove '=' padding
  token := translate(token, '+/', '-_');
  token := replace(token, '=', '');
  RETURN token;
END;
$$;