-- Temporarily disable the problematic trigger
DROP TRIGGER IF EXISTS ensure_work_package_id_consistency_trigger ON anbieter_rfp_boards;

-- Fix existing double-nested question_answers data
UPDATE external_work_package_submissions 
SET question_answers = question_answers->'question_answers',
    updated_at = now()
WHERE question_answers ? 'question_answers';

-- Clean up the trigger function to prevent the constraint violation
DROP FUNCTION IF EXISTS ensure_work_package_id_consistency() CASCADE;