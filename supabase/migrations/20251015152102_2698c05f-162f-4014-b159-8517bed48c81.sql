-- Seed data for Big Law (id: 550e8400-e29b-41d4-a716-446655440003)
INSERT INTO law_firm_profiles (id, slogan, founded_year, employee_count, office_locations, languages, jurisdictions, industry_focus, website_url, social_media, certifications)
VALUES (
  '550e8400-e29b-41d4-a716-446655440003',
  'Innovation trifft Rechtssicherheit',
  1995,
  250,
  '[
    {"city": "Frankfurt", "country": "Deutschland", "address": "Mainzer Landstraße 123", "is_headquarters": true},
    {"city": "München", "country": "Deutschland", "address": "Leopoldstraße 45", "is_headquarters": false},
    {"city": "London", "country": "UK", "address": "Fleet Street 100", "is_headquarters": false}
  ]'::jsonb,
  ARRAY['Deutsch', 'Englisch', 'Französisch'],
  ARRAY['Deutschland', 'EU', 'UK', 'USA'],
  ARRAY['Technology', 'Finance', 'Healthcare', 'Energy'],
  'https://www.biglaw-example.com',
  '{"linkedin": "https://linkedin.com/company/biglaw", "twitter": "@biglaw"}'::jsonb,
  ARRAY['ISO 9001', 'Legal 500 Top Tier']
);

-- Fixed Fee Fans (id: 40cf9fe6-192d-494e-b360-64bdb3985b6f)
INSERT INTO law_firm_profiles (id, slogan, founded_year, employee_count, office_locations, languages, jurisdictions, industry_focus, website_url)
VALUES (
  '40cf9fe6-192d-494e-b360-64bdb3985b6f',
  'Transparente Preise, exzellente Beratung',
  2018,
  35,
  '[{"city": "Berlin", "country": "Deutschland", "address": "Unter den Linden 50", "is_headquarters": true}]'::jsonb,
  ARRAY['Deutsch', 'Englisch'],
  ARRAY['Deutschland', 'EU'],
  ARRAY['Startups', 'IT', 'E-Commerce'],
  'https://www.fixedfeefans-example.com'
);

-- Mid Law (id: 550e8400-e29b-41d4-a716-446655440004)
INSERT INTO law_firm_profiles (id, slogan, founded_year, employee_count, office_locations, languages, jurisdictions, industry_focus, website_url)
VALUES (
  '550e8400-e29b-41d4-a716-446655440004',
  'Regional verwurzelt, deutschlandweit aktiv',
  2005,
  80,
  '[
    {"city": "Hamburg", "country": "Deutschland", "address": "Jungfernstieg 20", "is_headquarters": true},
    {"city": "Bremen", "country": "Deutschland", "address": "Am Markt 5", "is_headquarters": false}
  ]'::jsonb,
  ARRAY['Deutsch', 'Englisch'],
  ARRAY['Deutschland'],
  ARRAY['Mittelstand', 'Shipping', 'Manufacturing'],
  'https://www.midlaw-example.com'
);

-- Practice Areas für Big Law
INSERT INTO law_firm_practice_areas (law_firm_id, name, description, key_services, display_order, is_featured)
VALUES 
  ('550e8400-e29b-41d4-a716-446655440003', 'Tech & IP', 'Technologie- und IP-Recht für innovative Unternehmen', ARRAY['Patentrecht', 'Lizenzierung', 'Open Source', 'Datenschutz'], 1, true),
  ('550e8400-e29b-41d4-a716-446655440003', 'M&A', 'Mergers & Acquisitions im Tech-Sektor', ARRAY['Due Diligence', 'Transaction Structuring', 'Post-Merger Integration'], 2, true),
  ('550e8400-e29b-41d4-a716-446655440003', 'Startups & VC', 'Gründungsberatung und Venture Capital', ARRAY['Seed Funding', 'Series A-C', 'Exit Strategies'], 3, false);

