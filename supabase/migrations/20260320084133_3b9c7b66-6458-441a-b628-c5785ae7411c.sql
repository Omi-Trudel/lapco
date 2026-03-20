INSERT INTO matter_types (matter_type, matter_name, matter_description)
VALUES 
  ('audit', 'Audit', 'Internal and external audit matters'),
  ('antitrust', 'Kartellrecht', 'Antitrust and competition law matters')
ON CONFLICT DO NOTHING;