DO $$
DECLARE
    mandate_exists boolean;
    placeholder_user_id uuid;
    owner_uuid uuid;
BEGIN
    -- Ensure mandate exists with a valid owner
    SELECT EXISTS(SELECT 1 FROM mandates WHERE id = '1d1f1dcd-b0f4-4b62-9c94-eaf378a849c4'::uuid) INTO mandate_exists;

    IF NOT mandate_exists THEN
        SELECT user_id INTO placeholder_user_id FROM profiles LIMIT 1;
        IF placeholder_user_id IS NULL THEN
            placeholder_user_id := gen_random_uuid();
            INSERT INTO profiles (id, user_id, display_name)
            VALUES (placeholder_user_id, placeholder_user_id, 'System User');
        END IF;
        INSERT INTO mandates (id, title, description, owner_id, status)
        VALUES (
            '1d1f1dcd-b0f4-4b62-9c94-eaf378a849c4'::uuid,
            'M&A Transaction Project',
            'Complete M&A transaction process from strategic planning to post-closing integration',
            placeholder_user_id,
            'active'
        );
    END IF;

    -- Create phases using valid enum values
    INSERT INTO phases (id, mandate_id, name, position) VALUES
      ('11111111-1111-1111-1111-111111111111'::uuid, '1d1f1dcd-b0f4-4b62-9c94-eaf378a849c4'::uuid, 'preparation', 1),
      ('33333333-3333-3333-3333-333333333333'::uuid, '1d1f1dcd-b0f4-4b62-9c94-eaf378a849c4'::uuid, 'due_diligence', 2),
      ('44444444-4444-4444-4444-444444444444'::uuid, '1d1f1dcd-b0f4-4b62-9c94-eaf378a849c4'::uuid, 'negotiation', 3),
      ('55555555-5555-5555-5555-555555555555'::uuid, '1d1f1dcd-b0f4-4b62-9c94-eaf378a849c4'::uuid, 'signing', 4),
      ('66666666-6666-6666-6666-666666666666'::uuid, '1d1f1dcd-b0f4-4b62-9c94-eaf378a849c4'::uuid, 'closing', 5),
      ('77777777-7777-7777-7777-777777777777'::uuid, '1d1f1dcd-b0f4-4b62-9c94-eaf378a849c4'::uuid, 'post_closing', 6)
    ON CONFLICT (id) DO NOTHING;

    SELECT owner_id INTO owner_uuid FROM mandates WHERE id = '1d1f1dcd-b0f4-4b62-9c94-eaf378a849c4'::uuid;

    -- Helper: insert work_package if not exists
    -- Preparation
    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '11111111-1111-1111-1111-111111111111'::uuid, 'Strategische Zielklärung', 'Definition der Transaktionsziele und strategischen Ausrichtung', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='11111111-1111-1111-1111-111111111111'::uuid AND title='Strategische Zielklärung');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '11111111-1111-1111-1111-111111111111'::uuid, 'Deal-Screening / Marktansprache', 'Identifikation und Ansprache von Zielunternehmen', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='11111111-1111-1111-1111-111111111111'::uuid AND title='Deal-Screening / Marktansprache');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '11111111-1111-1111-1111-111111111111'::uuid, 'Initiale Bewertung / Financial Pre-Check', 'Erste finanzielle Bewertung der Zielunternehmen', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='11111111-1111-1111-1111-111111111111'::uuid AND title='Initiale Bewertung / Financial Pre-Check');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '11111111-1111-1111-1111-111111111111'::uuid, 'Team & Governance', 'Aufbau des internen Teams und Governance-Struktur', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='11111111-1111-1111-1111-111111111111'::uuid AND title='Team & Governance');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '11111111-1111-1111-1111-111111111111'::uuid, 'Term Sheet / Indication of Interest', 'Entwicklung von IOI und LOI-Vorlagen', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='11111111-1111-1111-1111-111111111111'::uuid AND title='Term Sheet / Indication of Interest');

    -- Due Diligence
    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '33333333-3333-3333-3333-333333333333'::uuid, 'Due Diligence Governance', 'Aufbau und Management der DD-Struktur', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='33333333-3333-3333-3333-333333333333'::uuid AND title='Due Diligence Governance');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '33333333-3333-3333-3333-333333333333'::uuid, 'Legal Due Diligence', 'Rechtliche Prüfung des Zielunternehmens', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='33333333-3333-3333-3333-333333333333'::uuid AND title='Legal Due Diligence');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '33333333-3333-3333-3333-333333333333'::uuid, 'Financial Due Diligence', 'Finanzielle Analyse und Bewertung', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='33333333-3333-3333-3333-333333333333'::uuid AND title='Financial Due Diligence');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '33333333-3333-3333-3333-333333333333'::uuid, 'Tax Due Diligence', 'Steuerliche Prüfung und Risikobewertung', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='33333333-3333-3333-3333-333333333333'::uuid AND title='Tax Due Diligence');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '33333333-3333-3333-3333-333333333333'::uuid, 'Operational / Commercial DD', 'Operative und kommerzielle Prüfung', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='33333333-3333-3333-3333-333333333333'::uuid AND title='Operational / Commercial DD');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '33333333-3333-3333-3333-333333333333'::uuid, 'HR / Employment DD', 'Personalrechtliche Due Diligence', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='33333333-3333-3333-3333-333333333333'::uuid AND title='HR / Employment DD');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '33333333-3333-3333-3333-333333333333'::uuid, 'Integration & Value Case Validierung', 'Validierung des Business Cases und Integrationsplanung', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='33333333-3333-3333-3333-333333333333'::uuid AND title='Integration & Value Case Validierung');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '33333333-3333-3333-3333-333333333333'::uuid, 'DD-Reporting', 'Erstellung der DD-Berichte und Zusammenfassungen', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='33333333-3333-3333-3333-333333333333'::uuid AND title='DD-Reporting');

    -- Negotiation
    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '44444444-4444-4444-4444-444444444444'::uuid, 'Deal-Struktur & Pricing', 'Verhandlung der Kaufpreismechanik und Zahlungsmodalitäten', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='44444444-4444-4444-4444-444444444444'::uuid AND title='Deal-Struktur & Pricing');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '44444444-4444-4444-4444-444444444444'::uuid, 'Vertragsentwurf', 'Erstellung des Share/Asset Purchase Agreements', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='44444444-4444-4444-4444-444444444444'::uuid AND title='Vertragsentwurf');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '44444444-4444-4444-4444-444444444444'::uuid, 'Risikominderung / Absicherungen', 'Verhandlung von Versicherungen und Garantien', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='44444444-4444-4444-4444-444444444444'::uuid AND title='Risikominderung / Absicherungen');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '44444444-4444-4444-4444-444444444444'::uuid, 'Regulatorische & Genehmigungsfragen', 'Bearbeitung behördlicher Genehmigungen', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='44444444-4444-4444-4444-444444444444'::uuid AND title='Regulatorische & Genehmigungsfragen');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '44444444-4444-4444-4444-444444444444'::uuid, 'Verhandlungsmanagement', 'Strategische Verhandlungsführung', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='44444444-4444-4444-4444-444444444444'::uuid AND title='Verhandlungsmanagement');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '44444444-4444-4444-4444-444444444444'::uuid, 'Abschluss Term-Sheet / Signing-Vorbereitung', 'Vorbereitung der Vertragsunterzeichnung', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='44444444-4444-4444-4444-444444444444'::uuid AND title='Abschluss Term-Sheet / Signing-Vorbereitung');

    -- Signing
    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '55555555-5555-5555-5555-555555555555'::uuid, 'Dokumentenprüfung & Signatur', 'Finale Vertragsabstimmung und Unterzeichnung', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='55555555-5555-5555-5555-555555555555'::uuid AND title='Dokumentenprüfung & Signatur');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '55555555-5555-5555-5555-555555555555'::uuid, 'Kommunikation & Announcement', 'Markt- und Stakeholder-Kommunikation', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='55555555-5555-5555-5555-555555555555'::uuid AND title='Kommunikation & Announcement');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '55555555-5555-5555-5555-555555555555'::uuid, 'Closing-Vorbereitung', 'Vorbereitung des Vollzugs', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='55555555-5555-5555-5555-555555555555'::uuid AND title='Closing-Vorbereitung');

    -- Closing
    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '66666666-6666-6666-6666-666666666666'::uuid, 'Erfüllung Conditions', 'Abarbeitung aller Vollzugsbedingungen', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='66666666-6666-6666-6666-666666666666'::uuid AND title='Erfüllung Conditions');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '66666666-6666-6666-6666-666666666666'::uuid, 'Zahlungsabwicklung', 'Kaufpreiszahlung und Escrow-Einrichtung', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='66666666-6666-6666-6666-666666666666'::uuid AND title='Zahlungsabwicklung');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '66666666-6666-6666-6666-666666666666'::uuid, 'Ownership Transfer', 'Eigentumsübertragung und Vertragsänderungen', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='66666666-6666-6666-6666-666666666666'::uuid AND title='Ownership Transfer');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '66666666-6666-6666-6666-666666666666'::uuid, 'Regulatorische Meldungen', 'Behördliche Meldungen und Registrierungen', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='66666666-6666-6666-6666-666666666666'::uuid AND title='Regulatorische Meldungen');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '66666666-6666-6666-6666-666666666666'::uuid, 'Closing-Protokoll & Lessons Learned', 'Dokumentation und erste Lessons Learned', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='66666666-6666-6666-6666-666666666666'::uuid AND title='Closing-Protokoll & Lessons Learned');

    -- Post-Closing
    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '77777777-7777-7777-7777-777777777777'::uuid, 'Integration (Post Merger Integration, PMI)', 'Operative Integration der Unternehmen', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='77777777-7777-7777-7777-777777777777'::uuid AND title='Integration (Post Merger Integration, PMI)');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '77777777-7777-7777-7777-777777777777'::uuid, 'Retention & HR-Maßnahmen', 'Mitarbeiterbindung und Change Management', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='77777777-7777-7777-7777-777777777777'::uuid AND title='Retention & HR-Maßnahmen');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '77777777-7777-7777-7777-777777777777'::uuid, 'Rechtliche Nachbearbeitung', 'Abwicklung von Garantiefällen und rechtlichen Themen', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='77777777-7777-7777-7777-777777777777'::uuid AND title='Rechtliche Nachbearbeitung');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '77777777-7777-7777-7777-777777777777'::uuid, 'Finanz-Abschluss & Reporting', 'Finanzielle Nachbearbeitung und Reporting', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='77777777-7777-7777-7777-777777777777'::uuid AND title='Finanz-Abschluss & Reporting');

    INSERT INTO work_packages (phase_id, title, description, status, owner_id)
    SELECT '77777777-7777-7777-7777-777777777777'::uuid, 'Review & Value Realisation', 'Bewertung der Wertrealisierung', 'open', owner_uuid
    WHERE NOT EXISTS (SELECT 1 FROM work_packages WHERE phase_id='77777777-7777-7777-7777-777777777777'::uuid AND title='Review & Value Realisation');

    -- Activities helper: insert if not exists for a given WP title
    -- Strategische Zielklärung
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Transaktionsziel definieren (Strategie, Synergien, KPIs)', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='11111111-1111-1111-1111-111111111111'::uuid AND wp.title='Strategische Zielklärung'
      AND NOT EXISTS (
        SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Transaktionsziel definieren (Strategie, Synergien, KPIs)'
      );
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Bewertungs- und Preisrahmen festlegen', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='11111111-1111-1111-1111-111111111111'::uuid AND wp.title='Strategische Zielklärung'
      AND NOT EXISTS (
        SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Bewertungs- und Preisrahmen festlegen'
      );
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Entscheider/Steering Committee bestimmen', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='11111111-1111-1111-1111-111111111111'::uuid AND wp.title='Strategische Zielklärung'
      AND NOT EXISTS (
        SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Entscheider/Steering Committee bestimmen'
      );

    -- Deal-Screening / Marktansprache
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Zielunternehmensliste erstellen', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='11111111-1111-1111-1111-111111111111'::uuid AND wp.title='Deal-Screening / Marktansprache'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Zielunternehmensliste erstellen');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Geheimhaltungsvereinbarung (NDA) vorbereiten', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='11111111-1111-1111-1111-111111111111'::uuid AND wp.title='Deal-Screening / Marktansprache'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Geheimhaltungsvereinbarung (NDA) vorbereiten');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Ansprache / Teaser versenden', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='11111111-1111-1111-1111-111111111111'::uuid AND wp.title='Deal-Screening / Marktansprache'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Ansprache / Teaser versenden');

    -- Initiale Bewertung / Financial Pre-Check
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Quick-valuation / Multiples-Check', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='11111111-1111-1111-1111-111111111111'::uuid AND wp.title='Initiale Bewertung / Financial Pre-Check'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Quick-valuation / Multiples-Check');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Erste Risiko-Checkliste (Legal, Tax, Regulatorisch)', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='11111111-1111-1111-1111-111111111111'::uuid AND wp.title='Initiale Bewertung / Financial Pre-Check'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Erste Risiko-Checkliste (Legal, Tax, Regulatorisch)');

    -- Team & Governance
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Interne Rollen definieren (Projektleiter, Fachanwälte, Finance, HR, IT)', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='11111111-1111-1111-1111-111111111111'::uuid AND wp.title='Team & Governance'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Interne Rollen definieren (Projektleiter, Fachanwälte, Finance, HR, IT)');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Externe Berater (M&A-Boutique, Steuer, IP, Arbeitsrecht) beauftragen', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='11111111-1111-1111-1111-111111111111'::uuid AND wp.title='Team & Governance'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Externe Berater (M&A-Boutique, Steuer, IP, Arbeitsrecht) beauftragen');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Kommunikationsplan (intern/extern) erstellen', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='11111111-1111-1111-1111-111111111111'::uuid AND wp.title='Team & Governance'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Kommunikationsplan (intern/extern) erstellen');

    -- Term Sheet / Indication of Interest
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Indication of Interest (IOI) oder LOI-Vorlage entwickeln', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='11111111-1111-1111-1111-111111111111'::uuid AND wp.title='Term Sheet / Indication of Interest'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Indication of Interest (IOI) oder LOI-Vorlage entwickeln');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Genehmigungsprozesse (Board, Investoren) einplanen', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='11111111-1111-1111-1111-111111111111'::uuid AND wp.title='Term Sheet / Indication of Interest'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Genehmigungsprozesse (Board, Investoren) einplanen');

    -- Due Diligence Governance
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'DD-Scope & Prioritäten definieren (Legal, Finance, Tax, Commercial, IT, HR, IP, Umwelt)', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='33333333-3333-3333-3333-333333333333'::uuid AND wp.title='Due Diligence Governance'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='DD-Scope & Prioritäten definieren (Legal, Finance, Tax, Commercial, IT, HR, IP, Umwelt)');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Datenraum (VDR) aufsetzen; Zugangskontrolle', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='33333333-3333-3333-3333-333333333333'::uuid AND wp.title='Due Diligence Governance'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Datenraum (VDR) aufsetzen; Zugangskontrolle');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Fristen und Deliverables festlegen', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='33333333-3333-3333-3333-333333333333'::uuid AND wp.title='Due Diligence Governance'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Fristen und Deliverables festlegen');

    -- Legal Due Diligence
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Gesellschafts- und Vertragsprüfung (Kunden, Lieferanten, Leasing)', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='33333333-3333-3333-3333-333333333333'::uuid AND wp.title='Legal Due Diligence'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Gesellschafts- und Vertragsprüfung (Kunden, Lieferanten, Leasing)');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Genehmigungen, Rechtsstreitigkeiten, Haftungsrisiken', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='33333333-3333-3333-3333-333333333333'::uuid AND wp.title='Legal Due Diligence'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Genehmigungen, Rechtsstreitigkeiten, Haftungsrisiken');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Compliance/Antitrust/Regulatorik prüfen', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='33333333-3333-3333-3333-333333333333'::uuid AND wp.title='Legal Due Diligence'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Compliance/Antitrust/Regulatorik prüfen');

    -- Financial Due Diligence
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Historische Finanzsheets analysieren', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='33333333-3333-3333-3333-333333333333'::uuid AND wp.title='Financial Due Diligence'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Historische Finanzsheets analysieren');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Working Capital & EBITDA-Adjustments modellieren', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='33333333-3333-3333-3333-333333333333'::uuid AND wp.title='Financial Due Diligence'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Working Capital & EBITDA-Adjustments modellieren');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Cashflow-Risiken und Off-Balance prüfen', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='33333333-3333-3333-3333-333333333333'::uuid AND wp.title='Financial Due Diligence'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Cashflow-Risiken und Off-Balance prüfen');

    -- Tax Due Diligence
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Steuerliche Risiken, Verlustvorträge, Behandlung von Reorgs prüfen', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='33333333-3333-3333-3333-333333333333'::uuid AND wp.title='Tax Due Diligence'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Steuerliche Risiken, Verlustvorträge, Behandlung von Reorgs prüfen');

    -- Operational / Commercial DD
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Kundenkonzentration, Marktstellung, Vertriebsstruktur', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='33333333-3333-3333-3333-333333333333'::uuid AND wp.title='Operational / Commercial DD'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Kundenkonzentration, Marktstellung, Vertriebsstruktur');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Lieferkette, Produktionskapazitäten, IT-Stabilität', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='33333333-3333-3333-3333-333333333333'::uuid AND wp.title='Operational / Commercial DD'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Lieferkette, Produktionskapazitäten, IT-Stabilität');

    -- HR / Employment DD
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Arbeitsverträge, Pensionsverpflichtungen, Betriebsrat', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='33333333-3333-3333-3333-333333333333'::uuid AND wp.title='HR / Employment DD'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Arbeitsverträge, Pensionsverpflichtungen, Betriebsrat');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Schlüsselpersonen-Retention planen', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='33333333-3333-3333-3333-333333333333'::uuid AND wp.title='HR / Employment DD'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Schlüsselpersonen-Retention planen');

    -- Integration & Value Case Validierung
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Synergieplanung (quantifiziert)', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='33333333-3333-3333-3333-333333333333'::uuid AND wp.title='Integration & Value Case Validierung'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Synergieplanung (quantifiziert)');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Integrations-Risiken priorisieren', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='33333333-3333-3333-3333-333333333333'::uuid AND wp.title='Integration & Value Case Validierung'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Integrations-Risiken priorisieren');

    -- DD-Reporting
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'DD-Berichte / Executive Summary erstellen', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='33333333-3333-3333-3333-333333333333'::uuid AND wp.title='DD-Reporting'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='DD-Berichte / Executive Summary erstellen');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Red-flag Liste mit notwendigen Rechte-/Gewährleistungs-Klauseln', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='33333333-3333-3333-3333-333333333333'::uuid AND wp.title='DD-Reporting'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Red-flag Liste mit notwendigen Rechte-/Gewährleistungs-Klauseln');

    -- Deal-Struktur & Pricing
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Kaufpreismechanik (Fixed, Earn-out, Escrow) aushandeln', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='44444444-4444-4444-4444-444444444444'::uuid AND wp.title='Deal-Struktur & Pricing'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Kaufpreismechanik (Fixed, Earn-out, Escrow) aushandeln');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Zahlungsmodalitäten und Financing-Konditionen', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='44444444-4444-4444-4444-444444444444'::uuid AND wp.title='Deal-Struktur & Pricing'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Zahlungsmodalitäten und Financing-Konditionen');

    -- Vertragsentwurf
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'SPA / Share/Asset Purchase Agreement entwerfen', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='44444444-4444-4444-4444-444444444444'::uuid AND wp.title='Vertragsentwurf'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='SPA / Share/Asset Purchase Agreement entwerfen');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Zusätze: Garantien, Freistellungen, Haftungsbegrenzungen, Covenants', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='44444444-4444-4444-4444-444444444444'::uuid AND wp.title='Vertragsentwurf'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Zusätze: Garantien, Freistellungen, Haftungsbegrenzungen, Covenants');

    -- Risikominderung / Absicherungen
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Versicherungen, Escrow, Garantien verhandeln', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='44444444-4444-4444-4444-444444444444'::uuid AND wp.title='Risikominderung / Absicherungen'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Versicherungen, Escrow, Garantien verhandeln');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Bedingungen zur Erfüllung (Conditions Precedent) definieren', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='44444444-4444-4444-4444-444444444444'::uuid AND wp.title='Risikominderung / Absicherungen'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Bedingungen zur Erfüllung (Conditions Precedent) definieren');

    -- Regulatorische & Genehmigungsfragen
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Fusionskontrolle / Wettbewerbsbehörde: Prüfplan', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='44444444-4444-4444-4444-444444444444'::uuid AND wp.title='Regulatorische & Genehmigungsfragen'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Fusionskontrolle / Wettbewerbsbehörde: Prüfplan');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Andere behördliche Genehmigungen (z. B. Sektor-lizenzen)', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='44444444-4444-4444-4444-444444444444'::uuid AND wp.title='Regulatorische & Genehmigungsfragen'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Andere behördliche Genehmigungen (z. B. Sektor-lizenzen)');

    -- Verhandlungsmanagement
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Verhandlungsstrategie & BATNA definieren', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='44444444-4444-4444-4444-444444444444'::uuid AND wp.title='Verhandlungsmanagement'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Verhandlungsstrategie & BATNA definieren');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Meeting-Protokolle, To-dos, Stakeholder-Updates', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='44444444-4444-4444-4444-444444444444'::uuid AND wp.title='Verhandlungsmanagement'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Meeting-Protokolle, To-dos, Stakeholder-Updates');

    -- Abschluss Term-Sheet / Signing-Vorbereitung
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Letzte Vertragsversionen bestätigen', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='44444444-4444-4444-4444-444444444444'::uuid AND wp.title='Abschluss Term-Sheet / Signing-Vorbereitung'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Letzte Vertragsversionen bestätigen');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Signing-Checkliste erstellen', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='44444444-4444-4444-4444-444444444444'::uuid AND wp.title='Abschluss Term-Sheet / Signing-Vorbereitung'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Signing-Checkliste erstellen');

    -- Dokumentenprüfung & Signatur
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Finaler Vertragscheck (Legal, Tax, Finance)', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='55555555-5555-5555-5555-555555555555'::uuid AND wp.title='Dokumentenprüfung & Signatur'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Finaler Vertragscheck (Legal, Tax, Finance)');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Unterschriftsberechtigung prüfen; Signaturprozess', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='55555555-5555-5555-5555-555555555555'::uuid AND wp.title='Dokumentenprüfung & Signatur'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Unterschriftsberechtigung prüfen; Signaturprozess');

    -- Kommunikation & Announcement
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Kommunikationsplan für Markt, Mitarbeiter, Kunden', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='55555555-5555-5555-5555-555555555555'::uuid AND wp.title='Kommunikation & Announcement'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Kommunikationsplan für Markt, Mitarbeiter, Kunden');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Regulatory filings vorbereiten (falls notwendig)', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='55555555-5555-5555-5555-555555555555'::uuid AND wp.title='Kommunikation & Announcement'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Regulatory filings vorbereiten (falls notwendig)');

    -- Closing-Vorbereitung
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Conditions Precedent - Liste und offene Punkte', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='55555555-5555-5555-5555-555555555555'::uuid AND wp.title='Closing-Vorbereitung'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Conditions Precedent - Liste und offene Punkte');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Finanzierungsdokumente bereitstellen', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='55555555-5555-5555-5555-555555555555'::uuid AND wp.title='Closing-Vorbereitung'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Finanzierungsdokumente bereitstellen');

    -- Erfüllung Conditions
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Prüfungs-/Abnahmeprotokolle abarbeiten', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='66666666-6666-6666-6666-666666666666'::uuid AND wp.title='Erfüllung Conditions'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Prüfungs-/Abnahmeprotokolle abarbeiten');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Erfüllung / Waiver aller CPs dokumentieren', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='66666666-6666-6666-6666-666666666666'::uuid AND wp.title='Erfüllung Conditions'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Erfüllung / Waiver aller CPs dokumentieren');

    -- Zahlungsabwicklung
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Kaufpreiszahlung, Escrow-Einrichtung', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='66666666-6666-6666-6666-666666666666'::uuid AND wp.title='Zahlungsabwicklung'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Kaufpreiszahlung, Escrow-Einrichtung');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Steuerliche Abrechnungen beim Closing', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='66666666-6666-6666-6666-666666666666'::uuid AND wp.title='Zahlungsabwicklung'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Steuerliche Abrechnungen beim Closing');

    -- Ownership Transfer
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Anteilsübertragung, Eigentums-/Vertragsänderungen umsetzen', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='66666666-6666-6666-6666-666666666666'::uuid AND wp.title='Ownership Transfer'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Anteilsübertragung, Eigentums-/Vertragsänderungen umsetzen');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Übergabe Dokumente an Zielunternehmen', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='66666666-6666-6666-6666-666666666666'::uuid AND wp.title='Ownership Transfer'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Übergabe Dokumente an Zielunternehmen');

    -- Regulatorische Meldungen
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Meldungen an Wettbewerbsbehörde / Register', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='66666666-6666-6666-6666-666666666666'::uuid AND wp.title='Regulatorische Meldungen'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Meldungen an Wettbewerbsbehörde / Register');

    -- Closing-Protokoll & Lessons Learned
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Closing-Protokoll erstellen', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='66666666-6666-6666-6666-666666666666'::uuid AND wp.title='Closing-Protokoll & Lessons Learned'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Closing-Protokoll erstellen');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Erste Lessons-learned für Post-Closing sammeln', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='66666666-6666-6666-6666-666666666666'::uuid AND wp.title='Closing-Protokoll & Lessons Learned'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Erste Lessons-learned für Post-Closing sammeln');

    -- Integration (PMI)
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Integrationsplan umsetzen (Organisation, IT, Prozesse)', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='77777777-7777-7777-7777-777777777777'::uuid AND wp.title='Integration (Post Merger Integration, PMI)'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Integrationsplan umsetzen (Organisation, IT, Prozesse)');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Synergie-Tracking (KPI-Dashboard)', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='77777777-7777-7777-7777-777777777777'::uuid AND wp.title='Integration (Post Merger Integration, PMI)'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Synergie-Tracking (KPI-Dashboard)');

    -- Retention & HR-Maßnahmen
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Key-Employee-Verträge, Retention-Bonussysteme', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='77777777-7777-7777-7777-777777777777'::uuid AND wp.title='Retention & HR-Maßnahmen'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Key-Employee-Verträge, Retention-Bonussysteme');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Change-Kommunikation', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='77777777-7777-7777-7777-777777777777'::uuid AND wp.title='Retention & HR-Maßnahmen'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Change-Kommunikation');

    -- Rechtliche Nachbearbeitung
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Garantiefälle abwickeln', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='77777777-7777-7777-7777-777777777777'::uuid AND wp.title='Rechtliche Nachbearbeitung'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Garantiefälle abwickeln');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Litigation-Monitoring, vertragliche Ansprüche verfolgen', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='77777777-7777-7777-7777-777777777777'::uuid AND wp.title='Rechtliche Nachbearbeitung'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Litigation-Monitoring, vertragliche Ansprüche verfolgen');

    -- Finanz-Abschluss & Reporting
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Kaufpreisanpassungen (Post-Closing-Accounts)', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='77777777-7777-7777-7777-777777777777'::uuid AND wp.title='Finanz-Abschluss & Reporting'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Kaufpreisanpassungen (Post-Closing-Accounts)');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Integration der Finanzsichten, Reporting an Stakeholder', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='77777777-7777-7777-7777-777777777777'::uuid AND wp.title='Finanz-Abschluss & Reporting'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Integration der Finanzsichten, Reporting an Stakeholder');

    -- Review & Value Realisation
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Bewertung der Wertrealisierung vs. Business Case', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='77777777-7777-7777-7777-777777777777'::uuid AND wp.title='Review & Value Realisation'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Bewertung der Wertrealisierung vs. Business Case');
    INSERT INTO activities (work_package_id, description, status)
    SELECT wp.id, 'Abschlussbericht und abschließende Lessons-learned', 'open'
    FROM work_packages wp
    WHERE wp.phase_id='77777777-7777-7777-7777-777777777777'::uuid AND wp.title='Review & Value Realisation'
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.work_package_id=wp.id AND a.description='Abschlussbericht und abschließende Lessons-learned');
END $$;