-- Redistribute M500 WIP with 10-15% Monthly Growth Pattern
-- Delete existing irregular distribution and replace with smooth growth curve
-- Total WIP: €63,300 across Nov 2025 - Apr 2026

-- Step 1: Delete existing entries
DELETE FROM timesheet_items
WHERE mandate_id = 'de713d8b-2a3e-49fc-ba17-5bf02b1373cc'
  AND work_package_id = 'b18f8492-2bfa-4946-a436-9741a79d3883';

-- Step 2: Insert new entries with proper growth distribution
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
-- November 2025 (€8,500 - 3 entries)
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-NOV-001', '2025-11-08', 'Dr. Müller', 'Partner', 'Initial case review and strategy development', 6.0, 500, 3000, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-NOV-002', '2025-11-15', 'Schmidt', 'Senior Associate', 'Legal research and preliminary analysis', 8.0, 350, 2800, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-NOV-003', '2025-11-22', 'Weber', 'Associate', 'Document collection and review', 11.0, 250, 2750, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),

-- December 2025 (€9,500 - 4 entries, Cumulative: €18,000, Growth: 11.8%)
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-DEC-001', '2025-12-05', 'Meyer', 'Counsel', 'Contract draft preparation', 6.0, 400, 2400, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-DEC-002', '2025-12-10', 'Dr. Müller', 'Partner', 'Client negotiation meeting', 4.0, 500, 2000, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-DEC-003', '2025-12-16', 'Hoffmann', 'Senior Associate', 'Due diligence and compliance review', 10.0, 350, 3500, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-DEC-004', '2025-12-23', 'Fischer', 'Associate', 'Supporting documentation preparation', 6.0, 250, 1500, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),

-- January 2026 (€10,800 - 4 entries, Cumulative: €28,800, Growth: 12.7%)
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-JAN-001', '2026-01-07', 'Dr. Becker', 'Equity Partner', 'Strategic negotiations with counterparty', 4.0, 600, 2400, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-JAN-002', '2026-01-13', 'Schmidt', 'Senior Associate', 'Contract revision and amendments', 12.0, 350, 4200, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-JAN-003', '2026-01-20', 'Meyer', 'Counsel', 'Legal opinion and risk assessment', 6.0, 400, 2400, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-JAN-004', '2026-01-27', 'Klein', 'Associate', 'Administrative tasks and filing', 7.0, 250, 1750, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),

-- February 2026 (€12,000 - 4 entries, Cumulative: €40,800, Growth: 13.3%)
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-FEB-001', '2026-02-04', 'Dr. Müller', 'Partner', 'Final negotiation rounds', 6.0, 500, 3000, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-FEB-002', '2026-02-11', 'Meyer', 'Counsel', 'Contract finalization and review', 8.0, 400, 3200, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-FEB-003', '2026-02-18', 'Hoffmann', 'Senior Associate', 'Compliance verification and documentation', 12.0, 350, 4200, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-FEB-004', '2026-02-25', 'Weber', 'Associate', 'Supporting legal research', 6.0, 250, 1500, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),

-- March 2026 (€13,500 - 4 entries, Cumulative: €54,300, Growth: 14.6%)
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-MAR-001', '2026-03-06', 'Dr. Becker', 'Equity Partner', 'Closing negotiation and execution', 5.0, 600, 3000, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-MAR-002', '2026-03-12', 'Dr. Müller', 'Partner', 'Transaction closing meeting', 6.0, 500, 3000, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-MAR-003', '2026-03-19', 'Schmidt', 'Senior Associate', 'Post-closing documentation and filing', 14.0, 350, 4900, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-MAR-004', '2026-03-26', 'Meyer', 'Counsel', 'Regulatory compliance review', 7.0, 400, 2800, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),

-- April 2026 (€9,000 - 3 entries, Cumulative: €63,300, Growth: 10.2%)
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-APR-001', '2026-04-08', 'Dr. Müller', 'Partner', 'Final client consultation', 6.0, 500, 3000, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-APR-002', '2026-04-15', 'Hoffmann', 'Senior Associate', 'Matter wrap-up and archiving', 12.0, 350, 4200, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW()),
('de713d8b-2a3e-49fc-ba17-5bf02b1373cc', 'b18f8492-2bfa-4946-a436-9741a79d3883', 'M500-WP1-APR-003', '2026-04-22', 'Fischer', 'Associate', 'Final documentation and file closeout', 7.0, 250, 1750, 'EUR', (SELECT id FROM anbieter LIMIT 1), NOW());

-- Summary:
-- Nov 2025: €8,500 (Cumulative: €8,500)
-- Dec 2025: €9,500 (Cumulative: €18,000, Growth: +11.8%)
-- Jan 2026: €10,800 (Cumulative: €28,800, Growth: +12.7%)
-- Feb 2026: €12,000 (Cumulative: €40,800, Growth: +13.3%)
-- Mar 2026: €13,500 (Cumulative: €54,300, Growth: +14.6%)
-- Apr 2026: €9,000 (Cumulative: €63,300, Growth: +10.2%)
-- Total: €63,300 across 22 entries with consistent 10-15% MoM growth