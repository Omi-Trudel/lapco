-- Fix security warnings by setting proper search_path for functions
-- Drop trigger first, then function, then recreate both properly

DROP TRIGGER IF EXISTS trigger_update_external_submission_activity ON public.external_work_package_submissions;
DROP FUNCTION IF EXISTS public.update_external_submission_activity();

CREATE OR REPLACE FUNCTION public.update_external_submission_activity()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.last_activity_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_update_external_submission_activity
    BEFORE UPDATE ON public.external_work_package_submissions
    FOR EACH ROW
    EXECUTE FUNCTION public.update_external_submission_activity();