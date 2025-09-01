-- Fix search path for generate_access_token function
CREATE OR REPLACE FUNCTION public.generate_access_token()
RETURNS TEXT 
LANGUAGE plpgsql 
SECURITY DEFINER 
SET search_path = public
AS $$
BEGIN
  RETURN encode(gen_random_bytes(32), 'base64url');
END;
$$;