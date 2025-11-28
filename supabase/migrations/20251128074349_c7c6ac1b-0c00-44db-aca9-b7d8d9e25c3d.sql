-- Fix Project Exit's source_rfp_id link
UPDATE mandates 
SET source_rfp_id = 'cf91d494-d75a-420a-94d9-5b9a6d2baaf9',
    updated_at = now()
WHERE id = 'a45c1cca-b705-4e42-a448-4a75be5f5493';

-- Copy commercial data from Fixed Fee Fans' submissions to Project Exit work packages
UPDATE mandate_work_packages mwp
SET pricing_details = jsonb_build_object(
  'total_amount', (sub.pricing_data->>'fixed_price')::numeric,
  'cap_amount', (sub.pricing_data->>'cap_amount')::numeric,
  'indicative_amount', (sub.pricing_data->>'indicative_amount')::numeric,
  'currency', 'EUR',
  'hourly_rates', build_hourly_rates_from_submission(sub.pricing_data)
),
updated_at = now()
FROM external_work_package_submissions sub
WHERE sub.rfp_invitation_id = '588fb388-2066-40ab-a788-9d1b2de9a015'
  AND sub.work_package_id = mwp.work_package_id
  AND mwp.mandate_id = 'a45c1cca-b705-4e42-a448-4a75be5f5493';