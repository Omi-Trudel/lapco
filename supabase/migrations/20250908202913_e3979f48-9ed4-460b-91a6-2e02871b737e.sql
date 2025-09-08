-- Fix rfp_invitations status constraint to allow 'submitted' (and other app-used statuses)

-- Drop existing CHECK constraint if present
ALTER TABLE public.rfp_invitations
DROP CONSTRAINT IF EXISTS rfp_invitations_status_check;

-- Recreate CHECK constraint with the full, app-supported status set
ALTER TABLE public.rfp_invitations
ADD CONSTRAINT rfp_invitations_status_check
CHECK (status IN (
  'pending',              -- initial state after invite
  'accessed',             -- invite link accessed / conflict check passed
  'submitted',            -- proposal submitted by external counsel
  'conflict_identified',  -- conflict detected during conflict check
  'completed'             -- optional terminal state used in UI filters
));