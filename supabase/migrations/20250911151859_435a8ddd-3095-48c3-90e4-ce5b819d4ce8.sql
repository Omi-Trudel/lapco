-- Update existing mandates to have proper rfp_status based on associated RFPs
UPDATE mandates 
SET rfp_status = 'pending'
WHERE id IN (
  SELECT DISTINCT m.id 
  FROM mandates m
  JOIN rfps r ON r.mandate_id = m.id
  WHERE r.status = 'open' AND m.rfp_status IS NULL
);

UPDATE mandates 
SET rfp_status = 'active'
WHERE id IN (
  SELECT DISTINCT m.id 
  FROM mandates m
  JOIN rfps r ON r.mandate_id = m.id
  WHERE r.status = 'sent' AND m.rfp_status IS NULL
);