-- Practice Areas für Fixed Fee Fans
INSERT INTO law_firm_practice_areas (law_firm_id, name, description, key_services, display_order, is_featured)
VALUES 
  ('40cf9fe6-192d-494e-b360-64bdb3985b6f', 'IT-Recht', 'Spezialisiert auf Software und Cloud', ARRAY['SaaS-Verträge', 'AGB-Prüfung', 'Hosting Agreements'], 1, true),
  ('40cf9fe6-192d-494e-b360-64bdb3985b6f', 'E-Commerce', 'Online-Handel und Plattformen', ARRAY['Marktplatz-Regeln', 'Widerrufsrecht', 'Impressumspflicht'], 2, true);

-- Practice Areas für Mid Law
INSERT INTO law_firm_practice_areas (law_firm_id, name, description, key_services, display_order, is_featured)
VALUES 
  ('550e8400-e29b-41d4-a716-446655440004', 'Unternehmensrecht', 'Beratung für mittelständische Unternehmen', ARRAY['Gesellschaftsrecht', 'Compliance', 'Vertragsgestaltung'], 1, true),
  ('550e8400-e29b-41d4-a716-446655440004', 'M&A', 'Transaktionsberatung im Mittelstand', ARRAY['Unternehmenskauf', 'Nachfolgeplanung', 'Carve-Outs'], 2, true),
  ('550e8400-e29b-41d4-a716-446655440004', 'Banking & Finance', 'Finanzierungsberatung', ARRAY['Kreditsicherheiten', 'Refinanzierung', 'NPL'], 3, false);

-- Lawyers für Big Law
INSERT INTO law_firm_lawyers (law_firm_id, first_name, last_name, title, email, photo_url, bio, practice_areas, seniority_level, years_experience, bar_admissions, languages, hourly_rate, is_featured, display_order)
VALUES 
  ('550e8400-e29b-41d4-a716-446655440003', 'Dr. Maximilian', 'Schmidt', 'Partner', 'max.schmidt@biglaw.com', 'https://api.dicebear.com/7.x/avataaars/svg?seed=max', 'Spezialist für Tech M&A mit über 15 Jahren Erfahrung', ARRAY['Tech & IP', 'M&A'], 'Partner', 15, ARRAY['Deutschland', 'New York'], ARRAY['Deutsch', 'Englisch'], 450.00, true, 1),
  ('550e8400-e29b-41d4-a716-446655440003', 'Laura', 'Müller', 'Senior Associate', 'laura.mueller@biglaw.com', 'https://api.dicebear.com/7.x/avataaars/svg?seed=laura', 'Fokus auf Venture Capital und Startup-Finanzierungen', ARRAY['Startups & VC'], 'Associate 5', 8, ARRAY['Deutschland'], ARRAY['Deutsch', 'Englisch'], 320.00, true, 2),
  ('550e8400-e29b-41d4-a716-446655440003', 'Thomas', 'Becker', 'Associate', 'thomas.becker@biglaw.com', 'https://api.dicebear.com/7.x/avataaars/svg?seed=thomas', 'IP-Recht und Patent-Portfolio-Management', ARRAY['Tech & IP'], 'Associate 2', 4, ARRAY['Deutschland'], ARRAY['Deutsch', 'Englisch'], 250.00, false, 3);

-- Lawyers für Fixed Fee Fans
INSERT INTO law_firm_lawyers (law_firm_id, first_name, last_name, title, email, photo_url, bio, practice_areas, seniority_level, years_experience, bar_admissions, languages, hourly_rate, is_featured, display_order)
VALUES 
  ('40cf9fe6-192d-494e-b360-64bdb3985b6f', 'Anna', 'Weber', 'Partner', 'anna.weber@fixedfeefans.com', 'https://api.dicebear.com/7.x/avataaars/svg?seed=anna', 'Gründerin mit Spezialisierung auf IT-Vertragsrecht', ARRAY['IT-Recht'], 'Partner', 12, ARRAY['Deutschland'], ARRAY['Deutsch', 'Englisch'], 280.00, true, 1),
  ('40cf9fe6-192d-494e-b360-64bdb3985b6f', 'Michael', 'Klein', 'Senior Associate', 'michael.klein@fixedfeefans.com', 'https://api.dicebear.com/7.x/avataaars/svg?seed=michael', 'E-Commerce und Online-Marketing-Recht', ARRAY['E-Commerce'], 'Associate 4', 6, ARRAY['Deutschland'], ARRAY['Deutsch'], 220.00, true, 2);

