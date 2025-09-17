-- Create a function to repair corrupted question types in matter templates
CREATE OR REPLACE FUNCTION public.repair_question_types(_mandate_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  template_record RECORD;
  phases_data JSONB;
  work_packages JSONB;
  work_package JSONB;
  questions JSONB;
  question JSONB;
  updated_questions JSONB := '[]'::JSONB;
  updated_work_packages JSONB := '[]'::JSONB;
  updated_phases_data JSONB;
BEGIN
  -- Get the matter template for the mandate
  SELECT phases INTO phases_data 
  FROM matter_templates 
  WHERE mandate_id = _mandate_id;
  
  IF phases_data IS NULL THEN
    RAISE NOTICE 'No matter template found for mandate %', _mandate_id;
    RETURN;
  END IF;
  
  -- Extract work packages from phases data
  work_packages := phases_data->'workPackages';
  IF work_packages IS NULL THEN
    RAISE NOTICE 'No work packages found in template';
    RETURN;
  END IF;
  
  -- Process each work package
  FOR work_package IN SELECT * FROM jsonb_array_elements(work_packages)
  LOOP
    -- Extract questions from work package
    questions := work_package->'questions';
    updated_questions := '[]'::JSONB;
    
    IF questions IS NOT NULL AND jsonb_array_length(questions) > 0 THEN
      -- Process each question to fix type issues
      FOR question IN SELECT * FROM jsonb_array_elements(questions)
      LOOP
        -- Check if question text suggests specific type
        IF question->>'text' ILIKE '%checkbox%' OR question->>'text' ILIKE '%ja/nein%' OR question->>'text' ILIKE '%bestätigen%' THEN
          -- This should be a checkbox question
          question := jsonb_set(question, '{type}', '"checkbox"'::JSONB);
          RAISE NOTICE 'Fixed question "%" to checkbox type', question->>'text';
        ELSIF question->>'text' ILIKE '%auswahl%' OR question->>'text' ILIKE '%option%' OR question->>'text' ILIKE '%wählen%' THEN
          -- This should be a multiple choice question
          question := jsonb_set(question, '{type}', '"multiple_choice"'::JSONB);
          -- Add default options if missing
          IF question->'options' IS NULL THEN
            question := jsonb_set(question, '{options}', '["Option 1", "Option 2"]'::JSONB);
          END IF;
          RAISE NOTICE 'Fixed question "%" to multiple_choice type', question->>'text';
        ELSE
          -- Keep as text but ensure type is correctly set
          question := jsonb_set(question, '{type}', '"text"'::JSONB);
        END IF;
        
        -- Add the fixed question to updated questions
        updated_questions := updated_questions || question;
      END LOOP;
      
      -- Update the work package with fixed questions
      work_package := jsonb_set(work_package, '{questions}', updated_questions);
    END IF;
    
    -- Add the work package to updated work packages
    updated_work_packages := updated_work_packages || work_package;
  END LOOP;
  
  -- Update the phases data with fixed work packages
  updated_phases_data := jsonb_set(phases_data, '{workPackages}', updated_work_packages);
  
  -- Update the matter template with repaired data
  UPDATE matter_templates 
  SET phases = updated_phases_data, updated_at = now()
  WHERE mandate_id = _mandate_id;
  
  RAISE NOTICE 'Successfully repaired question types for mandate %', _mandate_id;
END;
$$;

-- Now repair the specific "Mittwoch1" mandate
-- First, let's find the mandate ID for "Mittwoch1"
DO $$
DECLARE
  mittwoch_mandate_id UUID;
BEGIN
  SELECT id INTO mittwoch_mandate_id 
  FROM mandates 
  WHERE title = 'Mittwoch1' 
  LIMIT 1;
  
  IF mittwoch_mandate_id IS NOT NULL THEN
    RAISE NOTICE 'Found Mittwoch1 mandate: %', mittwoch_mandate_id;
    PERFORM repair_question_types(mittwoch_mandate_id);
  ELSE
    RAISE NOTICE 'Mittwoch1 mandate not found';
  END IF;
END;
$$;