-- Add €63,000 WIP to Matter M500 (Work Package: Neues Arbeitspaket 1)
-- Distributed across November-December 2025

INSERT INTO timesheet_items (
  mandate_id,
  work_package_id,
  timesheet_code,
  entry_date,
  lawyer_name,
  seniority_level,
  narrative,
  hours_worked,
  hourly_rate,
  billing_amount,
  currency,
  anbieter_id,
  imported_at
) VALUES
-- November 2025 entries (€27,900)
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-001', '2025-11-05', 'Dr. Müller', 'Partner', 'Initial case review and strategy meeting', 8.0, 500, 4000, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-002', '2025-11-10', 'Schmidt', 'Senior Associate', 'Legal research on contract law', 16.0, 350, 5600, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-003', '2025-11-12', 'Weber', 'Associate', 'Draft initial contract terms', 20.0, 250, 5000, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-004', '2025-11-18', 'Dr. Müller', 'Partner', 'Client negotiation meeting', 6.0, 500, 3000, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-005', '2025-11-22', 'Meyer', 'Counsel', 'Review and revise contract draft', 12.0, 400, 4800, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-006', '2025-11-28', 'Fischer', 'Associate', 'Due diligence research', 22.0, 250, 5500, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),

-- December 2025 entries (€35,400)
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-007', '2025-12-03', 'Dr. Becker', 'Equity Partner', 'Strategic negotiation with counterparty', 10.0, 600, 6000, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-008', '2025-12-08', 'Hoffmann', 'Senior Associate', 'Finalize contract provisions', 18.0, 350, 6300, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-009', '2025-12-12', 'Klein', 'Associate', 'Document preparation and filing', 24.0, 250, 6000, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-010', '2025-12-15', 'Meyer', 'Counsel', 'Final contract review and approval', 14.0, 400, 5600, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-011', '2025-12-18', 'Dr. Müller', 'Partner', 'Closing meeting with client', 4.0, 500, 2000, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-012', '2025-12-22', 'Wagner', 'Associate', 'Post-closing documentation', 14.0, 250, 3500, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW());

-- Total: €63,300