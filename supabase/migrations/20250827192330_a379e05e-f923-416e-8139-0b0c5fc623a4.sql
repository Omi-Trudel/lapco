-- Fix parse_de_number to handle 'null' strings and proper NULL checks
CREATE OR REPLACE FUNCTION public.parse_de_number(txt text)
RETURNS numeric
LANGUAGE plpgsql
AS $$
DECLARE
  s text;
BEGIN
  -- Handle NULL or empty input
  IF txt IS NULL OR btrim(txt) = '' OR btrim(txt) = 'null' THEN
    RETURN NULL;
  END IF;
  
  s := btrim(txt);
  
  -- Skip if string is 'null' or empty after trimming
  IF s = 'null' OR s = '' THEN
    RETURN NULL;
  END IF;
  
  -- Handle German decimal format
  IF position(',' in s) > 0 THEN
    -- German format: remove thousands '.' and replace decimal ',' with '.'
    s := replace(replace(s, '.', ''), ',', '.');
  END IF;
  
  -- Final check for valid numeric input
  BEGIN
    RETURN s::numeric;
  EXCEPTION
    WHEN OTHERS THEN
      RETURN NULL;
  END;
END;
$$;

-- Now safely backfill the columns
UPDATE public.work_packages wp
SET currency = COALESCE(wp.currency, COALESCE(wp.pricing_details->>'currency', 'EUR'))
WHERE wp.currency IS NULL;

UPDATE public.work_packages wp
SET total_amount = COALESCE(wp.total_amount, public.parse_de_number(wp.pricing_details->>'total_amount'))
WHERE (wp.pricing_details ? 'total_amount') AND wp.total_amount IS NULL;

UPDATE public.work_packages wp
SET cap_amount = COALESCE(wp.cap_amount, public.parse_de_number(wp.pricing_details->>'cap_amount'))
WHERE (wp.pricing_details ? 'cap_amount') AND wp.cap_amount IS NULL;

-- Backfill hourly rates with proper NULL handling
INSERT INTO public.work_package_hourly_rates (work_package_id, role, rate)
SELECT 
  wp.id AS work_package_id,
  r.key AS role,
  CASE 
    WHEN jsonb_typeof(r.value) = 'number' THEN (r.value)::numeric
    WHEN jsonb_typeof(r.value) = 'null' THEN NULL
    ELSE public.parse_de_number(trim(both '"' from r.value::text))
  END AS rate
FROM public.work_packages wp
CROSS JOIN LATERAL jsonb_each(COALESCE(wp.pricing_details->'hourly_rates', '{}'::jsonb)) AS r(key, value)
WHERE wp.pricing_details ? 'hourly_rates'
  AND (
    (jsonb_typeof(r.value) = 'number' AND (r.value)::numeric > 0) OR
    (jsonb_typeof(r.value) = 'string' AND public.parse_de_number(trim(both '"' from r.value::text)) > 0)
  )
ON CONFLICT (work_package_id, role) DO UPDATE
SET rate = EXCLUDED.rate,
    updated_at = now();