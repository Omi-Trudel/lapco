-- Add M&A work packages and activities for the mandate
-- First, let's ensure we have the mandate (using the ID from the current route)
INSERT INTO mandates (id, title, description, owner_id, status) 
VALUES (
  '1d1f1dcd-b0f4-4b62-9c94-eaf378a849c4'::uuid,
  'M&A Transaction Project',
  'Complete M&A transaction process from strategic planning to post-closing integration',
  auth.uid(),
  'active'
) ON CONFLICT (id) DO UPDATE SET 
  title = EXCLUDED.title,
  description = EXCLUDED.description;

-- Create the phases for the M&A process
INSERT INTO phases (id, mandate_id, name, position) VALUES
  ('11111111-1111-1111-1111-111111111111'::uuid, '1d1f1dcd-b0f4-4b62-9c94-eaf378a849c4'::uuid, 'strategische_zielsetzung', 1),
  ('22222222-2222-2222-2222-222222222222'::uuid, '1d1f1dcd-b0f4-4b62-9c94-eaf378a849c4'::uuid, 'deal_screening', 2),
  ('33333333-3333-3333-3333-333333333333'::uuid, '1d1f1dcd-b0f4-4b62-9c94-eaf378a849c4'::uuid, 'due_diligence', 3),
  ('44444444-4444-4444-4444-444444444444'::uuid, '1d1f1dcd-b0f4-4b62-9c94-eaf378a849c4'::uuid, 'verhandlung', 4),
  ('55555555-5555-5555-5555-555555555555'::uuid, '1d1f1dcd-b0f4-4b62-9c94-eaf378a849c4'::uuid, 'signing', 5),
  ('66666666-6666-6666-6666-666666666666'::uuid, '1d1f1dcd-b0f4-4b62-9c94-eaf378a849c4'::uuid, 'closing', 6),
  ('77777777-7777-7777-7777-777777777777'::uuid, '1d1f1dcd-b0f4-4b62-9c94-eaf378a849c4'::uuid, 'post_closing', 7)
ON CONFLICT (id) DO NOTHING;

-- Work packages for Strategische Zielsetzung phase
INSERT INTO work_packages (id, phase_id, title, description, status, owner_id) VALUES
  ('wp-001'::uuid, '11111111-1111-1111-1111-111111111111'::uuid, 'Strategische Zielklärung', 'Definition der Transaktionsziele und strategischen Ausrichtung', 'open', auth.uid()),
  ('wp-002'::uuid, '22222222-2222-2222-2222-222222222222'::uuid, 'Deal-Screening / Marktansprache', 'Identifikation und Ansprache von Zielunternehmen', 'open', auth.uid()),
  ('wp-003'::uuid, '22222222-2222-2222-2222-222222222222'::uuid, 'Initiale Bewertung / Financial Pre-Check', 'Erste finanzielle Bewertung der Zielunternehmen', 'open', auth.uid()),
  ('wp-004'::uuid, '22222222-2222-2222-2222-222222222222'::uuid, 'Team & Governance', 'Aufbau des internen Teams und Governance-Struktur', 'open', auth.uid()),
  ('wp-005'::uuid, '22222222-2222-2222-2222-222222222222'::uuid, 'Term Sheet / Indication of Interest', 'Entwicklung von IOI und LOI-Vorlagen', 'open', auth.uid())
ON CONFLICT (id) DO NOTHING;

