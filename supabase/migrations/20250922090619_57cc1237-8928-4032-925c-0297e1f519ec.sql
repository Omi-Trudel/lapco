-- Fix existing double-nested question_answers data
UPDATE external_work_package_submissions 
SET question_answers = question_answers->'question_answers',
    updated_at = now()
WHERE question_answers ? 'question_answers';