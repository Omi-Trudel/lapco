-- Phase 1: Fix Database Schema - Convert questions from text[] to jsonb for proper Question object storage

-- Update mandate_work_packages table to use jsonb for questions
ALTER TABLE public.mandate_work_packages 
ALTER COLUMN questions TYPE jsonb USING (
  CASE 
    WHEN questions = '{}' OR array_length(questions, 1) IS NULL THEN '[]'::jsonb
    ELSE (
      SELECT jsonb_agg(
        CASE 
          -- Intelligent type detection based on question text
          WHEN LOWER(question_text) LIKE '%ja/nein%' OR 
               LOWER(question_text) LIKE '%checkbox%' OR 
               LOWER(question_text) LIKE '%bestätig%' OR 
               LOWER(question_text) LIKE '%confirm%' THEN
            jsonb_build_object(
              'id', 'q_' || extract(epoch from now()) || '_' || row_number() OVER(),
              'text', question_text,
              'type', 'checkbox',
              'required', false
            )
          WHEN LOWER(question_text) LIKE '%auswahl%' OR 
               LOWER(question_text) LIKE '%option%' OR 
               LOWER(question_text) LIKE '%wählen%' OR 
               LOWER(question_text) LIKE '%choose%' OR 
               LOWER(question_text) LIKE '%select%' THEN
            jsonb_build_object(
              'id', 'q_' || extract(epoch from now()) || '_' || row_number() OVER(),
              'text', question_text,
              'type', 'multiple_choice',
              'required', false,
              'options', '["Option 1", "Option 2", "Option 3"]'::jsonb
            )
          ELSE
            jsonb_build_object(
              'id', 'q_' || extract(epoch from now()) || '_' || row_number() OVER(),
              'text', question_text,
              'type', 'text',
              'required', false
            )
        END
      )
      FROM unnest(questions) AS question_text
    )
  END
);

-- Phase 4: Database Data Repair Function
CREATE OR REPLACE FUNCTION public.convert_string_questions_to_objects(questions_array text[])
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  result jsonb := '[]'::jsonb;
  question_text text;
  question_obj jsonb;
BEGIN
  -- Handle empty or null arrays
  IF questions_array IS NULL OR array_length(questions_array, 1) IS NULL THEN
    RETURN '[]'::jsonb;
  END IF;
  
  -- Convert each string question to proper Question object
  FOREACH question_text IN ARRAY questions_array
  LOOP
    -- Intelligent type detection based on question content
    IF LOWER(question_text) LIKE '%ja/nein%' OR 
       LOWER(question_text) LIKE '%checkbox%' OR 
       LOWER(question_text) LIKE '%bestätig%' OR 
       LOWER(question_text) LIKE '%confirm%' THEN
      question_obj := jsonb_build_object(
        'id', 'q_' || extract(epoch from now()) || '_' || floor(random() * 1000),
        'text', question_text,
        'type', 'checkbox',
        'required', false
      );
    ELSIF LOWER(question_text) LIKE '%auswahl%' OR 
          LOWER(question_text) LIKE '%option%' OR 
          LOWER(question_text) LIKE '%wählen%' OR 
          LOWER(question_text) LIKE '%choose%' OR 
          LOWER(question_text) LIKE '%select%' THEN
      question_obj := jsonb_build_object(
        'id', 'q_' || extract(epoch from now()) || '_' || floor(random() * 1000),
        'text', question_text,
        'type', 'multiple_choice',
        'required', false,
        'options', '["Option 1", "Option 2", "Option 3"]'::jsonb
      );
    ELSE
      question_obj := jsonb_build_object(
        'id', 'q_' || extract(epoch from now()) || '_' || floor(random() * 1000),
        'text', question_text,
        'type', 'text',
        'required', false
      );
    END IF;
    
    result := result || question_obj;
  END LOOP;
  
  RETURN result;
END;
$function$;

-- Repair all existing work packages with string questions
UPDATE public.mandate_work_packages 
SET questions = convert_string_questions_to_objects(
  CASE 
    WHEN jsonb_typeof(questions) = 'array' THEN
      -- If already converted to jsonb array, extract text values
      (SELECT array_agg(elem->>'text') 
       FROM jsonb_array_elements(questions) elem
       WHERE elem->>'text' IS NOT NULL)
    ELSE 
      -- Should not happen after ALTER COLUMN, but safety check
      '{}'::text[]
  END
)
WHERE jsonb_typeof(questions) = 'array' 
  AND EXISTS (
    SELECT 1 FROM jsonb_array_elements(questions) elem 
    WHERE elem ? 'text' AND NOT (elem ? 'type' AND elem ? 'id')
  );

-- Update matter_templates to also use jsonb for questions in phases
-- This ensures templates also store proper Question objects
UPDATE public.matter_templates 
SET phases = (
  SELECT jsonb_build_object(
    'buckets', COALESCE(phases->'buckets', '[]'::jsonb),
    'workPackages', (
      SELECT COALESCE(jsonb_agg(
        CASE 
          WHEN wp ? 'questions' AND jsonb_typeof(wp->'questions') = 'array' THEN
            wp || jsonb_build_object(
              'questions', (
                SELECT COALESCE(jsonb_agg(
                  CASE 
                    WHEN jsonb_typeof(q) = 'string' THEN
                      -- Convert string to proper Question object
                      CASE 
                        WHEN LOWER(q #>> '{}') LIKE '%checkbox%' OR LOWER(q #>> '{}') LIKE '%ja/nein%' THEN
                          jsonb_build_object(
                            'id', 'q_' || extract(epoch from now()) || '_' || floor(random() * 1000),
                            'text', q #>> '{}',
                            'type', 'checkbox',
                            'required', false
                          )
                        WHEN LOWER(q #>> '{}') LIKE '%auswahl%' OR LOWER(q #>> '{}') LIKE '%option%' THEN
                          jsonb_build_object(
                            'id', 'q_' || extract(epoch from now()) || '_' || floor(random() * 1000),
                            'text', q #>> '{}',
                            'type', 'multiple_choice',
                            'required', false,
                            'options', '["Option 1", "Option 2", "Option 3"]'::jsonb
                          )
                        ELSE
                          jsonb_build_object(
                            'id', 'q_' || extract(epoch from now()) || '_' || floor(random() * 1000),
                            'text', q #>> '{}',
                            'type', 'text',
                            'required', false
                          )
                      END
                    ELSE q -- Already proper object
                  END
                ), '[]'::jsonb)
                FROM jsonb_array_elements(wp->'questions') q
              )
            )
          ELSE wp
        END
      ), '[]'::jsonb)
      FROM jsonb_array_elements(COALESCE(phases->'workPackages', '[]'::jsonb)) wp
    )
  )
)
WHERE phases IS NOT NULL;