-- Work packages for Due Diligence phase
INSERT INTO work_packages (id, phase_id, title, description, status, owner_id) VALUES
  ('wp-006'::uuid, '33333333-3333-3333-3333-333333333333'::uuid, 'Due Diligence Governance', 'Aufbau und Management der DD-Struktur', 'open', auth.uid()),
  ('wp-007'::uuid, '33333333-3333-3333-3333-333333333333'::uuid, 'Legal Due Diligence', 'Rechtliche Prüfung des Zielunternehmens', 'open', auth.uid()),
  ('wp-008'::uuid, '33333333-3333-3333-3333-333333333333'::uuid, 'Financial Due Diligence', 'Finanzielle Analyse und Bewertung', 'open', auth.uid()),
  ('wp-009'::uuid, '33333333-3333-3333-3333-333333333333'::uuid, 'Tax Due Diligence', 'Steuerliche Prüfung und Risikobewertung', 'open', auth.uid()),
  ('wp-010'::uuid, '33333333-3333-3333-3333-333333333333'::uuid, 'Operational / Commercial DD', 'Operative und kommerzielle Prüfung', 'open', auth.uid()),
  ('wp-011'::uuid, '33333333-3333-3333-3333-333333333333'::uuid, 'HR / Employment DD', 'Personalrechtliche Due Diligence', 'open', auth.uid()),
  ('wp-012'::uuid, '33333333-3333-3333-3333-333333333333'::uuid, 'Integration & Value Case Validierung', 'Validierung des Business Cases und Integrationsplanung', 'open', auth.uid()),
  ('wp-013'::uuid, '33333333-3333-3333-3333-333333333333'::uuid, 'DD-Reporting', 'Erstellung der DD-Berichte und Zusammenfassungen', 'open', auth.uid())
ON CONFLICT (id) DO NOTHING;

-- Work packages for Verhandlung phase
INSERT INTO work_packages (id, phase_id, title, description, status, owner_id) VALUES
  ('wp-014'::uuid, '44444444-4444-4444-4444-444444444444'::uuid, 'Deal-Struktur & Pricing', 'Verhandlung der Kaufpreismechanik und Zahlungsmodalitäten', 'open', auth.uid()),
  ('wp-015'::uuid, '44444444-4444-4444-4444-444444444444'::uuid, 'Vertragsentwurf', 'Erstellung des Share/Asset Purchase Agreements', 'open', auth.uid()),
  ('wp-016'::uuid, '44444444-4444-4444-4444-444444444444'::uuid, 'Risikominderung / Absicherungen', 'Verhandlung von Versicherungen und Garantien', 'open', auth.uid()),
  ('wp-017'::uuid, '44444444-4444-4444-4444-444444444444'::uuid, 'Regulatorische & Genehmigungsfragen', 'Bearbeitung behördlicher Genehmigungen', 'open', auth.uid()),
  ('wp-018'::uuid, '44444444-4444-4444-4444-444444444444'::uuid, 'Verhandlungsmanagement', 'Strategische Verhandlungsführung', 'open', auth.uid()),
  ('wp-019'::uuid, '44444444-4444-4444-4444-444444444444'::uuid, 'Abschluss Term-Sheet / Signing-Vorbereitung', 'Vorbereitung der Vertragsunterzeichnung', 'open', auth.uid())
ON CONFLICT (id) DO NOTHING;

-- Work packages for Signing phase
INSERT INTO work_packages (id, phase_id, title, description, status, owner_id) VALUES
  ('wp-020'::uuid, '55555555-5555-5555-5555-555555555555'::uuid, 'Dokumentenprüfung & Signatur', 'Finale Vertragsabstimmung und Unterzeichnung', 'open', auth.uid()),
  ('wp-021'::uuid, '55555555-5555-5555-5555-555555555555'::uuid, 'Kommunikation & Announcement', 'Markt- und Stakeholder-Kommunikation', 'open', auth.uid()),
  ('wp-022'::uuid, '55555555-5555-5555-5555-555555555555'::uuid, 'Closing-Vorbereitung', 'Vorbereitung des Vollzugs', 'open', auth.uid())
ON CONFLICT (id) DO NOTHING;

-- Work packages for Closing phase
INSERT INTO work_packages (id, phase_id, title, description, status, owner_id) VALUES
  ('wp-023'::uuid, '66666666-6666-6666-6666-666666666666'::uuid, 'Erfüllung Conditions', 'Abarbeitung aller Vollzugsbedingungen', 'open', auth.uid()),
  ('wp-024'::uuid, '66666666-6666-6666-6666-666666666666'::uuid, 'Zahlungsabwicklung', 'Kaufpreiszahlung und Escrow-Einrichtung', 'open', auth.uid()),
  ('wp-025'::uuid, '66666666-6666-6666-6666-666666666666'::uuid, 'Ownership Transfer', 'Eigentumsübertragung und Vertragsänderungen', 'open', auth.uid()),
  ('wp-026'::uuid, '66666666-6666-6666-6666-666666666666'::uuid, 'Regulatorische Meldungen', 'Behördliche Meldungen und Registrierungen', 'open', auth.uid()),
  ('wp-027'::uuid, '66666666-6666-6666-6666-666666666666'::uuid, 'Closing-Protokoll & Lessons Learned', 'Dokumentation und erste Lessons Learned', 'open', auth.uid())
