-- Create function to ensure correct work package IDs in external submissions
CREATE OR REPLACE FUNCTION public.ensure_work_package_id_consistency()
RETURNS TRIGGER AS $$
DECLARE
  matter_template_data jsonb;
  work_package_exists boolean := false;
BEGIN
  -- When an anbieter_rfp_board is created, ensure external work package submissions 
  -- use the correct work package IDs from the board data
  
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    -- Extract work packages from board data
    matter_template_data := NEW.board_data;
    
    -- Check if work packages exist in the board data
    IF matter_template_data ? 'work_packages' AND jsonb_array_length(matter_template_data->'work_packages') > 0 THEN
      -- For each work package in board data, ensure external submissions use consistent IDs
      FOR work_package_data IN SELECT * FROM jsonb_array_elements(matter_template_data->'work_packages')
      LOOP
        -- Update any external submissions that might reference old IDs
        UPDATE external_work_package_submissions ewps
        SET work_package_id = work_package_data->>'id'
        WHERE ewps.rfp_invitation_id IN (
          SELECT ri.id 
          FROM rfp_invitations ri 
          WHERE ri.rfp_id = NEW.rfp_id 
            AND ri.anbieter_id = NEW.anbieter_id
        )
        AND (
          -- Match by old work package ID patterns or template IDs
          ewps.work_package_id LIKE 'wp_%' 
          OR ewps.work_package_id = work_package_data->>'id'
          OR ewps.work_package_id = COALESCE(work_package_data->>'original_template_id', work_package_data->>'template_id')
        );
      END LOOP;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to maintain work package ID consistency
DROP TRIGGER IF EXISTS ensure_work_package_consistency ON anbieter_rfp_boards;
CREATE TRIGGER ensure_work_package_consistency
  AFTER INSERT OR UPDATE ON anbieter_rfp_boards
  FOR EACH ROW
  EXECUTE FUNCTION ensure_work_package_id_consistency();

-- Create function to auto-create external submissions when board is accessed
CREATE OR REPLACE FUNCTION public.auto_create_external_submissions()
RETURNS TRIGGER AS $$
DECLARE
  board_data jsonb;
  work_package_record jsonb;
  external_user_record RECORD;
  invitation_record RECORD;
BEGIN
  -- When an invitation status changes to 'accessed', create placeholder external submissions
  IF NEW.status = 'accessed' AND OLD.status != 'accessed' THEN
    
    -- Get the external user for this anbieter
    SELECT eu.* INTO external_user_record
    FROM external_users eu
    JOIN external_user_anbieter eua ON eua.external_user_id = eu.id
    WHERE eua.anbieter_id = NEW.anbieter_id
    LIMIT 1;
    
    -- Get board data for this RFP and anbieter
    SELECT board_data INTO board_data
    FROM anbieter_rfp_boards
    WHERE rfp_id = NEW.rfp_id AND anbieter_id = NEW.anbieter_id;
    
    -- If we have board data and external user, create submissions
    IF board_data IS NOT NULL AND external_user_record IS NOT NULL THEN
      FOR work_package_record IN SELECT * FROM jsonb_array_elements(board_data->'work_packages')
      LOOP
        -- Create external submission if it doesn't exist
        INSERT INTO external_work_package_submissions (
          external_user_id,
          rfp_invitation_id,
          work_package_id,
          pricing_data,
          question_answers,
          status,
          created_at,
          updated_at
        )
        VALUES (
          external_user_record.id,
          NEW.id,
          work_package_record->>'id',
          '{}',
          '{}',
          'open',
          now(),
          now()
        )
        ON CONFLICT (work_package_id, external_user_id) DO NOTHING;
      END LOOP;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to auto-create external submissions
DROP TRIGGER IF EXISTS auto_create_submissions ON rfp_invitations;
CREATE TRIGGER auto_create_submissions
  AFTER UPDATE ON rfp_invitations
  FOR EACH ROW
  WHEN (NEW.status = 'accessed' AND OLD.status != 'accessed')
  EXECUTE FUNCTION auto_create_external_submissions();

-- Update external_work_package_submissions table to ensure proper unique constraint
DROP INDEX IF EXISTS idx_external_submissions_unique;
CREATE UNIQUE INDEX idx_external_submissions_unique 
ON external_work_package_submissions (work_package_id, external_user_id, rfp_invitation_id);

-- Create function to validate work package data integrity
CREATE OR REPLACE FUNCTION public.validate_work_package_data_integrity(_rfp_id uuid)
RETURNS TABLE(
  anbieter_name text,
  work_package_count bigint,
  external_submission_count bigint,
  missing_submissions bigint,
  status text
) AS $$
BEGIN
  RETURN QUERY
  WITH anbieter_boards AS (
    SELECT 
      arb.anbieter_id,
      a.name as anbieter_name,
      arb.board_data,
      jsonb_array_length(arb.board_data->'work_packages') as wp_count
    FROM anbieter_rfp_boards arb
    JOIN anbieter a ON a.id = arb.anbieter_id
    WHERE arb.rfp_id = _rfp_id
  ),
  submission_counts AS (
    SELECT 
      ri.anbieter_id,
      COUNT(ewps.id) as submission_count
    FROM rfp_invitations ri
    LEFT JOIN external_work_package_submissions ewps ON ewps.rfp_invitation_id = ri.id
    WHERE ri.rfp_id = _rfp_id
    GROUP BY ri.anbieter_id
  )
  SELECT 
    ab.anbieter_name,
    ab.wp_count as work_package_count,
    COALESCE(sc.submission_count, 0) as external_submission_count,
    GREATEST(0, ab.wp_count - COALESCE(sc.submission_count, 0)) as missing_submissions,
    CASE 
      WHEN ab.wp_count = COALESCE(sc.submission_count, 0) THEN 'Complete'
      ELSE 'Incomplete'
    END as status
  FROM anbieter_boards ab
  LEFT JOIN submission_counts sc ON sc.anbieter_id = ab.anbieter_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;