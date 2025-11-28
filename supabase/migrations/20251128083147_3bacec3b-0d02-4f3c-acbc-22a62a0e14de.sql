
-- Create budget commitment for Project Exit mandate
INSERT INTO budget_commitments (
  budget_allocation_id,
  mandate_id,
  commitment_amount,
  rfp_invitation_id,
  status,
  commitment_date
)
VALUES (
  '05a10427-0484-4345-8de7-76fede699831', -- M&A DACH allocation
  'a45c1cca-b705-4e42-a448-4a75be5f5493', -- Project Exit mandate
  472500,                                   -- TBV from accepted proposal
  '588fb388-2066-40ab-a788-9d1b2de9a015', -- Fixed Fee Fans invitation
  'active',
  NOW()
);

-- Update the allocation's reserved amount to include this commitment
UPDATE budget_allocations
SET reserved_amount = reserved_amount + 472500
WHERE id = '05a10427-0484-4345-8de7-76fede699831';