ON CONFLICT (id) DO NOTHING;

-- Work packages for Post-Closing phase
INSERT INTO work_packages (id, phase_id, title, description, status, owner_id) VALUES
  ('wp-028'::uuid, '77777777-7777-7777-7777-777777777777'::uuid, 'Integration (Post Merger Integration, PMI)', 'Operative Integration der Unternehmen', 'open', auth.uid()),
  ('wp-029'::uuid, '77777777-7777-7777-7777-777777777777'::uuid, 'Retention & HR-Maßnahmen', 'Mitarbeiterbindung und Change Management', 'open', auth.uid()),
  ('wp-030'::uuid, '77777777-7777-7777-7777-777777777777'::uuid, 'Rechtliche Nachbearbeitung', 'Abwicklung von Garantiefällen und rechtlichen Themen', 'open', auth.uid()),
  ('wp-031'::uuid, '77777777-7777-7777-7777-777777777777'::uuid, 'Finanz-Abschluss & Reporting', 'Finanzielle Nachbearbeitung und Reporting', 'open', auth.uid()),
  ('wp-032'::uuid, '77777777-7777-7777-7777-777777777777'::uuid, 'Review & Value Realisation', 'Bewertung der Wertrealisierung', 'open', auth.uid())
ON CONFLICT (id) DO NOTHING;

