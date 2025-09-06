-- Add conflict checking and deadline fields to RFP invitations
ALTER TABLE public.rfp_invitations 
ADD COLUMN conflict_check_required boolean DEFAULT false,
ADD COLUMN conflict_check_completed boolean DEFAULT false,
ADD COLUMN conflict_check_data jsonb DEFAULT null,
ADD COLUMN einreichungsfrist timestamp with time zone DEFAULT null;

-- Update existing RFP invitations to have conflict check required for new ones
UPDATE public.rfp_invitations 
SET conflict_check_required = true 
WHERE created_at > now() - interval '30 days';

-- Add index for performance
CREATE INDEX idx_rfp_invitations_conflict_check ON public.rfp_invitations(conflict_check_required, conflict_check_completed);
CREATE INDEX idx_rfp_invitations_deadline ON public.rfp_invitations(einreichungsfrist);

-- Add progress tracking fields to external work package submissions
ALTER TABLE public.external_work_package_submissions
ADD COLUMN progress_percentage numeric DEFAULT 0,
ADD COLUMN last_activity_at timestamp with time zone DEFAULT now();

-- Create trigger to update last_activity_at
CREATE OR REPLACE FUNCTION update_external_submission_activity()
RETURNS TRIGGER AS $$
BEGIN
  NEW.last_activity_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_external_submission_activity
    BEFORE UPDATE ON public.external_work_package_submissions
    FOR EACH ROW
    EXECUTE FUNCTION update_external_submission_activity();