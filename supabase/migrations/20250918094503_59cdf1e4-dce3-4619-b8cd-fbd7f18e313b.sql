-- Update Fixed Fee Fans board data with pricing to make their data visible
-- This approach avoids the unique constraint issue by storing data in board_data

UPDATE anbieter_rfp_boards 
SET 
  board_data = jsonb_set(
    jsonb_set(
      board_data,
      '{work_packages}',
      COALESCE(board_data->'work_packages', '[]'::jsonb) || jsonb_build_array(
        jsonb_build_object(
          'id', 'wp-70bcb6ee-ea89-4caf-93bd-746c57630ef3',
          'title', 'Primary Legal Analysis',
          'pricing_type', 'aufwand',
          'pricing_details', jsonb_build_object(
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
          'question_answers', jsonb_build_object(
            'q_1758184126391_hauayhmqh', 'Fixed Fee Partner',
            'q_1758184158494_vts7dngoe', 'Ja'
          )
        ),
        jsonb_build_object(
          'id', 'wp-2f1eb4e6-ec5b-4021-9546-0a474d16c94b',
          'title', 'Fixed Fee Work Package',
          'pricing_type', 'festpreis',
          'pricing_details', jsonb_build_object('fixed_price', 18500),
          'question_answers', '{}'::jsonb
        ),
        jsonb_build_object(
          'id', 'wp-35b24db4-bb7c-4bf4-922b-5ef3b067fe6e',
          'title', 'Cap Amount Work Package', 
          'pricing_type', 'aufwand',
          'pricing_details', jsonb_build_object(
            'cap_amount', 15000,
            'rate_associate_1', 240,
            'rate_associate_2', 280,
            'rate_partner', 750
          ),
          'question_answers', '{}'::jsonb
        )
      )
    ),
    '{status}',
    '"submitted"'::jsonb
  ),
  total_festpreis_amount = 18500,
  updated_at = now()
WHERE rfp_id = 'a5fed7c5-5b7c-453d-b8de-482f433af39d'
  AND anbieter_id = '40cf9fe6-192d-494e-b360-64bdb3985b6f'; -- Fixed Fee Fans

-- Also update their invitation status to submitted 
UPDATE rfp_invitations 
SET status = 'submitted', updated_at = now()
WHERE rfp_id = 'a5fed7c5-5b7c-453d-b8de-482f433af39d'
  AND anbieter_id = '40cf9fe6-192d-494e-b360-64bdb3985b6f'; -- Fixed Fee Fans