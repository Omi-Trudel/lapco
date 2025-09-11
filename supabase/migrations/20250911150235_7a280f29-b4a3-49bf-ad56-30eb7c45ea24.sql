-- Add rfp_status column to mandates table to track RFP workflow state
ALTER TABLE public.mandates 
ADD COLUMN rfp_status TEXT CHECK (rfp_status IN ('pending', 'active'));

-- Add index for better query performance
CREATE INDEX idx_mandates_rfp_status ON public.mandates(rfp_status);

-- Update existing mandates that have sent RFPs to have "active" status
UPDATE public.mandates 
SET rfp_status = 'active' 
WHERE id IN (
  SELECT DISTINCT m.id 
  FROM mandates m 
  JOIN rfps r ON r.mandate_id = m.id 
  WHERE r.status = 'sent'
);

-- Comment for clarity
COMMENT ON COLUMN public.mandates.rfp_status IS 'Tracks RFP workflow state: pending (draft RFP created but not sent), active (RFP sent to anbieter), null (no RFP started)';