-- Create a temporary function to update the data
CREATE OR REPLACE FUNCTION public.temp_fix_project_size_status()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Update mandate status to active
  UPDATE mandates 
  SET status = 'active', updated_at = now()
  WHERE id = 'fa50bc67-39e6-4d61-a153-6a15eb3223f3';

  -- Update rfp_invitation status to accepted for the one with accepted_at
  UPDATE rfp_invitations 
  SET status = 'accepted', updated_at = now()
  WHERE rfp_id = '6c8cb9b0-6323-4dbd-a7cb-28eeae9ea395' 
    AND accepted_at IS NOT NULL;
END;
$$;

-- Execute the function
SELECT public.temp_fix_project_size_status();

-- Drop the temporary function
DROP FUNCTION public.temp_fix_project_size_status();