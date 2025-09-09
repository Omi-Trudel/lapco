-- Add total_festpreis_amount column to anbieter_rfp_boards
ALTER TABLE anbieter_rfp_boards 
ADD COLUMN total_festpreis_amount NUMERIC DEFAULT 0;

-- Create function to calculate total festpreis for an anbieter board
CREATE OR REPLACE FUNCTION calculate_anbieter_festpreis_total(
  board_id UUID
) RETURNS NUMERIC AS $$
DECLARE
  board_record RECORD;
  work_package JSONB;
  submission_record RECORD;
  total_amount NUMERIC := 0;
  fixed_price_value TEXT;
BEGIN
  -- Get the board record
  SELECT * INTO board_record 
  FROM anbieter_rfp_boards 
  WHERE id = board_id;
  
  IF NOT FOUND THEN
    RETURN 0;
  END IF;
  
  -- Calculate from board_data work packages with Festpreis
  IF board_record.board_data ? 'workPackages' THEN
    FOR work_package IN SELECT * FROM jsonb_array_elements(board_record.board_data->'workPackages')
    LOOP
      -- Check if work package has Festpreis pricing and a fixed price
      IF (work_package->>'pricing_type' = 'festpreis' OR work_package->>'pricing' = 'Festpreis') 
         AND work_package ? 'pricing_details' 
         AND work_package->'pricing_details' ? 'fixed_price' THEN
        
        fixed_price_value := work_package->'pricing_details'->>'fixed_price';
        IF fixed_price_value IS NOT NULL AND fixed_price_value != '' THEN
          total_amount := total_amount + COALESCE(parse_de_number(fixed_price_value), 0);
        END IF;
      END IF;
    END LOOP;
  END IF;
  
  -- Add amounts from external_work_package_submissions with fixed_fee
  FOR submission_record IN 
    SELECT pricing_data, work_package_id
    FROM external_work_package_submissions ewps
    WHERE ewps.rfp_invitation_id IN (
      SELECT ri.id 
      FROM rfp_invitations ri 
      WHERE ri.rfp_id = board_record.rfp_id 
        AND ri.anbieter_id = board_record.anbieter_id
    )
    AND ewps.status = 'submitted'
  LOOP
    -- Check if submission has fixed_fee (which indicates Festpreis)
    IF submission_record.pricing_data ? 'fixed_price' THEN
      fixed_price_value := submission_record.pricing_data->>'fixed_price';
      IF fixed_price_value IS NOT NULL AND fixed_price_value != '' THEN
        total_amount := total_amount + COALESCE(parse_de_number(fixed_price_value), 0);
      END IF;
    END IF;
  END LOOP;
  
  RETURN total_amount;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to update anbieter board total
CREATE OR REPLACE FUNCTION update_anbieter_festpreis_total()
RETURNS TRIGGER AS $$
DECLARE
  board_id_to_update UUID;
BEGIN
  -- Determine which board to update based on trigger table
  IF TG_TABLE_NAME = 'anbieter_rfp_boards' THEN
    board_id_to_update := COALESCE(NEW.id, OLD.id);
  ELSIF TG_TABLE_NAME = 'external_work_package_submissions' THEN
    -- Find the board that corresponds to this submission
    SELECT arb.id INTO board_id_to_update
    FROM anbieter_rfp_boards arb
    JOIN rfp_invitations ri ON ri.rfp_id = arb.rfp_id AND ri.anbieter_id = arb.anbieter_id
    WHERE ri.id = COALESCE(NEW.rfp_invitation_id, OLD.rfp_invitation_id);
  END IF;
  
  -- Update the total for the affected board
  IF board_id_to_update IS NOT NULL THEN
    UPDATE anbieter_rfp_boards 
    SET total_festpreis_amount = calculate_anbieter_festpreis_total(board_id_to_update),
        updated_at = NOW()
    WHERE id = board_id_to_update;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create triggers to automatically update totals
CREATE TRIGGER trigger_update_anbieter_festpreis_total_board
  AFTER INSERT OR UPDATE ON anbieter_rfp_boards
  FOR EACH ROW EXECUTE FUNCTION update_anbieter_festpreis_total();

CREATE TRIGGER trigger_update_anbieter_festpreis_total_submission
  AFTER INSERT OR UPDATE OR DELETE ON external_work_package_submissions
  FOR EACH ROW EXECUTE FUNCTION update_anbieter_festpreis_total();

-- Update existing records with calculated totals
UPDATE anbieter_rfp_boards 
SET total_festpreis_amount = calculate_anbieter_festpreis_total(id);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_anbieter_rfp_boards_totals 
ON anbieter_rfp_boards(rfp_id, anbieter_id, total_festpreis_amount);