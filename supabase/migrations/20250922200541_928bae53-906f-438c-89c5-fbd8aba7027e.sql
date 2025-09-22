-- COMPREHENSIVE STACK DEPTH FIX SOLUTION
-- Phase 1: Create Security Definer Functions to Replace Complex RLS Policies

-- Function to check if user can access external submissions
CREATE OR REPLACE FUNCTION public.can_access_external_submission(_external_user_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM external_users eu 
    WHERE eu.id = _external_user_id AND eu.user_id = _user_id
  );
$$;

-- Function to check if user owns RFP for submission
CREATE OR REPLACE FUNCTION public.can_view_rfp_submission(_rfp_invitation_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM rfp_invitations ri
    JOIN rfps r ON r.id = ri.rfp_id
    WHERE ri.id = _rfp_invitation_id AND r.user_id = _user_id
  );
$$;

-- Phase 2: Create Optimized Board Total Refresh Function
CREATE OR REPLACE FUNCTION public.refresh_board_total_simple(_rfp_id uuid, _anbieter_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_total numeric;
BEGIN
  -- Calculate total using the existing function but bypass RLS
  SELECT calculate_festpreis_total(_rfp_id, _anbieter_id, board_data)
  INTO new_total
  FROM anbieter_rfp_boards
  WHERE rfp_id = _rfp_id AND anbieter_id = _anbieter_id;
  
  -- Update only the total field to avoid triggering other cascades
  UPDATE anbieter_rfp_boards
  SET total_festpreis_amount = COALESCE(new_total, 0),
      updated_at = now()
  WHERE rfp_id = _rfp_id AND anbieter_id = _anbieter_id;
END;
$$;

-- Phase 3: Create Dedicated Upsert Function for External Submissions
CREATE OR REPLACE FUNCTION public.upsert_external_submission(
  _work_package_id text,
  _external_user_id uuid,
  _rfp_invitation_id uuid,
  _pricing_data jsonb DEFAULT '{}',
  _question_answers jsonb DEFAULT '{}',
  _status text DEFAULT 'draft'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  submission_record external_work_package_submissions;
  rfp_info RECORD;
BEGIN
  -- Verify user has access (security check)
  IF NOT can_access_external_submission(_external_user_id, auth.uid()) THEN
    RAISE EXCEPTION 'Access denied: User cannot access this external submission';
  END IF;
  
  -- Get RFP information for board refresh
  SELECT ri.rfp_id, ri.anbieter_id
  INTO rfp_info
  FROM rfp_invitations ri
  WHERE ri.id = _rfp_invitation_id;
  
  -- Perform UPSERT with all data
  INSERT INTO external_work_package_submissions (
    work_package_id,
    external_user_id,
    rfp_invitation_id,
    pricing_data,
    question_answers,
    status,
    updated_at,
    last_activity_at
  )
  VALUES (
    _work_package_id,
    _external_user_id,
    _rfp_invitation_id,
    COALESCE(_pricing_data, '{}'),
    COALESCE(_question_answers, '{}'),
    _status,
    now(),
    now()
  )
  ON CONFLICT (work_package_id, external_user_id, rfp_invitation_id)
  DO UPDATE SET
    pricing_data = COALESCE(EXCLUDED.pricing_data, external_work_package_submissions.pricing_data),
    question_answers = COALESCE(EXCLUDED.question_answers, external_work_package_submissions.question_answers),
    status = EXCLUDED.status,
    updated_at = now(),
    last_activity_at = now()
  RETURNING * INTO submission_record;
  
  -- Refresh board total if we have RFP info
  IF rfp_info.rfp_id IS NOT NULL AND rfp_info.anbieter_id IS NOT NULL THEN
    PERFORM refresh_board_total_simple(rfp_info.rfp_id, rfp_info.anbieter_id);
  END IF;
  
  -- Return success with submission data
  RETURN jsonb_build_object(
    'success', true,
    'submission_id', submission_record.id,
    'status', submission_record.status,
    'updated_at', submission_record.updated_at
  );
  
EXCEPTION
  WHEN others THEN
    -- Return error information
    RETURN jsonb_build_object(
      'success', false,
      'error', SQLERRM,
      'sqlstate', SQLSTATE
    );
END;
$$;

-- Phase 4: Replace Complex RLS Policies with Simple Security Definer Function Calls
-- Drop existing complex policies
DROP POLICY IF EXISTS "External users can create their own submissions" ON external_work_package_submissions;
DROP POLICY IF EXISTS "External users can view their own submissions" ON external_work_package_submissions;
DROP POLICY IF EXISTS "External users can update their own submissions" ON external_work_package_submissions;
DROP POLICY IF EXISTS "RFP owners can view submissions for their RFPs" ON external_work_package_submissions;

-- Create new simplified policies using security definer functions
CREATE POLICY "Simple external user access" ON external_work_package_submissions
FOR ALL USING (can_access_external_submission(external_user_id, auth.uid()));

CREATE POLICY "Simple RFP owner access" ON external_work_package_submissions
FOR SELECT USING (can_view_rfp_submission(rfp_invitation_id, auth.uid()));

-- Phase 5: Replace Complex Trigger with Optimized Version
-- Drop existing trigger
DROP TRIGGER IF EXISTS trg_refresh_board_total_on_submission ON external_work_package_submissions;

-- Create optimized trigger function
CREATE OR REPLACE FUNCTION public.optimized_refresh_board_total_on_submission()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_rfp uuid;
  v_anbieter uuid;
BEGIN
  -- Get RFP info efficiently 
  SELECT ri.rfp_id, ri.anbieter_id
  INTO v_rfp, v_anbieter
  FROM rfp_invitations ri
  WHERE ri.id = COALESCE(NEW.rfp_invitation_id, OLD.rfp_invitation_id);

  -- Only refresh if we have the required info
  IF v_rfp IS NOT NULL AND v_anbieter IS NOT NULL THEN
    PERFORM refresh_board_total_simple(v_rfp, v_anbieter);
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$$;

-- Create new optimized trigger
CREATE TRIGGER trg_optimized_refresh_board_total_on_submission
  AFTER INSERT OR UPDATE OR DELETE ON external_work_package_submissions
  FOR EACH ROW EXECUTE FUNCTION optimized_refresh_board_total_on_submission();