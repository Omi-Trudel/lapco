-- Phase 1: Fix Database Schema - Convert questions from text[] to jsonb
-- Use a safer approach with step-by-step conversion

-- First, create conversion function
CREATE OR REPLACE FUNCTION public.convert_text_array_to_question_objects(questions_array text[])
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  result jsonb := '[]'::jsonb;
  question_text text;
  question_obj jsonb;
  counter integer := 1;
BEGIN
  -- Handle empty or null arrays
  IF questions_array IS NULL OR array_length(questions_array, 1) IS NULL THEN
    RETURN '[]'::jsonb;
  END IF;
  
  -- Convert each string question to proper Question object
  FOREACH question_text IN ARRAY questions_array
  LOOP
    -- Skip empty strings
    IF question_text IS NULL OR trim(question_text) = '' THEN
      CONTINUE;
    END IF;
    
    -- Intelligent type detection based on question content
    IF LOWER(question_text) LIKE '%ja/nein%' OR 
       LOWER(question_text) LIKE '%checkbox%' OR 
       LOWER(question_text) LIKE '%bestätig%' OR 
       LOWER(question_text) LIKE '%confirm%' THEN
      question_obj := jsonb_build_object(
        'id', 'q_' || extract(epoch from now())::bigint || '_' || counter,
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
        'id', 'q_' || extract(epoch from now())::bigint || '_' || counter,
        'text', question_text,
        'type', 'multiple_choice',
        'required', false,
        'options', '["Option 1", "Option 2", "Option 3"]'::jsonb
      );
    ELSE
      question_obj := jsonb_build_object(
        'id', 'q_' || extract(epoch from now())::bigint || '_' || counter,
        'text', question_text,
        'type', 'text',
        'required', false
      );
    END IF;
    
    result := result || question_obj;
    counter := counter + 1;
  END LOOP;
  
  RETURN result;
END;
$function$;

-- Add new jsonb column
ALTER TABLE public.mandate_work_packages ADD COLUMN questions_new jsonb DEFAULT '[]'::jsonb;

-- Populate new column with converted data
UPDATE public.mandate_work_packages 
SET questions_new = convert_text_array_to_question_objects(questions);

-- Drop old column and rename new one
ALTER TABLE public.mandate_work_packages DROP COLUMN questions;
ALTER TABLE public.mandate_work_packages RENAME COLUMN questions_new TO questions;

-- Set NOT NULL constraint
ALTER TABLE public.mandate_work_packages ALTER COLUMN questions SET NOT NULL;
ALTER TABLE public.mandate_work_packages ALTER COLUMN questions SET DEFAULT '[]'::jsonb;