-- Fix function search path issues by setting security definer functions to have stable search paths
-- Remove the problematic experience_count column reference

CREATE OR REPLACE FUNCTION public.get_anbieter_for_auction(_auction_id uuid)
 RETURNS TABLE(id uuid, name character varying, logo_url text, description text, size_desc character varying, specialties jsonb, afa_rate numeric)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path = 'public'
AS $function$
  SELECT DISTINCT a.id, a.name, a.logo_url, a.description, a.size_desc, a.specialties, a.afa_rate
  FROM anbieter a
  JOIN bidders b ON b.anbieter_id = a.id
  WHERE b.auction_id = _auction_id;
$function$;