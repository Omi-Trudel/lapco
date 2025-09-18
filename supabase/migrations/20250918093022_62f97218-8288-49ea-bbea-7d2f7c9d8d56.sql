-- Create external submissions for Big Law manually
-- Check if any exist first, then create

-- Delete any existing Big Law submissions first (in case there are orphaned ones)
DELETE FROM external_work_package_submissions 
WHERE external_user_id = '972ed724-2e62-49ff-ac3e-2ab0bfb80ecb';

-- Create the submissions that match what Fixed Fee Fans has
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
) VALUES 
-- WP1 with hourly rates and question answers
(
  '972ed724-2e62-49ff-ac3e-2ab0bfb80ecb'::uuid,
  'bcfe713f-a502-494f-ab7e-8eb982e2a63f'::uuid,
  'wp-70bcb6ee-ea89-4caf-93bd-746c57630ef3',
  jsonb_build_object(
    'rate_associate_1', 250,
    'rate_associate_2', 275,
    'rate_associate_3', 300,
    'rate_associate_4', 350,
    'rate_associate_5', 450,
    'rate_associate_6', 550,
    'rate_associate_7', 650,
    'rate_associate_8', 750,
    'rate_partner', 900,
    'rate_equity_partner', 1000
  ),
  jsonb_build_object(
    'q_1758184126391_hauayhmqh', 'Big Law Partner',
    'q_1758184158494_vts7dngoe', true
  ),
  'final',
  now(),
  now(),
  now()
),
-- WP2 with fixed price (similar to Fixed Fee Fans)
(
  '972ed724-2e62-49ff-ac3e-2ab0bfb80ecb'::uuid,
  'bcfe713f-a502-494f-ab7e-8eb982e2a63f'::uuid,
  'wp-2f1eb4e6-ec5b-4021-9546-0a474d16c94b',
  jsonb_build_object('fixed_price', 12500),
  '{}'::jsonb,
  'final',
  now(),
  now(),
  now()
),
-- Work package with comments
(
  '972ed724-2e62-49ff-ac3e-2ab0bfb80ecb'::uuid,
  'bcfe713f-a502-494f-ab7e-8eb982e2a63f'::uuid,
  'wp-ca23ff9d-6bf9-4b54-af39-a17671e53b0b',
  jsonb_build_object('comments', 'Annahme - Big Law assumptions and approach'),
  '{}'::jsonb,
  'final',
  now(),
  now(),
  now()
);