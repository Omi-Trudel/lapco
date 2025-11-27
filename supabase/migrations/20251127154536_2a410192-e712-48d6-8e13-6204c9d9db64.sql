-- Update Big Law's Commercial Due Diligence submission with fixed_price of 55,000
UPDATE external_work_package_submissions
SET pricing_data = jsonb_build_object('fixed_price', '55000'),
    updated_at = now()
WHERE id = 'c390006d-c714-44e6-b856-8afc0217ec2c';

-- Refresh the board total for Big Law in M&A komplett Demo RFP
SELECT manual_refresh_board_total(
  '09f6dada-e0b2-4a34-8849-7890b6382f23'::uuid,
  '550e8400-e29b-41d4-a716-446655440003'::uuid
);