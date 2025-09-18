-- Fix Fixed Fee Fans submissions by using the correct invitation ID
-- First delete any conflicting submissions
DELETE FROM external_work_package_submissions 
WHERE external_user_id = '972ed724-2e62-49ff-ac3e-2ab0bfb80ecb'
  AND work_package_id IN (
    'wp-70bcb6ee-ea89-4caf-93bd-746c57630ef3',
    'wp-2f1eb4e6-ec5b-4021-9546-0a474d16c94b', 
    'wp-35b24db4-bb7c-4bf4-922b-5ef3b067fe6e'
  )
  AND rfp_invitation_id NOT IN (
    'bcfe713f-a502-494f-ab7e-8eb982e2a63f'  -- Keep Big Law's submissions
  );

-- Insert Fixed Fee Fans submissions with correct invitation ID
-- Fixed Fee Fans invitation: 2f2a6a44-4c5a-4771-996e-ee35ebabfb95

-- Insert submission for WP1 (with hourly rates and questions)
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
VALUES (
  '972ed724-2e62-49ff-ac3e-2ab0bfb80ecb'::uuid,
  '2f2a6a44-4c5a-4771-996e-ee35ebabfb95'::uuid,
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
);

-- Insert submission for WP2 (fixed fee work package)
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
VALUES (
  '972ed724-2e62-49ff-ac3e-2ab0bfb80ecb'::uuid,
  '2f2a6a44-4c5a-4771-996e-ee35ebabfb95'::uuid,
  'wp-2f1eb4e6-ec5b-4021-9546-0a474d16c94b',
  jsonb_build_object('fixed_price', 18500),
  '{}'::jsonb,
  'final',
  now(),
  now(),
  now()
);

-- Insert submission for WP3 (cap amount work package)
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
VALUES (
  '972ed724-2e62-49ff-ac3e-2ab0bfb80ecb'::uuid,
  '2f2a6a44-4c5a-4771-996e-ee35ebabfb95'::uuid,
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
);