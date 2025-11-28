-- Sync pricing data from mandate_work_packages to matter_templates.phases JSON for Project Exit
WITH pricing_data AS (
  SELECT 
    mwp.work_package_id,
    mwp.pricing_details,
    mwp.pricing_type
  FROM mandate_work_packages mwp
  WHERE mwp.mandate_id = 'a45c1cca-b705-4e42-a448-4a75be5f5493'
    AND mwp.pricing_details IS NOT NULL
)
UPDATE matter_templates mt
SET phases = jsonb_set(
  phases,
  '{workPackages}',
  (
    SELECT jsonb_agg(
      CASE 
        WHEN pd.work_package_id IS NOT NULL 
        THEN wp || jsonb_build_object(
          'pricing_details', pd.pricing_details, 
          'pricing_type', pd.pricing_type
        )
        ELSE wp
      END
    )
    FROM jsonb_array_elements(mt.phases->'workPackages') wp
    LEFT JOIN pricing_data pd ON pd.work_package_id = (wp->>'id')
  )
),
updated_at = now()
WHERE mt.mandate_id = 'a45c1cca-b705-4e42-a448-4a75be5f5493';