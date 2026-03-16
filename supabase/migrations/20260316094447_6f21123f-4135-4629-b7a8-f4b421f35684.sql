
-- BUG-A6-01 Data Repair: Un-hide mandates that were incorrectly frozen by the old freeze-and-copy logic
UPDATE mandates 
SET 
  is_proposal_template = false, 
  status = 'instructed',
  frozen_at = NULL,
  updated_at = NOW()
WHERE is_proposal_template = true 
  AND frozen_at IS NOT NULL;
