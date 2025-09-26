-- Add proposal acceptance fields to rfp_invitations table
ALTER TABLE public.rfp_invitations 
ADD COLUMN accepted_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN accepted_by UUID REFERENCES auth.users(id);

-- Add constraint to ensure only one invitation per RFP can be accepted
CREATE UNIQUE INDEX idx_rfp_invitations_one_accepted_per_rfp 
ON public.rfp_invitations (rfp_id) 
WHERE accepted_at IS NOT NULL;