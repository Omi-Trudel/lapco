-- Create external submissions for Fixed Fee Fans to fix missing data
-- Fixed Fee Fans invitation: e57fd2ff-7ba3-4bf5-bd8b-93b2d6ad8fca

-- Insert submission for WP1 (with hourly rates and questions) - if not exists
INSERT INTO external_work_package_submissions (
  external_user_id,
  rfp_invitation_id,
  work_package_id,
  pricing_data,
  question_answers,
  status,
  submitted_at,
  created_at,
  updated_at
)
SELECT
  '972ed724-2e62-49ff-ac3e-2ab0bfb80ecb'::uuid,
  'e57fd2ff-7ba3-4bf5-bd8b-93b2d6ad8fca'::uuid,
  'wp-70bcb6ee-ea89-4caf-93bd-746c57630ef3',
  jsonb_build_object(
    'rate_associate_1', 240,
    'rate_associate_2', 280, 
    'rate_associate_3', 320,
    'rate_associate_4', 360,
    'rate_associate_5', 400,
    'rate_associate_6', 450,
    'rate_associate_7', 500,
    'rate_associate_8', 550,
    'rate_partner', 750,
    'rate_equity_partner', 850
  ),
  jsonb_build_object(
    'q_1758184126391_hauayhmqh', 'Fixed Fee Partner',
    'q_1758184158494_vts7dngoe', true
  ),
  'final',
  now(),
  now(),
  now()
WHERE NOT EXISTS (
  SELECT 1 FROM external_work_package_submissions 
  WHERE work_package_id = 'wp-70bcb6ee-ea89-4caf-93bd-746c57630ef3' 
  AND rfp_invitation_id = 'e57fd2ff-7ba3-4bf5-bd8b-93b2d6ad8fca'
);

-- Insert submission for WP2 (fixed fee work package) - if not exists
INSERT INTO external_work_package_submissions (
  external_user_id,
  rfp_invitation_id,
  work_package_id,
  pricing_data,
  question_answers,
  status,
  submitted_at,
  created_at,
  updated_at
)
SELECT
  '972ed724-2e62-49ff-ac3e-2ab0bfb80ecb'::uuid,
  'e57fd2ff-7ba3-4bf5-bd8b-93b2d6ad8fca'::uuid,
  'wp-2f1eb4e6-ec5b-4021-9546-0a474d16c94b',
  jsonb_build_object('fixed_price', 18500),
  '{}'::jsonb,
  'final',
  now(),
  now(),
  now()
WHERE NOT EXISTS (
  SELECT 1 FROM external_work_package_submissions 
  WHERE work_package_id = 'wp-2f1eb4e6-ec5b-4021-9546-0a474d16c94b' 
  AND rfp_invitation_id = 'e57fd2ff-7ba3-4bf5-bd8b-93b2d6ad8fca'
);

-- Insert submission for WP3 (cap amount work package) - if not exists
INSERT INTO external_work_package_submissions (
  external_user_id,
  rfp_invitation_id,
  work_package_id,
  pricing_data,
  question_answers,
  status,
  submitted_at,
  created_at,
  updated_at
)
SELECT
  '972ed724-2e62-49ff-ac3e-2ab0bfb80ecb'::uuid,
  'e57fd2ff-7ba3-4bf5-bd8b-93b2d6ad8fca'::uuid,
  'wp-35b24db4-bb7c-4bf4-922b-5ef3b067fe6e',
  jsonb_build_object(
    'cap_amount', 15000,
    'rate_associate_1', 240,
    'rate_associate_2', 280,
    'rate_partner', 750
  ),
  '{}'::jsonb,
  'final',
  now(),
  now(),
  now()
WHERE NOT EXISTS (
  SELECT 1 FROM external_work_package_submissions 
  WHERE work_package_id = 'wp-35b24db4-bb7c-4bf4-922b-5ef3b067fe6e' 
  AND rfp_invitation_id = 'e57fd2ff-7ba3-4bf5-bd8b-93b2d6ad8fca'
);