-- Create external work package submissions for Fixed Fee Fans with pricing data using correct status
INSERT INTO external_work_package_submissions (
  external_user_id,
  rfp_invitation_id,
  work_package_id,
  pricing_data,
  status,
  submitted_at
) VALUES 
-- Get the invitation ID for Fixed Fee Fans and insert submissions for each work package
(
  '972ed724-2e62-49ff-ac3e-2ab0bfb80ecb',
  (SELECT id FROM rfp_invitations WHERE rfp_id = 'c0ef9a90-5fbd-42ba-8256-44bd637e6046' AND anbieter_id = (SELECT id FROM anbieter WHERE name = 'Fixed Fee Fans')),
  'wp_due_diligence_legal',
  '{"fixed_price": "15000", "total_amount": "15000", "pricing_type": "festpreis", "currency": "EUR"}',
  'draft',
  now()
),
(
  '972ed724-2e62-49ff-ac3e-2ab0bfb80ecb',
  (SELECT id FROM rfp_invitations WHERE rfp_id = 'c0ef9a90-5fbd-42ba-8256-44bd637e6046' AND anbieter_id = (SELECT id FROM anbieter WHERE name = 'Fixed Fee Fans')),
  'wp_contracts_review',
  '{"fixed_price": "8000", "total_amount": "8000", "pricing_type": "festpreis", "currency": "EUR"}',
  'draft',
  now()
),
(
  '972ed724-2e62-49ff-ac3e-2ab0bfb80ecb',
  (SELECT id FROM rfp_invitations WHERE rfp_id = 'c0ef9a90-5fbd-42ba-8256-44bd637e6046' AND anbieter_id = (SELECT id FROM anbieter WHERE name = 'Fixed Fee Fans')),
  'wp_regulatory_compliance',
  '{"fixed_price": "12000", "total_amount": "12000", "pricing_type": "festpreis", "currency": "EUR"}',
  'draft',
  now()
),
(
  '972ed724-2e62-49ff-ac3e-2ab0bfb80ecb',
  (SELECT id FROM rfp_invitations WHERE rfp_id = 'c0ef9a90-5fbd-42ba-8256-44bd637e6046' AND anbieter_id = (SELECT id FROM anbieter WHERE name = 'Fixed Fee Fans')),
  'wp_final_negotiations',
  '{"fixed_price": "6000", "total_amount": "6000", "pricing_type": "festpreis", "currency": "EUR"}',
  'draft',
  now()
);

-- Update Fixed Fee Fans invitation status to submitted
UPDATE rfp_invitations 
SET status = 'submitted', submitted_at = now()
WHERE rfp_id = 'c0ef9a90-5fbd-42ba-8256-44bd637e6046' 
  AND anbieter_id = (SELECT id FROM anbieter WHERE name = 'Fixed Fee Fans');

-- Update Fixed Fee Fans board status to submitted
UPDATE anbieter_rfp_boards 
SET status = 'submitted'
WHERE rfp_id = 'c0ef9a90-5fbd-42ba-8256-44bd637e6046' 
  AND anbieter_id = (SELECT id FROM anbieter WHERE name = 'Fixed Fee Fans');