-- Drop old unique constraint that doesn't include organization_id
ALTER TABLE anbieter_rate_cards
  DROP CONSTRAINT anbieter_rate_cards_anbieter_id_matter_type_jurisdiction_se_key;

-- Add new unique constraint that includes organization_id for multi-tenancy
ALTER TABLE anbieter_rate_cards
  ADD CONSTRAINT anbieter_rate_cards_org_anbieter_matter_jurisdiction_seniority_key
  UNIQUE (organization_id, anbieter_id, matter_type, jurisdiction, seniority_level);

-- Now copy all rate cards from Default Organization to DH organization
INSERT INTO anbieter_rate_cards (anbieter_id, matter_type, jurisdiction, seniority_level, hourly_rate, created_by, organization_id)
SELECT anbieter_id, matter_type, jurisdiction, seniority_level, hourly_rate, created_by, 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'::uuid
FROM anbieter_rate_cards
WHERE organization_id = 'fb47897b-92b3-4d55-9260-cc0ef65cfcb4';