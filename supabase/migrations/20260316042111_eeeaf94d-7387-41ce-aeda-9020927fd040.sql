
-- Step 1: Create the new "Buy-side Customer" organization
INSERT INTO public.organizations (id, name)
VALUES ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Buy-side Customer')
ON CONFLICT DO NOTHING;

-- Step 2: Duplicate all 11 company templates from Default Organization to Buy-side Customer
INSERT INTO public.company_templates (
  id, created_at, created_by, description, matter_type, name, 
  organization_id, phases, sort_order, source_system_template_id,
  status, status_template, updated_at, is_favorite
)
SELECT 
  gen_random_uuid(),
  now(),
  created_by,
  description,
  matter_type,
  name,
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890',  -- Buy-side Customer org
  phases,
  sort_order,
  source_system_template_id,
  status,
  status_template,
  now(),
  is_favorite
FROM public.company_templates
WHERE organization_id = 'fb47897b-92b3-4d55-9260-cc0ef65cfcb4'  -- Default Organization
AND NOT EXISTS (
  SELECT 1 FROM public.company_templates ct2 
  WHERE ct2.organization_id = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'
  AND ct2.name = company_templates.name
  AND ct2.matter_type = company_templates.matter_type
);
