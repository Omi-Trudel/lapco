-- Fix mandate status for previously awarded matters
-- These mandates were awarded before the accept_rfp_proposal RPC function was created
-- They have accepted_at timestamps but status was never updated

-- Update M501 and M500 mandates to active status
UPDATE mandates 
SET 
  status = 'active',
  updated_at = NOW()
WHERE id IN (
  '49992f2b-10cd-4745-81cb-f610b88c7fc3',  -- M501
  'de713d8b-2a3e-49fc-ba17-5bf02b1373cc'   -- M500
);

-- Update their rfp_invitations to accepted status
UPDATE rfp_invitations 
SET 
  status = 'accepted',
  updated_at = NOW()
WHERE id IN (
  'a5a95ac5-6bc9-4864-b0c7-1e85ff9acdd6',  -- M501 - Fixed Fee Fans
  '007e9860-f21b-4274-b212-681330e376a7'   -- M500 - Fixed Fee Fans
);