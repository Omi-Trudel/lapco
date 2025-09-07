-- Fix security warnings for template functions

-- Update function to include proper search_path
CREATE OR REPLACE FUNCTION standardize_template_phases(phases_data JSONB)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- If already in the correct format with buckets and workPackages
  IF phases_data ? 'buckets' AND phases_data ? 'workPackages' THEN
    RETURN phases_data;
  END IF;
  
  -- If it's an array of phases, convert to bucket/workPackages structure
  IF jsonb_typeof(phases_data) = 'array' THEN
    RETURN jsonb_build_object(
      'buckets', phases_data,
      'workPackages', '[]'::jsonb
    );
  END IF;
  
  -- If it has nested phases structure, flatten it
  IF phases_data ? 'phases' THEN
    RETURN jsonb_build_object(
      'buckets', COALESCE(phases_data->'phases', '[]'::jsonb),
      'workPackages', COALESCE(phases_data->'workPackages', '[]'::jsonb)
    );
  END IF;
  
  -- Default structure
  RETURN jsonb_build_object(
    'buckets', '[]'::jsonb,
    'workPackages', '[]'::jsonb
  );
END;
$$;

-- Update trigger function to include proper search_path
CREATE OR REPLACE FUNCTION trigger_standardize_template_phases()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.phases IS NOT NULL THEN
    NEW.phases = standardize_template_phases(NEW.phases);
  END IF;
  RETURN NEW;
END;
$$;