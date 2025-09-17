-- Add validation function to ensure question types are preserved in matter templates
CREATE OR REPLACE FUNCTION validate_question_types(phases_data jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  work_package jsonb;
  question jsonb;
  validated_questions jsonb := '[]'::jsonb;
  validated_work_packages jsonb := '[]'::jsonb;
  validated_phases jsonb;
BEGIN
  -- Return early if no data
  IF phases_data IS NULL THEN
    RETURN phases_data;
  END IF;
  
  -- Validate work packages if they exist
  IF phases_data ? 'workPackages' AND jsonb_typeof(phases_data->'workPackages') = 'array' THEN
    FOR work_package IN SELECT * FROM jsonb_array_elements(phases_data->'workPackages')
    LOOP
      validated_questions := '[]'::jsonb;
      
      -- Validate questions in this work package
      IF work_package ? 'questions' AND jsonb_typeof(work_package->'questions') = 'array' THEN
        FOR question IN SELECT * FROM jsonb_array_elements(work_package->'questions')
        LOOP
          -- Ensure question has proper structure
          IF question ? 'text' AND question ? 'type' THEN
            -- Validate question type
            IF question->>'type' IN ('text', 'checkbox', 'multiple_choice') THEN
              -- For multiple_choice, ensure options exist
              IF question->>'type' = 'multiple_choice' AND NOT (question ? 'options') THEN
                question := question || '{"options": ["Option 1", "Option 2"]}'::jsonb;
              END IF;
              validated_questions := validated_questions || question;
            ELSE
              -- Fix invalid type
              RAISE NOTICE 'Fixing invalid question type: % -> text', question->>'type';
              question := question || '{"type": "text"}'::jsonb;
              validated_questions := validated_questions || question;
            END IF;
          ELSIF question ? 'text' THEN
            -- Convert string question to proper object
            validated_questions := validated_questions || jsonb_build_object(
              'id', 'q_' || extract(epoch from now()) || '_' || floor(random() * 1000),
              'text', question->>'text',
              'type', 'text',
              'required', false
            );
          END IF;
        END LOOP;
      END IF;
      
      -- Update work package with validated questions
      work_package := work_package || jsonb_build_object('questions', validated_questions);
      validated_work_packages := validated_work_packages || work_package;
    END LOOP;
    
    -- Update phases data with validated work packages
    validated_phases := phases_data || jsonb_build_object('workPackages', validated_work_packages);
  ELSE
    validated_phases := phases_data;
  END IF;
  
  RETURN validated_phases;
END;
$$;

-- Add trigger to validate question types on matter_templates updates
CREATE OR REPLACE FUNCTION trigger_validate_question_types()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  IF NEW.phases IS NOT NULL THEN
    NEW.phases = validate_question_types(NEW.phases);
  END IF;
  RETURN NEW;
END;
$$;

-- Create trigger on matter_templates
DROP TRIGGER IF EXISTS validate_questions_on_update ON matter_templates;
CREATE TRIGGER validate_questions_on_update
  BEFORE INSERT OR UPDATE ON matter_templates
  FOR EACH ROW
  EXECUTE FUNCTION trigger_validate_question_types();

-- Apply validation to existing templates (this will fix corrupted data)
UPDATE matter_templates 
SET phases = validate_question_types(phases), 
    updated_at = now()
WHERE phases IS NOT NULL;