-- Lawyers für Mid Law
INSERT INTO law_firm_lawyers (law_firm_id, first_name, last_name, title, email, photo_url, bio, practice_areas, seniority_level, years_experience, bar_admissions, languages, hourly_rate, is_featured, display_order)
VALUES 
  ('550e8400-e29b-41d4-a716-446655440004', 'Dr. Klaus', 'Hoffmann', 'Partner', 'klaus.hoffmann@midlaw.com', 'https://api.dicebear.com/7.x/avataaars/svg?seed=klaus', 'Transaktionsberater mit Fokus auf Familienunternehmen', ARRAY['M&A', 'Unternehmensrecht'], 'Partner', 20, ARRAY['Deutschland'], ARRAY['Deutsch', 'Englisch'], 380.00, true, 1),
  ('550e8400-e29b-41d4-a716-446655440004', 'Sabine', 'Fischer', 'Partner', 'sabine.fischer@midlaw.com', 'https://api.dicebear.com/7.x/avataaars/svg?seed=sabine', 'Banking & Finance-Spezialistin', ARRAY['Banking & Finance'], 'Partner', 18, ARRAY['Deutschland'], ARRAY['Deutsch'], 360.00, true, 2),
  ('550e8400-e29b-41d4-a716-446655440004', 'Jan', 'Meyer', 'Associate', 'jan.meyer@midlaw.com', 'https://api.dicebear.com/7.x/avataaars/svg?seed=jan', 'Gesellschaftsrecht und Compliance', ARRAY['Unternehmensrecht'], 'Associate 2', 3, ARRAY['Deutschland'], ARRAY['Deutsch'], 200.00, false, 3);

-- Case Studies für Big Law
INSERT INTO law_firm_case_studies (law_firm_id, title, client_name, industry, practice_area, description, challenge, solution, outcome, year, deal_value, is_featured)
VALUES 
  ('550e8400-e29b-41d4-a716-446655440003', 'Tech-Unicorn Exit', 'Vertraulich', 'Technology', 'M&A', 'Begleitung eines erfolgreichen Exits eines Berliner Tech-Startups', 'Komplexe Multi-Jurisdictions-Transaktion mit regulatorischen Hürden', 'Koordination internationaler Teams und enge Abstimmung mit Regulierungsbehörden', 'Erfolgreicher Exit mit 8-stelligem Volumen', 2023, 150000000, true),
  ('550e8400-e29b-41d4-a716-446655440003', 'Series-B Finanzierungsrunde', 'HealthTech GmbH', 'Healthcare', 'Startups & VC', 'Beratung bei 50M€ Series-B Runde', 'Verhandlung mit internationalen VCs unter Zeitdruck', 'Strukturierte Verhandlungsführung und Term Sheet Optimization', 'Erfolgreiche Finanzierung mit attraktiven Konditionen', 2024, 50000000, true);

-- Case Studies für Fixed Fee Fans
INSERT INTO law_firm_case_studies (law_firm_id, title, industry, practice_area, description, challenge, solution, outcome, year, is_featured)
VALUES 
  ('40cf9fe6-192d-494e-b360-64bdb3985b6f', 'SaaS-Platform Launch', 'IT', 'IT-Recht', 'Rechtliche Begleitung eines SaaS-Plattform-Launches', 'DSGVO-konforme Vertragsgestaltung bei knappem Budget', 'Entwicklung standardisierter, rechtskonformer AGB und DPA', 'Erfolgreicher Launch ohne rechtliche Nachbesserungen', 2023, true),
  ('40cf9fe6-192d-494e-b360-64bdb3985b6f', 'E-Commerce Expansion', 'E-Commerce', 'E-Commerce', 'Rechtliche Begleitung bei EU-weiter Expansion', 'Compliance mit unterschiedlichen nationalen Regelungen', 'Modularer Rechtsrahmen für alle EU-Märkte', 'Reibungsloser Markteintritt in 8 EU-Ländern', 2024, false);

