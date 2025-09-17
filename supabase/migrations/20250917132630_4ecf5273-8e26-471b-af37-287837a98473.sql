-- Enhanced validation function that intelligently detects question types based on content
CREATE OR REPLACE FUNCTION validate_question_types(phases_data jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  work_package jsonb;
  question jsonb;
  question_text text;
  inferred_type text;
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
            question_text := LOWER(question->>'text');
            
            -- Intelligent type detection based on question content
            IF question->>'type' = 'text' THEN
              -- Check if this should actually be a different type
              IF question_text LIKE '%ja/nein%' OR 
                 question_text LIKE '%yes/no%' OR 
                 question_text LIKE '%checkbox%' OR 
                 question_text LIKE '%bestätig%' OR 
                 question_text LIKE '%confirm%' OR
                 question_text LIKE '%check%' OR
                 question_text LIKE '%tick%' THEN
                inferred_type := 'checkbox';
              ELSIF question_text LIKE '%auswahl%' OR 
                    question_text LIKE '%option%' OR 
                    question_text LIKE '%wählen%' OR 
                    question_text LIKE '%choose%' OR 
                    question_text LIKE '%select%' OR
                    question_text LIKE '%multiple%' OR
                    question_text LIKE '%choice%' THEN
                inferred_type := 'multiple_choice';
              ELSE
                inferred_type := 'text';
              END IF;
              
              -- Update question type if inference differs
              IF inferred_type != question->>'type' THEN
                question := question || jsonb_build_object('type', inferred_type);
                RAISE NOTICE 'Inferred question type "%" from text: "%"', inferred_type, question->>'text';
              END IF;
            END IF;
            
            -- Validate question type is valid
            IF question->>'type' IN ('text', 'checkbox', 'multiple_choice') THEN
              -- For multiple_choice, ensure options exist
              IF question->>'type' = 'multiple_choice' AND NOT (question ? 'options') THEN
                question := question || '{"options": ["Option 1", "Option 2", "Option 3"]}'::jsonb;
                RAISE NOTICE 'Added default options to multiple_choice question: "%"', question->>'text';
              END IF;
              
              -- Ensure required field exists
              IF NOT (question ? 'required') THEN
                question := question || '{"required": false}'::jsonb;
              END IF;
              
              validated_questions := validated_questions || question;
            ELSE
              -- Fix invalid type by defaulting to text
              RAISE NOTICE 'Fixing invalid question type: % -> text for question: "%"', question->>'type', question->>'text';
              question := question || '{"type": "text", "required": false}'::jsonb;
              validated_questions := validated_questions || question;
            END IF;
          ELSIF question ? 'text' THEN
            -- Convert string question to proper object with intelligent type detection
            question_text := LOWER(question->>'text');
            
            IF question_text LIKE '%ja/nein%' OR 
               question_text LIKE '%yes/no%' OR 
               question_text LIKE '%checkbox%' OR 
               question_text LIKE '%bestätig%' OR 
               question_text LIKE '%confirm%' THEN
              inferred_type := 'checkbox';
            ELSIF question_text LIKE '%auswahl%' OR 
                  question_text LIKE '%option%' OR 
                  question_text LIKE '%wählen%' OR 
                  question_text LIKE '%choose%' OR 
                  question_text LIKE '%select%' THEN
              inferred_type := 'multiple_choice';
            ELSE
              inferred_type := 'text';
            END IF;
            
            -- Create proper question object
            IF inferred_type = 'multiple_choice' THEN
              validated_questions := validated_questions || jsonb_build_object(
                'id', 'q_' || extract(epoch from now()) || '_' || floor(random() * 1000),
                'text', question->>'text',
                'type', inferred_type,
                'required', false,
                'options', '["Option 1", "Option 2", "Option 3"]'::jsonb
              );
            ELSE
              validated_questions := validated_questions || jsonb_build_object(
                'id', 'q_' || extract(epoch from now()) || '_' || floor(random() * 1000),
                'text', question->>'text',
                'type', inferred_type,
                'required', false
              );
            END IF;
            
            RAISE NOTICE 'Converted string question to % type: "%"', inferred_type, question->>'text';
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

-- Create a specific repair function for corrupted templates
CREATE OR REPLACE FUNCTION repair_corrupted_template_questions(_mandate_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  template_record RECORD;
  repaired_phases jsonb;
  repair_count integer := 0;
BEGIN
  -- Get the matter template for the mandate
  SELECT * INTO template_record 
  FROM matter_templates 
  WHERE mandate_id = _mandate_id;
  
  IF template_record IS NULL THEN
    RAISE NOTICE 'No matter template found for mandate %', _mandate_id;
    RETURN jsonb_build_object('success', false, 'error', 'Template not found');
  END IF;
  
  -- Apply intelligent validation to repair questions
  repaired_phases := validate_question_types(template_record.phases);
  
  -- Update the template with repaired data
  UPDATE matter_templates 
  SET phases = repaired_phases, 
      updated_at = now()
  WHERE mandate_id = _mandate_id;
  
  -- Count repairs made (simplified count)
  SELECT jsonb_array_length(repaired_phases->'workPackages') INTO repair_count;
  
  RAISE NOTICE 'Successfully repaired template for mandate % with % work packages', _mandate_id, repair_count;
  
  RETURN jsonb_build_object(
    'success', true, 
    'mandate_id', _mandate_id,
    'work_packages_processed', repair_count,
    'repaired_phases', repaired_phases
  );
END;
$$;

-- Apply intelligent repair to existing Mittwoch templates
DO $$
DECLARE
  mittwoch_mandate_id uuid;
BEGIN
  -- Find Mittwoch mandate
  SELECT m.id INTO mittwoch_mandate_id 
  FROM mandates m 
  WHERE m.title ILIKE '%Mittwoch%' 
  LIMIT 1;
  
  IF mittwoch_mandate_id IS NOT NULL THEN
    PERFORM repair_corrupted_template_questions(mittwoch_mandate_id);
    RAISE NOTICE 'Applied intelligent repair to Mittwoch template: %', mittwoch_mandate_id;
  END IF;
END $$;