-- Activities for each work package
-- WP-001: Strategische Zielklärung
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-001-01'::uuid, 'wp-001'::uuid, 'Transaktionsziel definieren (Strategie, Synergien, KPIs)', 'open'),
  ('act-001-02'::uuid, 'wp-001'::uuid, 'Bewertungs- und Preisrahmen festlegen', 'open'),
  ('act-001-03'::uuid, 'wp-001'::uuid, 'Entscheider/Steering Committee bestimmen', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-002: Deal-Screening / Marktansprache
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-002-01'::uuid, 'wp-002'::uuid, 'Zielunternehmensliste erstellen', 'open'),
  ('act-002-02'::uuid, 'wp-002'::uuid, 'Geheimhaltungsvereinbarung (NDA) vorbereiten', 'open'),
  ('act-002-03'::uuid, 'wp-002'::uuid, 'Ansprache / Teaser versenden', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-003: Initiale Bewertung / Financial Pre-Check
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-003-01'::uuid, 'wp-003'::uuid, 'Quick-valuation / Multiples-Check', 'open'),
  ('act-003-02'::uuid, 'wp-003'::uuid, 'Erste Risiko-Checkliste (Legal, Tax, Regulatorisch)', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-004: Team & Governance
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-004-01'::uuid, 'wp-004'::uuid, 'Interne Rollen definieren (Projektleiter, Fachanwälte, Finance, HR, IT)', 'open'),
  ('act-004-02'::uuid, 'wp-004'::uuid, 'Externe Berater (M&A-Boutique, Steuer, IP, Arbeitsrecht) beauftragen', 'open'),
  ('act-004-03'::uuid, 'wp-004'::uuid, 'Kommunikationsplan (intern/extern) erstellen', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-005: Term Sheet / Indication of Interest
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-005-01'::uuid, 'wp-005'::uuid, 'Indication of Interest (IOI) oder LOI-Vorlage entwickeln', 'open'),
  ('act-005-02'::uuid, 'wp-005'::uuid, 'Genehmigungsprozesse (Board, Investoren) einplanen', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-006: Due Diligence Governance
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-006-01'::uuid, 'wp-006'::uuid, 'DD-Scope & Prioritäten definieren (Legal, Finance, Tax, Commercial, IT, HR, IP, Umwelt)', 'open'),
  ('act-006-02'::uuid, 'wp-006'::uuid, 'Datenraum (VDR) aufsetzen; Zugangskontrolle', 'open'),
  ('act-006-03'::uuid, 'wp-006'::uuid, 'Fristen und Deliverables festlegen', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-007: Legal Due Diligence
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-007-01'::uuid, 'wp-007'::uuid, 'Gesellschafts- und Vertragsprüfung (Kunden, Lieferanten, Leasing)', 'open'),
  ('act-007-02'::uuid, 'wp-007'::uuid, 'Genehmigungen, Rechtsstreitigkeiten, Haftungsrisiken', 'open'),
  ('act-007-03'::uuid, 'wp-007'::uuid, 'Compliance/Antitrust/Regulatorik prüfen', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-008: Financial Due Diligence
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-008-01'::uuid, 'wp-008'::uuid, 'Historische Finanzsheets analysieren', 'open'),
  ('act-008-02'::uuid, 'wp-008'::uuid, 'Working Capital & EBITDA-Adjustments modellieren', 'open'),
  ('act-008-03'::uuid, 'wp-008'::uuid, 'Cashflow-Risiken und Off-Balance prüfen', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-009: Tax Due Diligence
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-009-01'::uuid, 'wp-009'::uuid, 'Steuerliche Risiken, Verlustvorträge, Behandlung von Reorgs prüfen', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-010: Operational / Commercial DD
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-010-01'::uuid, 'wp-010'::uuid, 'Kundenkonzentration, Marktstellung, Vertriebsstruktur', 'open'),
  ('act-010-02'::uuid, 'wp-010'::uuid, 'Lieferkette, Produktionskapazitäten, IT-Stabilität', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-011: HR / Employment DD
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-011-01'::uuid, 'wp-011'::uuid, 'Arbeitsverträge, Pensionsverpflichtungen, Betriebsrat', 'open'),
  ('act-011-02'::uuid, 'wp-011'::uuid, 'Schlüsselpersonen-Retention planen', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-012: Integration & Value Case Validierung
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-012-01'::uuid, 'wp-012'::uuid, 'Synergieplanung (quantifiziert)', 'open'),
  ('act-012-02'::uuid, 'wp-012'::uuid, 'Integrations-Risiken priorisieren', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-013: DD-Reporting
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-013-01'::uuid, 'wp-013'::uuid, 'DD-Berichte / Executive Summary erstellen', 'open'),
  ('act-013-02'::uuid, 'wp-013'::uuid, 'Red-flag Liste mit notwendigen Rechte-/Gewährleistungs-Klauseln', 'open')
ON CONFLICT (id) DO NOTHING;

-- Continue with remaining work packages...
-- WP-014: Deal-Struktur & Pricing
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-014-01'::uuid, 'wp-014'::uuid, 'Kaufpreismechanik (Fixed, Earn-out, Escrow) aushandeln', 'open'),
  ('act-014-02'::uuid, 'wp-014'::uuid, 'Zahlungsmodalitäten und Financing-Konditionen', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-015: Vertragsentwurf
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-015-01'::uuid, 'wp-015'::uuid, 'SPA / Share/Asset Purchase Agreement entwerfen', 'open'),
  ('act-015-02'::uuid, 'wp-015'::uuid, 'Zusätze: Garantien, Freistellungen, Haftungsbegrenzungen, Covenants', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-016: Risikominderung / Absicherungen
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-016-01'::uuid, 'wp-016'::uuid, 'Versicherungen, Escrow, Garantien verhandeln', 'open'),
  ('act-016-02'::uuid, 'wp-016'::uuid, 'Bedingungen zur Erfüllung (Conditions Precedent) definieren', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-017: Regulatorische & Genehmigungsfragen
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-017-01'::uuid, 'wp-017'::uuid, 'Fusionskontrolle / Wettbewerbsbehörde: Prüfplan', 'open'),
  ('act-017-02'::uuid, 'wp-017'::uuid, 'Andere behördliche Genehmigungen (z. B. Sektor-lizenzen)', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-018: Verhandlungsmanagement
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-018-01'::uuid, 'wp-018'::uuid, 'Verhandlungsstrategie & BATNA definieren', 'open'),
  ('act-018-02'::uuid, 'wp-018'::uuid, 'Meeting-Protokolle, To-dos, Stakeholder-Updates', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-019: Abschluss Term-Sheet / Signing-Vorbereitung
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-019-01'::uuid, 'wp-019'::uuid, 'Letzte Vertragsversionen bestätigen', 'open'),
  ('act-019-02'::uuid, 'wp-019'::uuid, 'Signing-Checkliste erstellen', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-020: Dokumentenprüfung & Signatur
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-020-01'::uuid, 'wp-020'::uuid, 'Finaler Vertragscheck (Legal, Tax, Finance)', 'open'),
  ('act-020-02'::uuid, 'wp-020'::uuid, 'Unterschriftsberechtigung prüfen; Signaturprozess', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-021: Kommunikation & Announcement
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-021-01'::uuid, 'wp-021'::uuid, 'Kommunikationsplan für Markt, Mitarbeiter, Kunden', 'open'),
  ('act-021-02'::uuid, 'wp-021'::uuid, 'Regulatory filings vorbereiten (falls notwendig)', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-022: Closing-Vorbereitung
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-022-01'::uuid, 'wp-022'::uuid, 'Conditions Precedent - Liste und offene Punkte', 'open'),
  ('act-022-02'::uuid, 'wp-022'::uuid, 'Finanzierungsdokumente bereitstellen', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-023: Erfüllung Conditions
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-023-01'::uuid, 'wp-023'::uuid, 'Prüfungs-/Abnahmeprotokolle abarbeiten', 'open'),
  ('act-023-02'::uuid, 'wp-023'::uuid, 'Erfüllung / Waiver aller CPs dokumentieren', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-024: Zahlungsabwicklung
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-024-01'::uuid, 'wp-024'::uuid, 'Kaufpreiszahlung, Escrow-Einrichtung', 'open'),
  ('act-024-02'::uuid, 'wp-024'::uuid, 'Steuerliche Abrechnungen beim Closing', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-025: Ownership Transfer
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-025-01'::uuid, 'wp-025'::uuid, 'Anteilsübertragung, Eigentums-/Vertragsänderungen umsetzen', 'open'),
  ('act-025-02'::uuid, 'wp-025'::uuid, 'Übergabe Dokumente an Zielunternehmen', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-026: Regulatorische Meldungen
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-026-01'::uuid, 'wp-026'::uuid, 'Meldungen an Wettbewerbsbehörde / Register', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-027: Closing-Protokoll & Lessons Learned
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-027-01'::uuid, 'wp-027'::uuid, 'Closing-Protokoll erstellen', 'open'),
  ('act-027-02'::uuid, 'wp-027'::uuid, 'Erste Lessons-learned für Post-Closing sammeln', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-028: Integration (Post Merger Integration, PMI)
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-028-01'::uuid, 'wp-028'::uuid, 'Integrationsplan umsetzen (Organisation, IT, Prozesse)', 'open'),
  ('act-028-02'::uuid, 'wp-028'::uuid, 'Synergie-Tracking (KPI-Dashboard)', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-029: Retention & HR-Maßnahmen
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-029-01'::uuid, 'wp-029'::uuid, 'Key-Employee-Verträge, Retention-Bonussysteme', 'open'),
  ('act-029-02'::uuid, 'wp-029'::uuid, 'Change-Kommunikation', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-030: Rechtliche Nachbearbeitung
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-030-01'::uuid, 'wp-030'::uuid, 'Garantiefälle abwickeln', 'open'),
  ('act-030-02'::uuid, 'wp-030'::uuid, 'Litigation-Monitoring, vertragliche Ansprüche verfolgen', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-031: Finanz-Abschluss & Reporting
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-031-01'::uuid, 'wp-031'::uuid, 'Kaufpreisanpassungen (Post-Closing-Accounts)', 'open'),
  ('act-031-02'::uuid, 'wp-031'::uuid, 'Integration der Finanzsichten, Reporting an Stakeholder', 'open')
ON CONFLICT (id) DO NOTHING;

-- WP-032: Review & Value Realisation
INSERT INTO activities (id, work_package_id, description, status) VALUES
  ('act-032-01'::uuid, 'wp-032'::uuid, 'Bewertung der Wertrealisierung vs. Business Case', 'open'),
  ('act-032-02'::uuid, 'wp-032'::uuid, 'Abschlussbericht und abschließende Lessons-learned', 'open')
ON CONFLICT (id) DO NOTHING;