-- Case Studies für Mid Law
INSERT INTO law_firm_case_studies (law_firm_id, title, client_name, industry, practice_area, description, challenge, solution, outcome, year, deal_value, is_featured)
VALUES 
  ('550e8400-e29b-41d4-a716-446655440004', 'Mittelstands-M&A', 'Familienunternehmen Nord GmbH', 'Manufacturing', 'M&A', 'Nachfolgeregelung durch Management Buy-Out', 'Komplexe Familienkonstellation und Finanzierungsstruktur', 'Moderierte Verhandlungen und kreative Finanzierungslösung', 'Erfolgreiche Übergabe an Management-Team', 2023, 25000000, true);

-- Awards für Big Law
INSERT INTO law_firm_awards (law_firm_id, award_name, awarding_body, category, year, rank)
VALUES 
  ('550e8400-e29b-41d4-a716-446655440003', 'Best Tech Law Firm Germany', 'Legal 500', 'Technology Law', 2024, 'Tier 1'),
  ('550e8400-e29b-41d4-a716-446655440003', 'Top M&A Advisory', 'Chambers Europe', 'M&A', 2023, 'Band 2'),
  ('550e8400-e29b-41d4-a716-446655440003', 'Innovation Award', 'JUVE Awards', 'Innovation', 2022, 'Winner');

-- Awards für Fixed Fee Fans
INSERT INTO law_firm_awards (law_firm_id, award_name, awarding_body, category, year, rank)
VALUES 
  ('40cf9fe6-192d-494e-b360-64bdb3985b6f', 'Best Startup Law Firm', 'Berlin Startup Awards', 'Legal Services', 2023, 'Winner'),
  ('40cf9fe6-192d-494e-b360-64bdb3985b6f', 'Innovative Pricing Model', 'Legal Innovation Summit', 'Business Model', 2024, 'Finalist');

-- Awards für Mid Law
INSERT INTO law_firm_awards (law_firm_id, award_name, awarding_body, category, year, rank)
VALUES 
  ('550e8400-e29b-41d4-a716-446655440004', 'Regional Law Firm of the Year', 'JUVE Handbuch', 'Regional', 2024, 'Empfohlen'),
  ('550e8400-e29b-41d4-a716-446655440004', 'Best M&A Boutique North', 'Handelsblatt', 'M&A', 2023, 'Top 10');

-- Thought Leadership für Big Law
INSERT INTO law_firm_thought_leadership (law_firm_id, type, title, description, published_date, url, tags)
VALUES 
  ('550e8400-e29b-41d4-a716-446655440003', 'whitepaper', 'AI Regulation Kompakt 2024', 'Überblick über die neue EU AI Act Regulierung', '2024-03-15', 'https://example.com/ai-act-2024.pdf', ARRAY['AI', 'Regulation', 'EU']),
  ('550e8400-e29b-41d4-a716-446655440003', 'webinar', 'M&A Trends im Tech-Sektor', 'Webinar-Aufzeichnung zu aktuellen M&A-Entwicklungen', '2024-01-20', 'https://example.com/webinar-ma-trends', ARRAY['M&A', 'Tech', 'Webinar']);

-- Thought Leadership für Fixed Fee Fans
INSERT INTO law_firm_thought_leadership (law_firm_id, type, title, description, published_date, url, tags)
VALUES 
  ('40cf9fe6-192d-494e-b360-64bdb3985b6f', 'article', 'Transparente Preise in der Rechtsberatung', 'Warum Fixed Fees die Zukunft sind', '2024-02-10', 'https://example.com/fixed-fees-artikel', ARRAY['Pricing', 'Transparenz']),
  ('40cf9fe6-192d-494e-b360-64bdb3985b6f', 'podcast', 'Legal Tech Talks', 'Podcast-Serie zu Legal Tech Innovationen', '2024-04-01', 'https://example.com/podcast', ARRAY['Legal Tech', 'Podcast']);

