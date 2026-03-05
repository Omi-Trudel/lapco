/**
 * M&A Buy-Side Share Deal – Standard Template Seed Data
 * 
 * This file contains the complete M&A process model with 6 phases and 26 work packages.
 * It exports a TemplateData object that is directly compatible with:
 *   - matter_templates.phases JSONB column
 *   - WorkPackageService.parseTemplateData()
 *   - TemplateWorkflowBoard component
 *   - MandateBoard page
 * 
 * Usage:
 *   import { MA_SHARE_DEAL_TEMPLATE } from '@/data/maShareDealTemplate';
 *   // Insert into Supabase:
 *   await supabase.from('matter_templates').insert({
 *     name: 'M&A Buy-Side Share Deal',
 *     mandate_type: 'ma',
 *     phases: MA_SHARE_DEAL_TEMPLATE,
 *     ...
 *   });
 */

import { TemplateData, StandardBucket, StandardWorkPackage } from '@/types/workpackage';

// ─── PHASE / BUCKET DEFINITIONS ───
const buckets: StandardBucket[] = [
  {
    id: "phase-pre-transaction",
    title: "Pre-Transaction",
    position: 0,
    color: "bg-slate-100 border-slate-300"
  },
  {
    id: "phase-loi-term-sheet",
    title: "LOI / Term Sheet",
    position: 1,
    color: "bg-emerald-100 border-emerald-300"
  },
  {
    id: "phase-due-diligence",
    title: "Due Diligence",
    position: 2,
    color: "bg-amber-100 border-amber-300"
  },
  {
    id: "phase-spa-negotiation",
    title: "SPA-Verhandlung",
    position: 3,
    color: "bg-purple-100 border-purple-300"
  },
  {
    id: "phase-signing-conditions",
    title: "Signing & Conditions",
    position: 4,
    color: "bg-yellow-100 border-yellow-300"
  },
  {
    id: "phase-closing-post",
    title: "Closing & Post-Closing",
    position: 5,
    color: "bg-teal-100 border-teal-300"
  }
];

