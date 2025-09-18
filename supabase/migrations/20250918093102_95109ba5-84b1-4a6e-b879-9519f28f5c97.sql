-- Create a few key external submissions for Big Law to make their data visible
-- Based on Fixed Fee Fans pattern, create submissions for the main work packages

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
  'bcfe713f-a502-494f-ab7e-8eb982e2a63f'::uuid,
  'wp-70bcb6ee-ea89-4caf-93bd-746c57630ef3',
  jsonb_build_object(
    'rate_associate_1', 280,
    'rate_associate_2', 320, 
    'rate_associate_3', 380,
    'rate_associate_4', 420,
    'rate_associate_5', 480,
    'rate_associate_6', 580,
    'rate_associate_7', 680,
    'rate_associate_8', 780,
    'rate_partner', 950,
    'rate_equity_partner', 1050
  ),
  jsonb_build_object(
    'q_1758184126391_hauayhmqh', 'Big Law Senior Partner',
    'q_1758184158494_vts7dngoe', true
  ),
  'final',
  now(),
  now(),
  now()
WHERE NOT EXISTS (
  SELECT 1 FROM external_work_package_submissions 
  WHERE work_package_id = 'wp-70bcb6ee-ea89-4caf-93bd-746c57630ef3' 
  AND external_user_id = '972ed724-2e62-49ff-ac3e-2ab0bfb80ecb'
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
  'bcfe713f-a502-494f-ab7e-8eb982e2a63f'::uuid,
  'wp-2f1eb4e6-ec5b-4021-9546-0a474d16c94b',
  jsonb_build_object('fixed_price', 22500),
  '{}'::jsonb,
  'final',
  now(),
  now(),
  now()
WHERE NOT EXISTS (
  SELECT 1 FROM external_work_package_submissions 
  WHERE work_package_id = 'wp-2f1eb4e6-ec5b-4021-9546-0a474d16c94b' 
  AND external_user_id = '972ed724-2e62-49ff-ac3e-2ab0bfb80ecb'
);