-- Media für alle 3 Kanzleien
INSERT INTO law_firm_media (law_firm_id, type, title, file_url, thumbnail_url, category, display_order)
VALUES 
  ('550e8400-e29b-41d4-a716-446655440003', 'image', 'Big Law Hauptsitz Frankfurt', 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab', 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400', 'Office', 1),
  ('550e8400-e29b-41d4-a716-446655440003', 'image', 'Team Event 2024', 'https://images.unsplash.com/photo-1522071820081-009f0129c71c', 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400', 'Team', 2),
  ('40cf9fe6-192d-494e-b360-64bdb3985b6f', 'image', 'Fixed Fee Fans Office Berlin', 'https://images.unsplash.com/photo-1497366216548-37526070297c', 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=400', 'Office', 1),
  ('550e8400-e29b-41d4-a716-446655440004', 'image', 'Mid Law Konferenzraum', 'https://images.unsplash.com/photo-1497366811353-6870744d04b2', 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=400', 'Office', 1);

-- Analytics Seed Data (letzte 30 Tage) für Big Law
INSERT INTO law_firm_analytics (law_firm_id, date, profile_views, search_appearances, rfp_invitations_received, rfp_responses_submitted, leads_generated, contact_requests)
SELECT 
  '550e8400-e29b-41d4-a716-446655440003',
  date_series,
  FLOOR(RANDOM() * 50 + 20)::INTEGER,
  FLOOR(RANDOM() * 100 + 50)::INTEGER,
  FLOOR(RANDOM() * 5)::INTEGER,
  FLOOR(RANDOM() * 3)::INTEGER,
  FLOOR(RANDOM() * 8 + 2)::INTEGER,
  FLOOR(RANDOM() * 4)::INTEGER
FROM generate_series(
  CURRENT_DATE - INTERVAL '30 days',
  CURRENT_DATE,
  INTERVAL '1 day'
) AS date_series;

-- Analytics für Fixed Fee Fans
INSERT INTO law_firm_analytics (law_firm_id, date, profile_views, search_appearances, rfp_invitations_received, rfp_responses_submitted, leads_generated, contact_requests)
SELECT 
  '40cf9fe6-192d-494e-b360-64bdb3985b6f',
  date_series,
  FLOOR(RANDOM() * 30 + 10)::INTEGER,
  FLOOR(RANDOM() * 60 + 30)::INTEGER,
  FLOOR(RANDOM() * 3)::INTEGER,
  FLOOR(RANDOM() * 2)::INTEGER,
  FLOOR(RANDOM() * 5 + 1)::INTEGER,
  FLOOR(RANDOM() * 3)::INTEGER
FROM generate_series(
  CURRENT_DATE - INTERVAL '30 days',
  CURRENT_DATE,
  INTERVAL '1 day'
) AS date_series;

-- Analytics für Mid Law
INSERT INTO law_firm_analytics (law_firm_id, date, profile_views, search_appearances, rfp_invitations_received, rfp_responses_submitted, leads_generated, contact_requests)
SELECT 
  '550e8400-e29b-41d4-a716-446655440004',
  date_series,
  FLOOR(RANDOM() * 40 + 15)::INTEGER,
  FLOOR(RANDOM() * 80 + 40)::INTEGER,
  FLOOR(RANDOM() * 4)::INTEGER,
  FLOOR(RANDOM() * 3)::INTEGER,
  FLOOR(RANDOM() * 6 + 1)::INTEGER,
  FLOOR(RANDOM() * 3)::INTEGER
FROM generate_series(
  CURRENT_DATE - INTERVAL '30 days',
  CURRENT_DATE,
  INTERVAL '1 day'
) AS date_series;