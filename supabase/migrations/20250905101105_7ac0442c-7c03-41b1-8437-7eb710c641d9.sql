-- Fix the function search path issue by updating the generate_access_token function
CREATE OR REPLACE FUNCTION public.generate_access_token()
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  RETURN encode(gen_random_bytes(32), 'base64url');
END;
$function$;