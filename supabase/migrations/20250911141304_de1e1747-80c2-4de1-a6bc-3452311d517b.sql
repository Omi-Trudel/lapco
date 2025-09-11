-- Fix existing 'open' status mandates to 'active' status for better visibility
UPDATE mandates 
SET status = 'active', updated_at = now()
WHERE status = 'open';