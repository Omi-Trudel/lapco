-- Fix stack depth issue by removing refresh_board_total_simple call from upsert function
CREATE OR REPLACE FUNCTION public.upsert_external_submission(
  _work_package_id text, 
  _external_user_id uuid, 
  _rfp_invitation_id uuid, 
  _pricing_data jsonb DEFAULT '{}'::jsonb, 
  _question_answers jsonb DEFAULT '{}'::jsonb, 
  _status text DEFAULT 'draft'::text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  submission_record external_work_package_submissions;
  final_pricing_data jsonb;
  final_question_answers jsonb;
BEGIN
  -- Verify user has access (security check)
  IF NOT can_access_external_submission(_external_user_id, auth.uid()) THEN
    RAISE EXCEPTION 'Access denied: User cannot access this external submission';
  END IF;
  
  -- Ensure we have valid JSON objects, not null
  final_pricing_data := COALESCE(_pricing_data, '{}');
  final_question_answers := COALESCE(_question_answers, '{}');
  
  -- Logging for debugging
  RAISE NOTICE 'Upserting submission: work_package_id=%, pricing_data=%, question_answers=%, status=%', 
    _work_package_id, final_pricing_data, final_question_answers, _status;
  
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
    final_pricing_data,
    final_question_answers,
    _status,
    now(),
    now()
  )
  ON CONFLICT (work_package_id, external_user_id, rfp_invitation_id)
  DO UPDATE SET
    pricing_data = final_pricing_data,
    question_answers = final_question_answers,
    status = EXCLUDED.status,
    updated_at = now(),
    last_activity_at = now()
  RETURNING * INTO submission_record;
  
  -- Return success with submission data
  RETURN jsonb_build_object(
    'success', true,
    'submission_id', submission_record.id,
    'status', submission_record.status,
    'updated_at', submission_record.updated_at,
    'pricing_data_keys', jsonb_object_keys(submission_record.pricing_data),
    'question_answers_keys', jsonb_object_keys(submission_record.question_answers)
  );
  
EXCEPTION
  WHEN others THEN
    -- Return error information with more detail
    RETURN jsonb_build_object(
      'success', false,
      'error', SQLERRM,
      'sqlstate', SQLSTATE,
      'work_package_id', _work_package_id,
      'pricing_data_size', jsonb_typeof(final_pricing_data),
      'question_answers_size', jsonb_typeof(final_question_answers)
    );
END;
$$;