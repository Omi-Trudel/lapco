-- First check if mandate exists, if not create with placeholder owner
DO $$
DECLARE
    mandate_exists boolean;
    placeholder_user_id uuid;
BEGIN
    -- Check if mandate exists
    SELECT EXISTS(SELECT 1 FROM mandates WHERE id = '1d1f1dcd-b0f4-4b62-9c94-eaf378a849c4'::uuid) INTO mandate_exists;
    
    IF NOT mandate_exists THEN
        -- Get any existing user as placeholder, or create a system user
        SELECT user_id INTO placeholder_user_id FROM profiles LIMIT 1;
        
        IF placeholder_user_id IS NULL THEN
            -- Create a system placeholder - this will need to be updated when a real user accesses
            placeholder_user_id := gen_random_uuid();
            INSERT INTO profiles (id, user_id, display_name) 
            VALUES (placeholder_user_id, placeholder_user_id, 'System User');
        END IF;
        
        -- Insert mandate with placeholder user
        INSERT INTO mandates (id, title, description, owner_id, status) 
        VALUES (
            '1d1f1dcd-b0f4-4b62-9c94-eaf378a849c4'::uuid,
            'M&A Transaction Project',
            'Complete M&A transaction process from strategic planning to post-closing integration',
            placeholder_user_id,
            'active'
        );
    END IF;
END $$;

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

-- Get owner_id for work packages
DO $$
DECLARE
    owner_uuid uuid;
