-- Fix function search path security issues
CREATE OR REPLACE FUNCTION public.ensure_work_package_id_consistency()
RETURNS TRIGGER 
LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  matter_template_data jsonb;
  work_package_data RECORD;
BEGIN
  -- When an anbieter_rfp_board is created, ensure external work package submissions 
  -- use the correct work package IDs from the board data
  
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    -- Extract work packages from board data
    matter_template_data := NEW.board_data;
    
    -- Check if work packages exist in the board data
    IF matter_template_data ? 'work_packages' AND jsonb_array_length(matter_template_data->'work_packages') > 0 THEN
      -- For each work package in board data, ensure external submissions use consistent IDs
      FOR work_package_data IN 
        SELECT value FROM jsonb_array_elements(matter_template_data->'work_packages') value
      LOOP
        -- Update any external submissions that might reference old IDs
        UPDATE external_work_package_submissions ewps
        SET work_package_id = work_package_data.value->>'id'
        WHERE ewps.rfp_invitation_id IN (
          SELECT ri.id 
          FROM rfp_invitations ri 
          WHERE ri.rfp_id = NEW.rfp_id 
            AND ri.anbieter_id = NEW.anbieter_id
        )
        AND (
          -- Match by old work package ID patterns or template IDs
          ewps.work_package_id LIKE 'wp_%' 
          OR ewps.work_package_id = work_package_data.value->>'id'
          OR ewps.work_package_id = COALESCE(work_package_data.value->>'original_template_id', work_package_data.value->>'template_id')
        );
      END LOOP;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;