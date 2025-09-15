-- Add new status values for RFP auction eligibility
ALTER TYPE rfp_status ADD VALUE IF NOT EXISTS 'ready_for_auction';

-- Add not_submitted status for invitation deadlines
-- Note: We'll handle this in application logic since we can't modify existing enum values

-- Create function to calculate RFP auction readiness
CREATE OR REPLACE FUNCTION public.calculate_rfp_auction_status(_rfp_id uuid)
RETURNS rfp_status
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  total_invitations INTEGER;
  submitted_count INTEGER;
  conflicted_count INTEGER;
  non_conflicted_submitted INTEGER;
  past_deadline_count INTEGER;
  rfp_deadline timestamp with time zone;
BEGIN
  -- Get RFP deadline from step_data
  SELECT (step_data->>'einreichungsfrist')::timestamp with time zone
  INTO rfp_deadline
  FROM rfps 
  WHERE id = _rfp_id;

  -- Count total invitations
  SELECT COUNT(*)
  INTO total_invitations
  FROM rfp_invitations
  WHERE rfp_id = _rfp_id;

  -- Count submitted proposals
  SELECT COUNT(*)
  INTO submitted_count
  FROM rfp_invitations
  WHERE rfp_id = _rfp_id 
    AND status = 'submitted';

  -- Count conflicted anbieter
  SELECT COUNT(*)
  INTO conflicted_count
  FROM rfp_invitations
  WHERE rfp_id = _rfp_id 
    AND (
      status = 'conflict_identified' 
      OR (
        conflict_check_required = true 
        AND conflict_check_completed = true 
        AND conflict_check_data->>'hasConflictIdentified' = 'true'
      )
    );

  -- Count non-conflicted submitted
  non_conflicted_submitted := submitted_count;

  -- Count invitations past deadline (for not_submitted logic)
  SELECT COUNT(*)
  INTO past_deadline_count
  FROM rfp_invitations
  WHERE rfp_id = _rfp_id 
    AND status IN ('pending', 'accessed')
    AND rfp_deadline IS NOT NULL 
    AND NOW() > rfp_deadline;

  -- Determine auction readiness
  -- Ready if: at least 2 non-conflicted submissions AND all non-conflicted have responded
  IF non_conflicted_submitted >= 2 
     AND (submitted_count + conflicted_count + past_deadline_count) = total_invitations THEN
    RETURN 'ready_for_auction'::rfp_status;
  END IF;

  -- If all are conflicted or past deadline without submission
  IF conflicted_count = total_invitations 
     OR (conflicted_count + past_deadline_count) = total_invitations THEN
    RETURN 'open'::rfp_status; -- Keep as open for re-invitation
  END IF;

  -- Default to current status logic
  RETURN 'sent'::rfp_status;
END;
$function$;

-- Create function to update RFP status based on invitation changes
CREATE OR REPLACE FUNCTION public.update_rfp_auction_status()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  new_status rfp_status;
BEGIN
  -- Calculate new status
  new_status := calculate_rfp_auction_status(COALESCE(NEW.rfp_id, OLD.rfp_id));
  
  -- Update RFP status if it should be ready_for_auction
  IF new_status = 'ready_for_auction' THEN
    UPDATE rfps 
    SET status = new_status, updated_at = now()
    WHERE id = COALESCE(NEW.rfp_id, OLD.rfp_id) 
      AND status != 'ready_for_auction';
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$function$;

-- Create trigger to update RFP status when invitations change
DROP TRIGGER IF EXISTS trigger_update_rfp_auction_status ON rfp_invitations;
CREATE TRIGGER trigger_update_rfp_auction_status
  AFTER INSERT OR UPDATE OR DELETE ON rfp_invitations
  FOR EACH ROW
  EXECUTE FUNCTION update_rfp_auction_status();