BEGIN
    SELECT owner_id INTO owner_uuid FROM mandates WHERE id = '1d1f1dcd-b0f4-4b62-9c94-eaf378a849c4'::uuid;
    
    -- Work packages for all phases
    INSERT INTO work_packages (id, phase_id, title, description, status, owner_id) VALUES
      ('wp-001'::uuid, '11111111-1111-1111-1111-111111111111'::uuid, 'Strategische Zielklärung', 'Definition der Transaktionsziele und strategischen Ausrichtung', 'open', owner_uuid),
      ('wp-002'::uuid, '22222222-2222-2222-2222-222222222222'::uuid, 'Deal-Screening / Marktansprache', 'Identifikation und Ansprache von Zielunternehmen', 'open', owner_uuid),
      ('wp-003'::uuid, '22222222-2222-2222-2222-222222222222'::uuid, 'Initiale Bewertung / Financial Pre-Check', 'Erste finanzielle Bewertung der Zielunternehmen', 'open', owner_uuid),
      ('wp-004'::uuid, '22222222-2222-2222-2222-222222222222'::uuid, 'Team & Governance', 'Aufbau des internen Teams und Governance-Struktur', 'open', owner_uuid),
      ('wp-005'::uuid, '22222222-2222-2222-2222-222222222222'::uuid, 'Term Sheet / Indication of Interest', 'Entwicklung von IOI und LOI-Vorlagen', 'open', owner_uuid),
      ('wp-006'::uuid, '33333333-3333-3333-3333-333333333333'::uuid, 'Due Diligence Governance', 'Aufbau und Management der DD-Struktur', 'open', owner_uuid),
      ('wp-007'::uuid, '33333333-3333-3333-3333-333333333333'::uuid, 'Legal Due Diligence', 'Rechtliche Prüfung des Zielunternehmens', 'open', owner_uuid),
      ('wp-008'::uuid, '33333333-3333-3333-3333-333333333333'::uuid, 'Financial Due Diligence', 'Finanzielle Analyse und Bewertung', 'open', owner_uuid),
      ('wp-009'::uuid, '33333333-3333-3333-3333-333333333333'::uuid, 'Tax Due Diligence', 'Steuerliche Prüfung und Risikobewertung', 'open', owner_uuid),
      ('wp-010'::uuid, '33333333-3333-3333-3333-333333333333'::uuid, 'Operational / Commercial DD', 'Operative und kommerzielle Prüfung', 'open', owner_uuid),
      ('wp-011'::uuid, '33333333-3333-3333-3333-333333333333'::uuid, 'HR / Employment DD', 'Personalrechtliche Due Diligence', 'open', owner_uuid),
      ('wp-012'::uuid, '33333333-3333-3333-3333-333333333333'::uuid, 'Integration & Value Case Validierung', 'Validierung des Business Cases und Integrationsplanung', 'open', owner_uuid),
      ('wp-013'::uuid, '33333333-3333-3333-3333-333333333333'::uuid, 'DD-Reporting', 'Erstellung der DD-Berichte und Zusammenfassungen', 'open', owner_uuid),
      ('wp-014'::uuid, '44444444-4444-4444-4444-444444444444'::uuid, 'Deal-Struktur & Pricing', 'Verhandlung der Kaufpreismechanik und Zahlungsmodalitäten', 'open', owner_uuid),
      ('wp-015'::uuid, '44444444-4444-4444-4444-444444444444'::uuid, 'Vertragsentwurf', 'Erstellung des Share/Asset Purchase Agreements', 'open', owner_uuid),
      ('wp-016'::uuid, '44444444-4444-4444-4444-444444444444'::uuid, 'Risikominderung / Absicherungen', 'Verhandlung von Versicherungen und Garantien', 'open', owner_uuid),
      ('wp-017'::uuid, '44444444-4444-4444-4444-444444444444'::uuid, 'Regulatorische & Genehmigungsfragen', 'Bearbeitung behördlicher Genehmigungen', 'open', owner_uuid),
      ('wp-018'::uuid, '44444444-4444-4444-4444-444444444444'::uuid, 'Verhandlungsmanagement', 'Strategische Verhandlungsführung', 'open', owner_uuid),
      ('wp-019'::uuid, '44444444-4444-4444-4444-444444444444'::uuid, 'Abschluss Term-Sheet / Signing-Vorbereitung', 'Vorbereitung der Vertragsunterzeichnung', 'open', owner_uuid),
      ('wp-020'::uuid, '55555555-5555-5555-5555-555555555555'::uuid, 'Dokumentenprüfung & Signatur', 'Finale Vertragsabstimmung und Unterzeichnung', 'open', owner_uuid),
      ('wp-021'::uuid, '55555555-5555-5555-5555-555555555555'::uuid, 'Kommunikation & Announcement', 'Markt- und Stakeholder-Kommunikation', 'open', owner_uuid),
      ('wp-022'::uuid, '55555555-5555-5555-5555-555555555555'::uuid, 'Closing-Vorbereitung', 'Vorbereitung des Vollzugs', 'open', owner_uuid),
      ('wp-023'::uuid, '66666666-6666-6666-6666-666666666666'::uuid, 'Erfüllung Conditions', 'Abarbeitung aller Vollzugsbedingungen', 'open', owner_uuid),
      ('wp-024'::uuid, '66666666-6666-6666-6666-666666666666'::uuid, 'Zahlungsabwicklung', 'Kaufpreiszahlung und Escrow-Einrichtung', 'open', owner_uuid),
      ('wp-025'::uuid, '66666666-6666-6666-6666-666666666666'::uuid, 'Ownership Transfer', 'Eigentumsübertragung und Vertragsänderungen', 'open', owner_uuid),
      ('wp-026'::uuid, '66666666-6666-6666-6666-666666666666'::uuid, 'Regulatorische Meldungen', 'Behördliche Meldungen und Registrierungen', 'open', owner_uuid),
      ('wp-027'::uuid, '66666666-6666-6666-6666-666666666666'::uuid, 'Closing-Protokoll & Lessons Learned', 'Dokumentation und erste Lessons Learned', 'open', owner_uuid),
      ('wp-028'::uuid, '77777777-7777-7777-7777-777777777777'::uuid, 'Integration (PMI)', 'Operative Integration der Unternehmen', 'open', owner_uuid),
      ('wp-029'::uuid, '77777777-7777-7777-7777-777777777777'::uuid, 'Retention & HR-Maßnahmen', 'Mitarbeiterbindung und Change Management', 'open', owner_uuid),
      ('wp-030'::uuid, '77777777-7777-7777-7777-777777777777'::uuid, 'Rechtliche Nachbearbeitung', 'Abwicklung von Garantiefällen und rechtlichen Themen', 'open', owner_uuid),
      ('wp-031'::uuid, '77777777-7777-7777-7777-777777777777'::uuid, 'Finanz-Abschluss & Reporting', 'Finanzielle Nachbearbeitung und Reporting', 'open', owner_uuid),
      ('wp-032'::uuid, '77777777-7777-7777-7777-777777777777'::uuid, 'Review & Value Realisation', 'Bewertung der Wertrealisierung', 'open', owner_uuid)
    ON CONFLICT (id) DO NOTHING;

    -- Activities for work packages
    INSERT INTO activities (id, work_package_id, description, status) VALUES
      -- WP-001: Strategische Zielklärung
      ('act-001-01'::uuid, 'wp-001'::uuid, 'Transaktionsziel definieren (Strategie, Synergien, KPIs)', 'open'),
      ('act-001-02'::uuid, 'wp-001'::uuid, 'Bewertungs- und Preisrahmen festlegen', 'open'),
      ('act-001-03'::uuid, 'wp-001'::uuid, 'Entscheider/Steering Committee bestimmen', 'open'),
      -- WP-002: Deal-Screening / Marktansprache
      ('act-002-01'::uuid, 'wp-002'::uuid, 'Zielunternehmensliste erstellen', 'open'),
      ('act-002-02'::uuid, 'wp-002'::uuid, 'Geheimhaltungsvereinbarung (NDA) vorbereiten', 'open'),
      ('act-002-03'::uuid, 'wp-002'::uuid, 'Ansprache / Teaser versenden', 'open'),
      -- WP-003: Initiale Bewertung
      ('act-003-01'::uuid, 'wp-003'::uuid, 'Quick-valuation / Multiples-Check', 'open'),
      ('act-003-02'::uuid, 'wp-003'::uuid, 'Erste Risiko-Checkliste (Legal, Tax, Regulatorisch)', 'open'),
      -- WP-004: Team & Governance
      ('act-004-01'::uuid, 'wp-004'::uuid, 'Interne Rollen definieren (Projektleiter, Fachanwälte, Finance, HR, IT)', 'open'),
      ('act-004-02'::uuid, 'wp-004'::uuid, 'Externe Berater beauftragen', 'open'),
      ('act-004-03'::uuid, 'wp-004'::uuid, 'Kommunikationsplan erstellen', 'open'),
      -- WP-005: Term Sheet
      ('act-005-01'::uuid, 'wp-005'::uuid, 'IOI oder LOI-Vorlage entwickeln', 'open'),
      ('act-005-02'::uuid, 'wp-005'::uuid, 'Genehmigungsprozesse einplanen', 'open'),
      -- Due Diligence activities
      ('act-006-01'::uuid, 'wp-006'::uuid, 'DD-Scope & Prioritäten definieren', 'open'),
      ('act-006-02'::uuid, 'wp-006'::uuid, 'Datenraum (VDR) aufsetzen', 'open'),
      ('act-006-03'::uuid, 'wp-006'::uuid, 'Fristen und Deliverables festlegen', 'open'),
      ('act-007-01'::uuid, 'wp-007'::uuid, 'Gesellschafts- und Vertragsprüfung', 'open'),
      ('act-007-02'::uuid, 'wp-007'::uuid, 'Genehmigungen, Rechtsstreitigkeiten prüfen', 'open'),
      ('act-007-03'::uuid, 'wp-007'::uuid, 'Compliance/Antitrust/Regulatorik prüfen', 'open'),
      ('act-008-01'::uuid, 'wp-008'::uuid, 'Historische Finanzsheets analysieren', 'open'),
      ('act-008-02'::uuid, 'wp-008'::uuid, 'Working Capital & EBITDA-Adjustments', 'open'),
      ('act-008-03'::uuid, 'wp-008'::uuid, 'Cashflow-Risiken prüfen', 'open'),
      ('act-009-01'::uuid, 'wp-009'::uuid, 'Steuerliche Risiken prüfen', 'open'),
      ('act-010-01'::uuid, 'wp-010'::uuid, 'Kundenkonzentration, Marktstellung prüfen', 'open'),
      ('act-010-02'::uuid, 'wp-010'::uuid, 'Lieferkette, Produktionskapazitäten prüfen', 'open'),
      ('act-011-01'::uuid, 'wp-011'::uuid, 'Arbeitsverträge, Pensionsverpflichtungen prüfen', 'open'),
      ('act-011-02'::uuid, 'wp-011'::uuid, 'Schlüsselpersonen-Retention planen', 'open'),
      ('act-012-01'::uuid, 'wp-012'::uuid, 'Synergieplanung (quantifiziert)', 'open'),
      ('act-012-02'::uuid, 'wp-012'::uuid, 'Integrations-Risiken priorisieren', 'open'),
      ('act-013-01'::uuid, 'wp-013'::uuid, 'DD-Berichte erstellen', 'open'),
      ('act-013-02'::uuid, 'wp-013'::uuid, 'Red-flag Liste erstellen', 'open')
    ON CONFLICT (id) DO NOTHING;

    -- Continue with more activities for remaining work packages
    INSERT INTO activities (id, work_package_id, description, status) VALUES
      -- Negotiation phase
      ('act-014-01'::uuid, 'wp-014'::uuid, 'Kaufpreismechanik aushandeln', 'open'),
      ('act-014-02'::uuid, 'wp-014'::uuid, 'Zahlungsmodalitäten festlegen', 'open'),
      ('act-015-01'::uuid, 'wp-015'::uuid, 'SPA entwerfen', 'open'),
      ('act-015-02'::uuid, 'wp-015'::uuid, 'Garantien und Freistellungen', 'open'),
      ('act-016-01'::uuid, 'wp-016'::uuid, 'Versicherungen verhandeln', 'open'),
      ('act-016-02'::uuid, 'wp-016'::uuid, 'Conditions Precedent definieren', 'open'),
      ('act-017-01'::uuid, 'wp-017'::uuid, 'Fusionskontrolle Prüfplan', 'open'),
      ('act-017-02'::uuid, 'wp-017'::uuid, 'Behördliche Genehmigungen', 'open'),
      ('act-018-01'::uuid, 'wp-018'::uuid, 'Verhandlungsstrategie definieren', 'open'),
      ('act-018-02'::uuid, 'wp-018'::uuid, 'Meeting-Protokolle führen', 'open'),
      ('act-019-01'::uuid, 'wp-019'::uuid, 'Vertragsversionen bestätigen', 'open'),
      ('act-019-02'::uuid, 'wp-019'::uuid, 'Signing-Checkliste erstellen', 'open'),
      -- Signing phase
      ('act-020-01'::uuid, 'wp-020'::uuid, 'Finaler Vertragscheck', 'open'),
      ('act-020-02'::uuid, 'wp-020'::uuid, 'Signaturprozess durchführen', 'open'),
      ('act-021-01'::uuid, 'wp-021'::uuid, 'Kommunikationsplan umsetzen', 'open'),
      ('act-021-02'::uuid, 'wp-021'::uuid, 'Regulatory filings vorbereiten', 'open'),
      ('act-022-01'::uuid, 'wp-022'::uuid, 'Conditions Precedent abarbeiten', 'open'),
      ('act-022-02'::uuid, 'wp-022'::uuid, 'Finanzierungsdokumente bereitstellen', 'open'),
      -- Closing phase
      ('act-023-01'::uuid, 'wp-023'::uuid, 'Prüfungsprotokolle abarbeiten', 'open'),
      ('act-023-02'::uuid, 'wp-023'::uuid, 'CP-Erfüllung dokumentieren', 'open'),
      ('act-024-01'::uuid, 'wp-024'::uuid, 'Kaufpreiszahlung abwickeln', 'open'),
      ('act-024-02'::uuid, 'wp-024'::uuid, 'Steuerliche Abrechnungen', 'open'),
      ('act-025-01'::uuid, 'wp-025'::uuid, 'Anteilsübertragung umsetzen', 'open'),
      ('act-025-02'::uuid, 'wp-025'::uuid, 'Dokumente übergeben', 'open'),
      ('act-026-01'::uuid, 'wp-026'::uuid, 'Behördliche Meldungen', 'open'),
      ('act-027-01'::uuid, 'wp-027'::uuid, 'Closing-Protokoll erstellen', 'open'),
      ('act-027-02'::uuid, 'wp-027'::uuid, 'Lessons-learned sammeln', 'open'),
      -- Post-Closing phase
      ('act-028-01'::uuid, 'wp-028'::uuid, 'Integrationsplan umsetzen', 'open'),
      ('act-028-02'::uuid, 'wp-028'::uuid, 'Synergie-Tracking', 'open'),
      ('act-029-01'::uuid, 'wp-029'::uuid, 'Key-Employee-Verträge', 'open'),
      ('act-029-02'::uuid, 'wp-029'::uuid, 'Change-Kommunikation', 'open'),
      ('act-030-01'::uuid, 'wp-030'::uuid, 'Garantiefälle abwickeln', 'open'),
      ('act-030-02'::uuid, 'wp-030'::uuid, 'Litigation-Monitoring', 'open'),
      ('act-031-01'::uuid, 'wp-031'::uuid, 'Kaufpreisanpassungen', 'open'),
      ('act-031-02'::uuid, 'wp-031'::uuid, 'Stakeholder-Reporting', 'open'),
      ('act-032-01'::uuid, 'wp-032'::uuid, 'Wertrealisierung bewerten', 'open'),
      ('act-032-02'::uuid, 'wp-032'::uuid, 'Abschlussbericht erstellen', 'open')
    ON CONFLICT (id) DO NOTHING;
END $$;