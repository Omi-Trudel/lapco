INSERT INTO matter_types (matter_type, matter_name, matter_description)
VALUES 
  ('capital_markets', 'Capital Markets', 'Capital markets, securities and financial regulation matters'),
  ('esg', 'ESG', 'Environmental, Social and Governance matters'),
  ('platform_gig_economy', 'Platform & Gig Economy Law', 'Platform economy, gig worker and digital marketplace legal matters'),
  ('regulatory', 'Regulatory', 'Regulatory compliance and government affairs matters')
ON CONFLICT (matter_type) DO NOTHING;