// ─── WORK PACKAGE DEFINITIONS ───
const workPackages: StandardWorkPackage[] = [

  // ═══════════════════════════════════════════════
  // PHASE 1: PRE-TRANSACTION
  // ═══════════════════════════════════════════════

  {
    id: "wp-1-1-engagement",
    title: "Engagement & Conflict Check",
    description: "Mandatsannahme, Conflict-Prüfung und KYC des Mandanten",
    bucket_id: "phase-pre-transaction",
    phase_id: "phase-pre-transaction",
    position: 0,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Mandatsvereinbarung / Engagement Letter erstellen",
      "Conflict-of-Interest-Prüfung (kanzleiintern)",
      "KYC / Anti-Money-Laundering-Prüfung des Mandanten",
      "Erstbesprechung und Erfassung der Transaktionsziele",
      "Festlegung des internen Deal-Teams und Verantwortlichkeiten"
    ],
    out_of_scope: [
      "Markt-/Target-Screening und Identifikation von Zielgesellschaften",
      "Vendor Due Diligence auf Käuferseite (Reverse DD)",
      "Erstellung von Fairness Opinions oder Unternehmensbewertungen",
      "Einholung von Finanzierungszusagen / Debt Advisory"
    ],
    questions: [],
    assumptions: "1 Zielgesellschaft, 1 Jurisdiktion, keine konzerninternen Konflikte",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-1-2-structuring",
    title: "Transaktionsstrukturierung",
    description: "Analyse und Empfehlung zur Transaktionsstruktur inkl. steuerlicher Abstimmung",
    bucket_id: "phase-pre-transaction",
    phase_id: "phase-pre-transaction",
    position: 1,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Analyse und Empfehlung zur Transaktionsstruktur (Share Deal)",
      "Steuerliche Strukturüberlegungen (Abstimmung mit Steuerberater)",
      "Gesellschaftsrechtliche Durchführbarkeitsanalyse",
      "Identifikation regulatorischer Genehmigungserfordernisse",
      "Erstellung eines vorläufigen Transaktionsfahrplans / Timeline"
    ],
    out_of_scope: [
      "Steuerliche Detailgutachten und Tax Modelling",
      "Alternative Strukturen (Asset Deal, Verschmelzung, Spaltung)",
      "Finanzierungsstrukturierung und Kreditvertragsverhandlung",
      "Kartellrechtliche Vorab-Einschätzung (Merger Filing Analysis)",
      "Foreign Direct Investment (FDI) Screening-Analyse"
    ],
    questions: [],
    assumptions: "Share Deal, 1 Target-Entität, deutsche Jurisdiktion, kein Umwandlungsrecht",
    pricing_type: "cap",
    fee_model: "Cap",
    pricing: "Cap",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-1-3-nda",
    title: "NDA / Vertraulichkeitsvereinbarung",
    description: "Prüfung, Verhandlung oder Erstellung der Vertraulichkeitsvereinbarung",
    bucket_id: "phase-pre-transaction",
    phase_id: "phase-pre-transaction",
    position: 2,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Prüfung und Verhandlung des NDA (vom Verkäufer vorgelegt)",
      "Alternativ: Erstellung eines NDA-Entwurfs für den Käufer",
      "Clean-Team- / Chinese-Wall-Regelungen integrieren",
      "Beratung zu Vertraulichkeitspflichten und Sanktionen"
    ],
    out_of_scope: [
      "Multi-Party NDAs bei Konsortialstrukturen",
      "Separate Datenraum-Nutzungsvereinbarungen",
      "Standstill-Vereinbarungen",
      "NDAs für mehrere Jurisdiktionen (Multi-Jurisdictional)"
    ],
    questions: [],
    assumptions: "Bilaterales NDA, deutsches Recht, Standardkomplexität",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },

  // ═══════════════════════════════════════════════
  // PHASE 2: LOI / TERM SHEET
  // ═══════════════════════════════════════════════

  {
    id: "wp-2-1-loi",
    title: "LOI / Term Sheet Drafting & Verhandlung",
    description: "Erstellung oder Prüfung des Letter of Intent mit Kaufpreismechanik und Exklusivität",
    bucket_id: "phase-loi-term-sheet",
    phase_id: "phase-loi-term-sheet",
    position: 0,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Erstellung oder Prüfung des Letter of Intent / Term Sheet",
      "Kaufpreismechanik definieren (Locked Box vs. Closing Accounts)",
      "Exklusivitätsklausel verhandeln (Zeitraum, Break Fee)",
      "Bindende vs. nicht-bindende Bestandteile abgrenzen",
      "Meilensteine und DD-Zeitraum festlegen",
      "Governance-Regeln für die DD-Phase vereinbaren"
    ],
    out_of_scope: [
      "Detaillierte Purchase Price Adjustment Mechanismen",
      "Earn-Out-Strukturierung und -Verhandlung",
      "W&I-Versicherungsanbahnung (RWI Broker Engagement)",
      "Konsortialvereinbarung zwischen Co-Investoren",
      "Finanzierungszusagen / Commitment Letter-Prüfung"
    ],
    questions: [],
    assumptions: "1 Target, bilaterale Verhandlung, keine Auktionsstruktur",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-2-2-auction",
    title: "Prozessbrief / Bieterverfahren",
    description: "Beratung bei strukturierten Auktionsprozessen (nur bei Bieterverfahren)",
    bucket_id: "phase-loi-term-sheet",
    phase_id: "phase-loi-term-sheet",
    position: 1,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Prüfung und Kommentierung des Prozessbriefs des Verkäufers",
      "Beratung zur Bieterstrategie und taktischem Vorgehen",
      "Erstellung des Indikativangebots (Non-Binding Offer)",
      "Erstellung des verbindlichen Angebots (Binding Offer)"
    ],
    out_of_scope: [
      "Financial Modelling für die Angebotserstellung",
      "Koordination mit Co-Investoren oder Finanzierungspartnern"
    ],
    questions: [],
    assumptions: "Strukturiertes Bieterverfahren mit 3+ Bietern. Standardmäßig Out of Scope – nur bei Auktionsprozessen aktivieren.",
    pricing_type: "cap",
    fee_model: "Cap",
    pricing: "Cap",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },

  // ═══════════════════════════════════════════════
  // PHASE 3: DUE DILIGENCE
  // ═══════════════════════════════════════════════

  {
    id: "wp-3-1-dd-planning",
    title: "DD-Planung & Koordination",
    description: "Projektmanagement der Due-Diligence-Phase inkl. Request List und Datenraum",
    bucket_id: "phase-due-diligence",
    phase_id: "phase-due-diligence",
    position: 0,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Erstellung der Due Diligence Request List",
      "Einrichtung und Verwaltung des Datenraum-Zugangs",
      "Koordination der DD-Workstreams (Legal, Tax, Financial)",
      "Regelmäßige Statusberichte und Issue-Tracking",
      "Management Presentation / Expert Session Vorbereitung"
    ],
    out_of_scope: [
      "Financial Due Diligence (durch WP-Gesellschaft)",
      "Tax Due Diligence (durch Steuerberater)",
      "Commercial / Market Due Diligence",
      "Technical / IT Due Diligence",
      "ESG / Sustainability Due Diligence"
    ],
    questions: [],
    assumptions: "1 Datenraum, 1 Jurisdiktion, Koordination mit bis zu 3 Beratern",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-3-2-corporate-dd",
    title: "Corporate / Gesellschaftsrechtliche DD",
    description: "Prüfung der Gründungsdokumente, Satzung, Gesellschafterstruktur und Organbeschlüsse",
    bucket_id: "phase-due-diligence",
    phase_id: "phase-due-diligence",
    position: 1,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Prüfung der Gründungsdokumente und Satzung",
      "Gesellschafterstruktur und Beteiligungsverhältnisse",
      "Beschlussfassungen und Protokolle der Organe",
      "Geschäftsführer-Anstellungsverträge und Vergütung",
      "Handelsregisterauszüge und Eintragungshistorie",
      "Existierende Gesellschaftervereinbarungen / SHA"
    ],
    out_of_scope: [
      "Prüfung ausländischer Tochtergesellschaften",
      "Konzernrechtliche Analyse (BGAV)",
      "Bewertung von Minderheitsbeteiligungen und Joint Ventures",
      "Prüfung von Wandelschuldverschreibungen / ESOP"
    ],
    questions: [],
    assumptions: "1 Target-GmbH, keine Tochtergesellschaften, Standardkomplexität",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-3-3-contract-dd",
    title: "Vertragsrechtliche DD (Contract Review)",
    description: "Review wesentlicher Kunden- und Lieferantenverträge inkl. Change-of-Control-Analyse",
    bucket_id: "phase-due-diligence",
    phase_id: "phase-due-diligence",
    position: 2,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Review wesentlicher Kunden- und Lieferantenverträge (Top 20 je)",
      "Prüfung von Change-of-Control-Klauseln",
      "Kündigungsrechte und Laufzeitregelungen",
      "Identifikation von Zustimmungserfordernissen (Consents)",
      "Zusammenfassung im Contract Review Summary"
    ],
    out_of_scope: [
      "Vollständiger Review aller Verträge unter der Wesentlichkeitsschwelle",
      "Vertragsprüfung in anderen Jurisdiktionen / Sprachen",
      "Nachverhandlung bestehender Verträge",
      "IT-Lizenzvertrags-Audit"
    ],
    questions: [],
    assumptions: "Bis zu 100 Material Contracts, Wesentlichkeitsschwelle > EUR 50.000 p.a.",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-3-4-employment-dd",
    title: "Arbeitsrechtliche DD",
    description: "Prüfung der Arbeitsverträge, bAV, Bonusprogramme und §613a-Risiken",
    bucket_id: "phase-due-diligence",
    phase_id: "phase-due-diligence",
    position: 3,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Prüfung der Arbeitsverträge (Muster + individuelle Key Employees)",
      "Geschäftsführer-Dienstverträge und Abberufung",
      "Betriebliche Altersversorgung (bAV) und Pensionsrückstellungen",
      "Bonusprogramme und Tantieme-Regelungen",
      "Compliance mit Arbeitszeitgesetz und Mindestlohn",
      "Identifikation arbeitsrechtlicher Risiken (§ 613a BGB)"
    ],
    out_of_scope: [
      "Betriebsratsverhandlungen und Interessenausgleich / Sozialplan",
      "Tarifvertragsanalyse und kollektivrechtliche Prüfung",
      "Expat- / Entsendungsverträge und Immigration",
      "Personalabbauplanung und Restrukturierungsberatung",
      "Management Equity Programme (ESOP / VSOP / MIP)"
    ],
    questions: [],
    assumptions: "Target mit 50–200 Mitarbeitern, kein Betriebsrat, keine Tarifbindung",
    pricing_type: "cap",
    fee_model: "Cap",
    pricing: "Cap",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-3-5-ip-it-dd",
    title: "IP / IT Due Diligence",
    description: "Prüfung von Marken, Patenten, DSGVO-Compliance und IT-Verträgen",
    bucket_id: "phase-due-diligence",
    phase_id: "phase-due-diligence",
    position: 4,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Prüfung der Marken-, Patent- und Domainregistrierungen",
      "Analyse der IP-Inhaberschaft und Lizenzverträge",
      "Datenschutz-Compliance (DSGVO-Status-Check)",
      "Prüfung wesentlicher IT-Verträge und SaaS-Lizenzen",
      "Open-Source-Software-Compliance (Grundprüfung)"
    ],
    out_of_scope: [
      "Freedom-to-Operate-Gutachten (Patent)",
      "Umfassende Cybersecurity Due Diligence",
      "Software-Code-Audit / Technical DD",
      "Datenschutz-Folgenabschätzung (DSFA)",
      "KI/AI-Compliance-Prüfung (EU AI Act)"
    ],
    questions: [],
    assumptions: "Standard-IP-Portfolio, keine Patentlitigation, deutsches Markenrecht",
    pricing_type: "cap",
    fee_model: "Cap",
    pricing: "Cap",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-3-6-litigation-dd",
    title: "Litigation & Compliance DD",
    description: "Prüfung laufender Rechtsstreitigkeiten, Compliance-Systeme und Versicherungen",
    bucket_id: "phase-due-diligence",
    phase_id: "phase-due-diligence",
    position: 5,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Prüfung laufender und drohender Rechtsstreitigkeiten",
      "Analyse behördlicher Verfahren und Bußgeldbescheide",
      "Compliance-Management-System Grundprüfung",
      "Anti-Korruptions- und Sanctions-Screening",
      "Prüfung bestehender Versicherungspolicen (D&O, E&O)"
    ],
    out_of_scope: [
      "Forensische Untersuchungen / Internal Investigations",
      "Kartellrechtliche Compliance-Audits",
      "Umweltrechtliche DD und Altlasten-Gutachten",
      "Außenhandels- und Exportkontrollrecht-Analyse",
      "Geldwäsche-Prävention / AML-Audit"
    ],
    questions: [],
    assumptions: "Keine aktiven Gerichtsverfahren, Standard-Compliance-Niveau",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-3-7-real-estate-dd",
    title: "Immobilienrechtliche DD",
    description: "Grundbuchprüfung, Mietverträge und öffentlich-rechtliche Beschränkungen",
    bucket_id: "phase-due-diligence",
    phase_id: "phase-due-diligence",
    position: 6,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Grundbuchauszüge und Belastungen prüfen",
      "Miet- und Pachtverträge analysieren",
      "Öffentlich-rechtliche Beschränkungen und Baurecht",
      "Altlasten-Ersteinschätzung"
    ],
    out_of_scope: [
      "Technische Gebäudebewertung",
      "Umweltgutachten (Phase I / Phase II)",
      "Bewertung von Erbbaurechten"
    ],
    questions: [],
    assumptions: "Bis zu 3 Immobilien, deutsches Grundbuchrecht. Standardmäßig Out of Scope – nur bei immobilienrelevantem Target aktivieren.",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-3-8-dd-report",
    title: "DD Report & Red Flag Report",
    description: "Erstellung des vollständigen Legal DD Reports mit Risikoklassifizierung",
    bucket_id: "phase-due-diligence",
    phase_id: "phase-due-diligence",
    position: 7,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Red Flag Report (Executive Summary der wesentlichen Risiken)",
      "Vollständiger Legal Due Diligence Report",
      "Risikoklassifizierung (High / Medium / Low)",
      "Empfehlungen für SPA-Schutzklauseln",
      "Closing-Conditions-Empfehlungen"
    ],
    out_of_scope: [
      "Vendor Due Diligence Report",
      "Integrierte DD-Reports (Legal + Financial + Tax)",
      "Laufendes DD-Monitoring nach Report-Erstellung",
      "Presentations an Aufsichtsräte oder Investment Committees"
    ],
    questions: [],
    assumptions: "Standardformat, Executive Summary + Detailbericht",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },

  // ═══════════════════════════════════════════════
  // PHASE 4: SPA-VERHANDLUNG
  // ═══════════════════════════════════════════════

  {
    id: "wp-4-1-spa-draft",
    title: "SPA Drafting (Erstfassung)",
    description: "Erstellung des Share Purchase Agreement First Draft auf Käuferseite",
    bucket_id: "phase-spa-negotiation",
    phase_id: "phase-spa-negotiation",
    position: 0,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Erstellung des Share Purchase Agreement (First Draft Käuferseite)",
      "Kaufgegenstand und Anteilsübertragung",
      "Kaufpreisbestimmung und -mechanik (Locked Box oder Closing Accounts)",
      "Gewährleistungskatalog (Representations & Warranties)",
      "Freistellungskatalog (Indemnities) für identifizierte DD-Risiken",
      "Haftungsregelungen (Caps, Baskets, De Minimis, Time Limits)",
      "MAC-Klausel (Material Adverse Change)",
      "Vollzugsvoraussetzungen (Conditions Precedent)"
    ],
    out_of_scope: [
      "Earn-Out-Mechanik und Performance-basierte Kaufpreiskomponenten",
      "W&I-Versicherungskonforme SPA-Anpassung",
      "Escrow-Vereinbarung und Treuhandkonto-Setup",
      "Debt/Equity Commitment Letters"
    ],
    questions: [],
    assumptions: "Share Deal, deutsches Recht, 1 Target, keine Earn-Out-Struktur",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-4-2-spa-negotiation",
    title: "SPA-Verhandlung (Markup-Runden)",
    description: "Review der Verkäufer-Markups, Verhandlung der Gewährleistungen und Haftung",
    bucket_id: "phase-spa-negotiation",
    phase_id: "phase-spa-negotiation",
    position: 1,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Review und Kommentierung der Verkäufer-Markups",
      "Verhandlung der Gewährleistungen und Freistellungen",
      "Kaufpreisanpassungsverhandlung (Working Capital Targets)",
      "Verhandlung der Haftungsbeschränkungen",
      "Issues List führen und Eskalationsmanagement",
      "Closing Conditions und Pre-Closing Covenants"
    ],
    out_of_scope: [
      "Verhandlungsrunden über die 5. Runde hinaus",
      "Mediations- oder Schiedsverfahrensklausel-Verhandlung",
      "Parallel-Verhandlung mit mehreren Verkäufern",
      "Verhandlungsführung in fremder Jurisdiktion / Sprache"
    ],
    questions: [],
    assumptions: "Max. 5 Verhandlungsrunden, bilaterale Verhandlung",
    pricing_type: "cap",
    fee_model: "Cap",
    pricing: "Cap",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-4-3-disclosures",
    title: "Disclosure Schedules / Garantieanhänge",
    description: "Prüfung und Verhandlung der vom Verkäufer erstellten Disclosure Schedules",
    bucket_id: "phase-spa-negotiation",
    phase_id: "phase-spa-negotiation",
    position: 2,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Prüfung der vom Verkäufer erstellten Disclosure Schedules",
      "Abgleich mit DD-Erkenntnissen und Red Flag Report",
      "Identifikation unvollständiger oder unzureichender Disclosures",
      "Verhandlung über Umfang und Qualität der Disclosures"
    ],
    out_of_scope: [
      "Erstellung der Disclosure Schedules für den Verkäufer",
      "Nachtragsprüfung (Updated Disclosures vor Closing)"
    ],
    questions: [],
    assumptions: "Verkäufer erstellt First Draft, Käufer-Review",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-4-4-ancillary",
    title: "Nebenvereinbarungen (Ancillary Documents)",
    description: "Non-Compete, TSA, Geschäftsführer-Regelungen und Beurkundungsvorbereitung",
    bucket_id: "phase-spa-negotiation",
    phase_id: "phase-spa-negotiation",
    position: 3,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Wettbewerbsverbot / Non-Compete Agreement",
      "Transitional Services Agreement (TSA)",
      "Geschäftsführer-Fortführung oder Abberufung",
      "Gesellschafterbeschlüsse zur Anteilsübertragung",
      "Notarielle Beurkundungsvorbereitung (bei GmbH-Anteilen)"
    ],
    out_of_scope: [
      "Shareholders' Agreement für neue Beteiligungsstruktur",
      "Management-Beteiligungsprogramme (MIP / ESOP / VSOP)",
      "Supply Agreement oder langfristige Kundenverträge",
      "Intellectual Property Assignment Agreements",
      "Langfristige Beraterverträge für Alt-Gesellschafter"
    ],
    questions: [],
    assumptions: "Bis zu 5 Standard-Nebendokumente",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-4-5-wi-insurance",
    title: "W&I-Versicherung (RWI)",
    description: "Koordination mit Broker/Underwriter und Abstimmung der W&I-Police mit SPA",
    bucket_id: "phase-spa-negotiation",
    phase_id: "phase-spa-negotiation",
    position: 4,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Koordination mit W&I-Broker und Underwriter",
      "Abstimmung SPA-Garantiekatalog mit W&I-Police",
      "Review und Verhandlung der W&I-Polizierung",
      "De-Briefing gegenüber Underwriter"
    ],
    out_of_scope: [
      "Broker-Auswahl und Beauty Contest",
      "Verhandlung von Excess / Top-Up-Policies",
      "Tax Opinion Letters für Steuergarantien"
    ],
    questions: [],
    assumptions: "Transaktionsvolumen > EUR 20 Mio., Standard-Coverage. Standardmäßig Out of Scope – nur bei W&I-gesicherten Deals aktivieren.",
    pricing_type: "cap",
    fee_model: "Cap",
    pricing: "Cap",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },

  // ═══════════════════════════════════════════════
  // PHASE 5: SIGNING & CONDITIONS
  // ═══════════════════════════════════════════════

  {
    id: "wp-5-1-signing",
    title: "Signing Vorbereitung & Vollzug",
    description: "Finale Dokumentenprüfung, Notarkoordination und Signing-Durchführung",
    bucket_id: "phase-signing-conditions",
    phase_id: "phase-signing-conditions",
    position: 0,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Finale Dokumentenprüfung und Signing Checklist",
      "Koordination des Beurkundungstermins (Notar)",
      "Signature Pages und Vollmachten vorbereiten",
      "Signing-Protokoll und Dokumentenverteilung",
      "Condition Precedent Tracking einrichten"
    ],
    out_of_scope: [
      "Signing in mehreren Jurisdiktionen",
      "Apostille- und Legalisierungsverfahren",
      "Vertretungsbescheinigungen ausländischer Gesellschaften"
    ],
    questions: [],
    assumptions: "Beurkundung vor deutschem Notar, 1 Signing-Termin",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-5-2-merger-control",
    title: "Kartellrechtliche Fusionskontrolle",
    description: "Merger Filing Vorbereitung und Einreichung beim Bundeskartellamt",
    bucket_id: "phase-signing-conditions",
    phase_id: "phase-signing-conditions",
    position: 1,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Merger Filing Vorbereitung und Einreichung",
      "Formularvorbereitung und Marktabgrenzung",
      "Korrespondenz mit der Kartellbehörde",
      "Freigabe-Monitoring und Fristenmanagement"
    ],
    out_of_scope: [
      "Phase-II-Verfahren und Remedy-Verhandlung",
      "Multi-Jurisdictional Filings (EU, ausländische Behörden)",
      "Foreign Subsidy Regulation (FSR) Anmeldung",
      "FDI / Investitionsprüfung (AWV-Prüfung)"
    ],
    questions: [],
    assumptions: "1 Anmeldung (BKartA), Phase-I-Freigabe erwartet. Standardmäßig Out of Scope – nur bei fusionskontrollpflichtigen Deals aktivieren.",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-5-3-pre-closing",
    title: "Pre-Closing Covenants Monitoring",
    description: "Überwachung der Interim-Pflichten zwischen Signing und Closing",
    bucket_id: "phase-signing-conditions",
    phase_id: "phase-signing-conditions",
    position: 2,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Überwachung der Ordinary Course of Business Covenants",
      "Prüfung von Zustimmungserfordernissen (Material Consents)",
      "Monitoring der Closing Conditions",
      "Beratung bei wesentlichen Geschäftsvorfällen im Interim"
    ],
    out_of_scope: [
      "Operative Interimssteuerung der Zielgesellschaft",
      "Verhandlung von Drittpartei-Consents",
      "MAC-Analyse und Rücktrittsberatung"
    ],
    questions: [],
    assumptions: "Interim-Periode 4–8 Wochen, Standardbetrieb",
    pricing_type: "aufwand",
    fee_model: "Aufwand",
    pricing: "Aufwand",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },

  // ═══════════════════════════════════════════════
  // PHASE 6: CLOSING & POST-CLOSING
  // ═══════════════════════════════════════════════

  {
    id: "wp-6-1-closing",
    title: "Closing Mechanics",
    description: "Closing Agenda, CP Satisfaction, Funds Flow und Anteilsübertragung",
    bucket_id: "phase-closing-post",
    phase_id: "phase-closing-post",
    position: 0,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Erstellung der Closing Agenda und Closing Checklist",
      "Prüfung der Closing Conditions Erfüllung (CP Satisfaction)",
      "Koordination der Kaufpreiszahlung / Funds Flow",
      "Vollzug der Anteilsübertragung (Abtretung)",
      "Austausch der Closing Deliverables",
      "Handelsregisteranmeldungen vorbereiten",
      "Closing Binder / Bible zusammenstellen"
    ],
    out_of_scope: [
      "Escrow-Einrichtung und Treuhandabwicklung",
      "Multi-Jurisdictional Closing",
      "Post-Closing Kaufpreisanpassung (Working Capital True-Up)",
      "Funds Flow bei Konsortialfinanzierung"
    ],
    questions: [],
    assumptions: "Simultanes Closing, 1 Jurisdiktion",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-6-2-ppa",
    title: "Post-Closing Kaufpreisanpassung",
    description: "Prüfung des Completion Statement und Begleitung von Working-Capital-Streitigkeiten",
    bucket_id: "phase-closing-post",
    phase_id: "phase-closing-post",
    position: 1,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Prüfung des Completion Statement / Closing Accounts",
      "Beratung bei Meinungsverschiedenheiten über Working Capital",
      "Koordination mit Wirtschaftsprüfer bei Streitigkeiten",
      "Expert Determination Verfahren begleiten"
    ],
    out_of_scope: [
      "Schiedsverfahren über Purchase Price Adjustments",
      "Earn-Out-Berechnung und -Streitigkeiten",
      "Accounting-Beratung zur Completion Statement"
    ],
    questions: [],
    assumptions: "Closing Accounts Mechanik, Completion Statement innerhalb 60 Tage. Standardmäßig Out of Scope – nur bei Closing-Accounts-Deals aktivieren.",
    pricing_type: "cap",
    fee_model: "Cap",
    pricing: "Cap",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-6-3-reorganisation",
    title: "Post-Closing Reorganisation",
    description: "Gesellschaftsrechtliche Maßnahmen nach Closing (GF-Wechsel, Satzung, HR)",
    bucket_id: "phase-closing-post",
    phase_id: "phase-closing-post",
    position: 2,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Geschäftsführer-Abberufung und Neubestellung",
      "Satzungsänderungen und Gesellschafterbeschlüsse",
      "Handelsregisteränderungen durchführen",
      "Prokura-Erteilung / -Löschung"
    ],
    out_of_scope: [
      "Integration Planning (PMI)",
      "Umwandlungsrechtliche Maßnahmen (Verschmelzung, Spaltung)",
      "Konzernrechtliche Eingliederung (BGAV)",
      "Restrukturierung und Personalmaßnahmen",
      "Regulatorische Genehmigungen Post-Closing"
    ],
    questions: [],
    assumptions: "Grundlegende gesellschaftsrechtliche Maßnahmen. Standardmäßig Out of Scope.",
    pricing_type: "aufwand",
    fee_model: "Aufwand",
    pricing: "Aufwand",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-6-4-warranty",
    title: "Gewährleistungsmanagement",
    description: "Monitoring von Gewährleistungsfristen und Geltendmachung von Ansprüchen",
    bucket_id: "phase-closing-post",
    phase_id: "phase-closing-post",
    position: 3,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Monitoring der Gewährleistungsfristen und Verjährung",
      "Beratung bei Garantieverletzungen und Ansprüchen",
      "Freistellungsansprüche geltend machen",
      "Koordination mit W&I-Versicherer (falls vorhanden)"
    ],
    out_of_scope: [
      "Gerichtliche Durchsetzung von Gewährleistungsansprüchen",
      "Schiedsverfahren / Mediation",
      "Post-Closing Disputes und Litigation"
    ],
    questions: [],
    assumptions: "Gewährleistungsfrist 18–24 Monate. Standardmäßig Out of Scope – Retainer empfohlen.",
    pricing_type: "aufwand",
    fee_model: "Aufwand",
    pricing: "Aufwand",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  }
];

// ─── EXPORTED TEMPLATE DATA ───

/**
 * Complete M&A Buy-Side Share Deal template.
 * Ready for direct insertion into matter_templates.phases JSONB column.
 */
export const MA_SHARE_DEAL_TEMPLATE: TemplateData = {
  buckets,
  workPackages
};

/**
 * Template metadata for matter_templates table insertion.
 */
export const MA_SHARE_DEAL_META = {
  name: "M&A Buy-Side Share Deal (Standard)",
  description: "Standardvorgehensmodell für M&A-Mandate auf der Käuferseite bei Share-Deal-Transaktionen. 6 Phasen, 26 Arbeitspakete mit In-Scope/Out-of-Scope-Definition und empfohlenen Vergütungsmodellen.",
  mandate_type: "ma" as const
};
