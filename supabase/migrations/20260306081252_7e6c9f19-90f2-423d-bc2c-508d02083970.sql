
CREATE OR REPLACE FUNCTION public.validate_question_types(phases_data jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  work_package jsonb;
  question jsonb;
  question_text text;
  inferred_type text;
  validated_questions jsonb := '[]'::jsonb;
  validated_work_packages jsonb := '[]'::jsonb;
  validated_phases jsonb;
  doc_upload_enabled boolean;
BEGIN
  IF phases_data IS NULL THEN
    RETURN phases_data;
  END IF;
  
  IF phases_data ? 'workPackages' AND jsonb_typeof(phases_data->'workPackages') = 'array' THEN
    FOR work_package IN SELECT * FROM jsonb_array_elements(phases_data->'workPackages')
    LOOP
      validated_questions := '[]'::jsonb;
      
      IF work_package ? 'questions' AND jsonb_typeof(work_package->'questions') = 'array' THEN
        FOR question IN SELECT * FROM jsonb_array_elements(work_package->'questions')
        LOOP
          -- Preserve document_upload_enabled from the original question
          doc_upload_enabled := COALESCE((question->>'document_upload_enabled')::boolean, false);
          
          IF question ? 'text' AND question ? 'type' THEN
            question_text := LOWER(question->>'text');
            
            IF question->>'type' = 'text' THEN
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
              
              IF inferred_type != question->>'type' THEN
                question := question || jsonb_build_object('type', inferred_type);
              END IF;
            END IF;
            
            -- Ensure document_upload_enabled is preserved
            question := question || jsonb_build_object('document_upload_enabled', doc_upload_enabled);
            
            IF question->>'type' IN ('text', 'checkbox', 'multiple_choice') THEN
              IF question->>'type' = 'multiple_choice' AND NOT (question ? 'options') THEN
                question := question || '{"options": ["Option 1", "Option 2", "Option 3"]}'::jsonb;
              END IF;
              
              IF NOT (question ? 'required') THEN
                question := question || '{"required": false}'::jsonb;
              END IF;
              
              validated_questions := validated_questions || question;
            ELSE
              question := question || '{"type": "text", "required": false}'::jsonb;
              validated_questions := validated_questions || question;
            END IF;
          ELSIF question ? 'text' THEN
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
            
            IF inferred_type = 'multiple_choice' THEN
              validated_questions := validated_questions || jsonb_build_object(
                'id', 'q_' || extract(epoch from now()) || '_' || floor(random() * 1000),
                'text', question->>'text',
                'type', inferred_type,
                'required', false,
                'document_upload_enabled', doc_upload_enabled,
                'options', '["Option 1", "Option 2", "Option 3"]'::jsonb
              );
            ELSE
              validated_questions := validated_questions || jsonb_build_object(
                'id', 'q_' || extract(epoch from now()) || '_' || floor(random() * 1000),
                'text', question->>'text',
                'type', inferred_type,
                'required', false,
                'document_upload_enabled', doc_upload_enabled
              );
            END IF;
          END IF;
        END LOOP;
      END IF;
      
      work_package := work_package || jsonb_build_object('questions', validated_questions);
      validated_work_packages := validated_work_packages || work_package;
    END LOOP;
    
    validated_phases := phases_data || jsonb_build_object('workPackages', validated_work_packages);
  ELSE
    validated_phases := phases_data;
  END IF;
  
  RETURN validated_phases;
END;
$function$;
