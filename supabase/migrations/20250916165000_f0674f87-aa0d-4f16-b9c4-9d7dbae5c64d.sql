-- Convert existing non-prefixed hourly rates to prefixed format in external_work_package_submissions
-- This fixes the field naming inconsistency that broke the application

UPDATE external_work_package_submissions 
SET pricing_data = (
  CASE 
    WHEN pricing_data ? 'equity_partner' OR pricing_data ? 'partner' OR pricing_data ? 'counsel' OR 
         pricing_data ? 'senior_associate' OR pricing_data ? 'associate' OR pricing_data ? 'junior_associate' OR
         pricing_data ? 'associate_8' OR pricing_data ? 'associate_7' OR pricing_data ? 'associate_6' OR
         pricing_data ? 'associate_5' OR pricing_data ? 'associate_4' OR pricing_data ? 'associate_3' OR
         pricing_data ? 'associate_2' OR pricing_data ? 'associate_1'
    THEN (
      pricing_data 
      || CASE WHEN pricing_data ? 'equity_partner' THEN jsonb_build_object('rate_equity_partner', pricing_data->'equity_partner') ELSE '{}'::jsonb END
      || CASE WHEN pricing_data ? 'partner' THEN jsonb_build_object('rate_partner', pricing_data->'partner') ELSE '{}'::jsonb END  
      || CASE WHEN pricing_data ? 'counsel' THEN jsonb_build_object('rate_counsel', pricing_data->'counsel') ELSE '{}'::jsonb END
      || CASE WHEN pricing_data ? 'senior_associate' THEN jsonb_build_object('rate_senior_associate', pricing_data->'senior_associate') ELSE '{}'::jsonb END
      || CASE WHEN pricing_data ? 'associate' THEN jsonb_build_object('rate_associate', pricing_data->'associate') ELSE '{}'::jsonb END
      || CASE WHEN pricing_data ? 'junior_associate' THEN jsonb_build_object('rate_junior_associate', pricing_data->'junior_associate') ELSE '{}'::jsonb END
      || CASE WHEN pricing_data ? 'associate_8' THEN jsonb_build_object('rate_associate_8', pricing_data->'associate_8') ELSE '{}'::jsonb END
      || CASE WHEN pricing_data ? 'associate_7' THEN jsonb_build_object('rate_associate_7', pricing_data->'associate_7') ELSE '{}'::jsonb END
      || CASE WHEN pricing_data ? 'associate_6' THEN jsonb_build_object('rate_associate_6', pricing_data->'associate_6') ELSE '{}'::jsonb END
      || CASE WHEN pricing_data ? 'associate_5' THEN jsonb_build_object('rate_associate_5', pricing_data->'associate_5') ELSE '{}'::jsonb END
      || CASE WHEN pricing_data ? 'associate_4' THEN jsonb_build_object('rate_associate_4', pricing_data->'associate_4') ELSE '{}'::jsonb END
      || CASE WHEN pricing_data ? 'associate_3' THEN jsonb_build_object('rate_associate_3', pricing_data->'associate_3') ELSE '{}'::jsonb END
      || CASE WHEN pricing_data ? 'associate_2' THEN jsonb_build_object('rate_associate_2', pricing_data->'associate_2') ELSE '{}'::jsonb END
      || CASE WHEN pricing_data ? 'associate_1' THEN jsonb_build_object('rate_associate_1', pricing_data->'associate_1') ELSE '{}'::jsonb END
      - 'equity_partner' - 'partner' - 'counsel' - 'senior_associate' - 'associate' - 'junior_associate'
      - 'associate_8' - 'associate_7' - 'associate_6' - 'associate_5' - 'associate_4' - 'associate_3' - 'associate_2' - 'associate_1'
    )
    ELSE pricing_data
  END
),
updated_at = now()
WHERE pricing_data ? 'equity_partner' OR pricing_data ? 'partner' OR pricing_data ? 'counsel' OR 
      pricing_data ? 'senior_associate' OR pricing_data ? 'associate' OR pricing_data ? 'junior_associate' OR
      pricing_data ? 'associate_8' OR pricing_data ? 'associate_7' OR pricing_data ? 'associate_6' OR
      pricing_data ? 'associate_5' OR pricing_data ? 'associate_4' OR pricing_data ? 'associate_3' OR
      pricing_data ? 'associate_2' OR pricing_data ? 'associate_1';