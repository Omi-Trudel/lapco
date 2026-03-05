/**
 * M&A Buy-Side Asset Deal – Standard Template Seed Data
 * 
 * Asset Deal differs fundamentally from Share Deal:
 * - Buyer acquires individual assets/liabilities, not shares
 * - No automatic transfer of contracts, employees, or liabilities
 * - §613a BGB (Betriebsuebergang) governs employee transfer
 * - Each asset requires individual transfer (Einzelrechtsnachfolge)
 * - Broader consent requirements (contract assignments, permits, licenses)
 * - Purchase Price Allocation (PPA) for tax purposes
 * - No notarization for share transfer, but potentially for real estate
 * - VAT/Grunderwerbsteuer implications
 * 
 * Compatible with: matter_templates.phases JSONB, WorkPackageService, TemplateWorkflowBoard
 */

import { TemplateData, StandardBucket, StandardWorkPackage } from '@/types/workpackage';

const buckets: StandardBucket[] = [
  { id: "phase-pre-transaction", title: "Pre-Transaction", position: 0, color: "bg-slate-100 border-slate-300" },
  { id: "phase-loi-term-sheet", title: "LOI / Term Sheet", position: 1, color: "bg-emerald-100 border-emerald-300" },
  { id: "phase-due-diligence", title: "Due Diligence", position: 2, color: "bg-amber-100 border-amber-300" },
  { id: "phase-apa-negotiation", title: "APA-Verhandlung", position: 3, color: "bg-purple-100 border-purple-300" },
  { id: "phase-signing-conditions", title: "Signing & Conditions", position: 4, color: "bg-yellow-100 border-yellow-300" },
  { id: "phase-closing-post", title: "Closing & Post-Closing", position: 5, color: "bg-teal-100 border-teal-300" }
];

const wpDefaults = {
  status: "open" as const,
  owner_id: null,
  deadline: null,
  activities: [],
  questions: [],
  currency: "EUR",
};

const pricingEmpty = (type: "festpreis" | "cap" | "aufwand") => ({
  pricing_type: type,
  fee_model: (type === "festpreis" ? "Festpreis" : type === "cap" ? "Cap" : "Aufwand") as "Festpreis" | "Cap" | "Aufwand",
  pricing: (type === "festpreis" ? "Festpreis" : type === "cap" ? "Cap" : "Aufwand") as "Festpreis" | "Cap" | "Aufwand",
  pricing_details: { currency: "EUR", hourly_rates: {}, total_amount: null, cap_amount: null },
});

const workPackages: StandardWorkPackage[] = [

  // ═══ PHASE 1: PRE-TRANSACTION ═══
  {
    ...wpDefaults, id: "wp-1-1-engagement", title: "Engagement & Conflict Check",
    description: "Mandatsannahme, Conflict-Pruefung und KYC des Mandanten",
    bucket_id: "phase-pre-transaction", phase_id: "phase-pre-transaction", position: 0,
    in_scope: [
      "Mandatsvereinbarung / Engagement Letter erstellen",
      "Conflict-of-Interest-Pruefung (kanzleiintern)",
      "KYC / Anti-Money-Laundering-Pruefung des Mandanten",
      "Erstbesprechung und Erfassung der Transaktionsziele",
      "Festlegung des internen Deal-Teams und Verantwortlichkeiten"
    ],
    out_of_scope: [
      "Markt-/Target-Screening und Identifikation von Zielgesellschaften",
      "Vendor Due Diligence auf Kaeuferseite (Reverse DD)",
      "Erstellung von Fairness Opinions oder Unternehmensbewertungen",
      "Einholung von Finanzierungszusagen / Debt Advisory"
    ],
    assumptions: "1 Zielunternehmen, 1 Jurisdiktion, keine konzerninternen Konflikte",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-1-2-structuring", title: "Transaktionsstrukturierung (Asset Deal)",
    description: "Strukturanalyse der Einzelrechtsnachfolge, Asset-Perimeter-Definition und steuerliche Optimierung",
    bucket_id: "phase-pre-transaction", phase_id: "phase-pre-transaction", position: 1,
    in_scope: [
      "Analyse und Bestaetigung der Asset-Deal-Struktur",
      "Definition des Asset-Perimeters (einzubeziehende/auszuschliessende Vermoegenswerte)",
      "Steuerliche Strukturueberlegungen (USt, GrESt, AfA-Step-Up, PPA)",
      "Pruefung der Notwendigkeit einer Kaeufergesellschaft (NewCo/SPV)",
      "Identifikation regulatorischer Genehmigungserfordernisse",
      "Erstellung eines vorlaeufigen Transaktionsfahrplans / Timeline",
      "Erstbewertung der Consent-Anforderungen (Vertraege, Genehmigungen, Lizenzen)"
    ],
    out_of_scope: [
      "Steuerliche Detailgutachten und Tax Modelling",
      "Alternative Strukturen (Share Deal, Verschmelzung, Spaltung)",
      "Finanzierungsstrukturierung und Kreditvertragsverhandlung",
      "Kartellrechtliche Vorab-Einschaetzung (Merger Filing Analysis)",
      "Gruendung der Kaeufergesellschaft (NewCo/SPV)",
      "Foreign Direct Investment (FDI) Screening-Analyse"
    ],
    assumptions: "Asset Deal, 1 Geschaeftsbetrieb, deutsche Jurisdiktion, keine Umwandlung",
    ...pricingEmpty("cap"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-1-3-nda", title: "NDA / Vertraulichkeitsvereinbarung",
    description: "Pruefung, Verhandlung oder Erstellung der Vertraulichkeitsvereinbarung",
    bucket_id: "phase-pre-transaction", phase_id: "phase-pre-transaction", position: 2,
    in_scope: [
      "Pruefung und Verhandlung des NDA (vom Verkaeufer vorgelegt)",
      "Alternativ: Erstellung eines NDA-Entwurfs fuer den Kaeufer",
      "Clean-Team- / Chinese-Wall-Regelungen integrieren",
      "Beratung zu Vertraulichkeitspflichten und Sanktionen"
    ],
    out_of_scope: [
      "Multi-Party NDAs bei Konsortialstrukturen",
      "Separate Datenraum-Nutzungsvereinbarungen",
      "Standstill-Vereinbarungen",
      "NDAs fuer mehrere Jurisdiktionen"
    ],
    assumptions: "Bilaterales NDA, deutsches Recht, Standardkomplexitaet",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },

  // ═══ PHASE 2: LOI / TERM SHEET ═══
  {
    ...wpDefaults, id: "wp-2-1-loi", title: "LOI / Term Sheet Drafting (Asset Deal)",
    description: "LOI mit Asset-Perimeter-Definition, selektiver Schuldenuebernahme und Purchase Price Allocation",
    bucket_id: "phase-loi-term-sheet", phase_id: "phase-loi-term-sheet", position: 0,
    in_scope: [
      "Erstellung oder Pruefung des Letter of Intent / Term Sheet",
      "Definition des Asset-Perimeters (Assets, Liabilities, Contracts, Employees)",
      "Kaufpreismechanik und Purchase Price Allocation (PPA) Grundsaetze",
      "Regelung zur selektiven Schuldenuebernahme (Assumed Liabilities)",
      "Exklusivitaetsklausel verhandeln (Zeitraum, Break Fee)",
      "Regelung zum Betriebsuebergang nach §613a BGB (Mitarbeiteruebernahme)",
      "Meilensteine und DD-Zeitraum festlegen"
    ],
    out_of_scope: [
      "Detaillierte Purchase Price Allocation (steuerliche Optimierung)",
      "Earn-Out-Strukturierung und -Verhandlung",
      "W&I-Versicherungsanbahnung",
      "Konsortialvereinbarung zwischen Co-Investoren",
      "Finanzierungszusagen / Commitment Letter-Pruefung"
    ],
    assumptions: "1 Geschaeftsbetrieb, bilaterale Verhandlung, keine Auktionsstruktur",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-2-2-auction", title: "Prozessbrief / Bieterverfahren",
    description: "Beratung bei strukturierten Auktionsprozessen (nur bei Bieterverfahren)",
    bucket_id: "phase-loi-term-sheet", phase_id: "phase-loi-term-sheet", position: 1,
    in_scope: [
      "Pruefung und Kommentierung des Prozessbriefs des Verkaeufers",
      "Beratung zur Bieterstrategie und taktischem Vorgehen",
      "Erstellung des Indikativangebots (Non-Binding Offer)",
      "Erstellung des verbindlichen Angebots (Binding Offer)"
    ],
    out_of_scope: [
      "Financial Modelling fuer die Angebotserstellung",
      "Koordination mit Co-Investoren oder Finanzierungspartnern"
    ],
    assumptions: "Nur bei Auktionsprozessen. Standardmaessig Out of Scope.",
    ...pricingEmpty("cap"), currency: "EUR",
  },

  // ═══ PHASE 3: DUE DILIGENCE ═══
  {
    ...wpDefaults, id: "wp-3-1-dd-planning", title: "DD-Planung & Koordination",
    description: "Projektmanagement der Due-Diligence-Phase mit Fokus auf Asset-Perimeter",
    bucket_id: "phase-due-diligence", phase_id: "phase-due-diligence", position: 0,
    in_scope: [
      "Erstellung der Due Diligence Request List (Asset-Deal-spezifisch)",
      "Einrichtung und Verwaltung des Datenraum-Zugangs",
      "Koordination der DD-Workstreams (Legal, Tax, Financial)",
      "Regelmaessige Statusberichte und Issue-Tracking",
      "Management Presentation / Expert Session Vorbereitung",
      "Erstellung der vorlaeufigen Asset-/Liability-Liste fuer APA-Anlagen"
    ],
    out_of_scope: [
      "Financial Due Diligence (durch WP-Gesellschaft)",
      "Tax Due Diligence (durch Steuerberater)",
      "Commercial / Market Due Diligence",
      "Technical / IT / Operational Due Diligence",
      "ESG / Sustainability Due Diligence"
    ],
    assumptions: "1 Datenraum, 1 Jurisdiktion, Koordination mit bis zu 3 Beratern",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-3-2-asset-perimeter-dd", title: "Asset-Perimeter & Eigentumsanalyse",
    description: "Pruefung der Rechtsinhaberschaft, Belastungen und Uebertragbarkeit aller zu erwerbenden Vermoegenswerte",
    bucket_id: "phase-due-diligence", phase_id: "phase-due-diligence", position: 1,
    in_scope: [
      "Identifikation und Kategorisierung aller materiellen Vermoegenswerte",
      "Pruefung der Rechtsinhaberschaft (Eigentum, Besitz, Nutzungsrechte)",
      "Belastungen und Sicherungsrechte (Pfandrechte, Sicherungsuebereignung)",
      "Pruefung von Eigentumsvorbehalten Dritter",
      "Leasingvertraege und Mietkaufvereinbarungen",
      "Inventar- und Anlageverzeichnis-Abgleich",
      "Bewertung der Uebertragbarkeit einzelner Assets"
    ],
    out_of_scope: [
      "Technische Bewertung / Wertgutachten einzelner Assets",
      "Bewertung immaterieller Vermoegenswerte (Brand Valuation)",
      "Pruefung auslaendischer Vermoegenswerte",
      "Bestandsaufnahme / Inventur vor Ort"
    ],
    assumptions: "1 Geschaeftsbetrieb, deutsches Recht, kein auslaendisches Vermoegen",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-3-3-contract-dd", title: "Vertragsrechtliche DD & Consent-Analyse",
    description: "Review wesentlicher Vertraege mit Fokus auf Abtretbarkeit, Zustimmungserfordernisse und Novation",
    bucket_id: "phase-due-diligence", phase_id: "phase-due-diligence", position: 2,
    in_scope: [
      "Review wesentlicher Kunden- und Lieferantenvertraege (Top 20 je)",
      "Analyse der Abtretbarkeit und Zustimmungserfordernisse (Consents)",
      "Identifikation nicht abtretbarer Vertraege (Novation erforderlich)",
      "Pruefung von Wettbewerbsverboten und Exklusivitaetsklauseln",
      "Kuendigungsrechte und Laufzeitregelungen bei Inhaberwechsel",
      "Erstellung der Consent-Matrix (Vertrag, Zustimmungspflichtiger, Status)",
      "Zusammenfassung im Contract Review Summary"
    ],
    out_of_scope: [
      "Vollstaendiger Review aller Vertraege unter der Wesentlichkeitsschwelle",
      "Vertragspruefung in anderen Jurisdiktionen / Sprachen",
      "Einholung der Drittpartei-Consents (erfolgt in Closing-Phase)",
      "Nachverhandlung bestehender Vertraege",
      "IT-Lizenzvertrags-Audit und Software-Uebertragbarkeit"
    ],
    assumptions: "Bis zu 120 Material Contracts, Schwelle EUR 25.000 p.a. (niedriger als Share Deal wegen Einzeluebertragung)",
    ...pricingEmpty("cap"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-3-4-employment-dd", title: "Arbeitsrechtliche DD & §613a-Analyse",
    description: "Pruefung der Arbeitsverhaeltnisse mit Schwerpunkt Betriebsuebergang nach §613a BGB",
    bucket_id: "phase-due-diligence", phase_id: "phase-due-diligence", position: 3,
    in_scope: [
      "Pruefung der Anwendbarkeit von §613a BGB (Betriebsuebergang)",
      "Identifikation aller betroffenen Arbeitsverhaeltnisse",
      "Pruefung der Arbeitsvertraege (Muster + individuelle Key Employees)",
      "Analyse der Unterrichtungspflichten nach §613a Abs. 5 BGB",
      "Bewertung des Widerspruchsrechts der Arbeitnehmer (§613a Abs. 6 BGB)",
      "Betriebliche Altersversorgung (bAV) und Pensionsrueckstellungen",
      "Bonusprogramme, Tantiemen und variable Verguetung",
      "Geschaeftsfuehrer-/Leitungsvertraege (nicht von §613a erfasst)"
    ],
    out_of_scope: [
      "Betriebsratsverhandlungen und Interessenausgleich / Sozialplan",
      "Tarifvertragsanalyse und kollektivrechtliche Pruefung",
      "Erstellung der §613a-Unterrichtungsschreiben (erfolgt in Signing-Phase)",
      "Personalabbauplanung und Restrukturierungsberatung",
      "Management Equity Programme (ESOP / VSOP / MIP)",
      "Expat- / Entsendungsvertraege und Immigration"
    ],
    assumptions: "Betriebsuebergang i.S.d. §613a BGB liegt vor, 50-200 Mitarbeiter, kein Betriebsrat",
    ...pricingEmpty("cap"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-3-5-ip-it-dd", title: "IP / IT Due Diligence & Uebertragbarkeit",
    description: "Pruefung der IP-Inhaberschaft und Uebertragbarkeit immaterieller Vermoegenswerte",
    bucket_id: "phase-due-diligence", phase_id: "phase-due-diligence", position: 4,
    in_scope: [
      "Pruefung der Marken-, Patent- und Domainregistrierungen",
      "Analyse der IP-Inhaberschaft und Uebertragbarkeit (Assignment)",
      "Lizenzvertraege und deren Abtretbarkeit",
      "Datenschutz-Compliance (DSGVO) und Datenuebertragung",
      "Pruefung wesentlicher IT-Vertraege und SaaS-Lizenzen auf Uebertragbarkeit",
      "Open-Source-Software-Compliance (Grundpruefung)",
      "Domainnamen und Social-Media-Accounts"
    ],
    out_of_scope: [
      "Freedom-to-Operate-Gutachten (Patent)",
      "Umfassende Cybersecurity Due Diligence",
      "Software-Code-Audit / Technical DD",
      "Datenmigrations-Planung",
      "AI-Compliance-Pruefung (EU AI Act)"
    ],
    assumptions: "Standard-IP-Portfolio, alle IP beim Verkaeufer (nicht bei Dritten)",
    ...pricingEmpty("cap"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-3-6-permits-licenses-dd", title: "Genehmigungen, Lizenzen & Oeffentliches Recht",
    description: "Pruefung der Uebertragbarkeit oeffentlich-rechtlicher Genehmigungen und Lizenzen",
    bucket_id: "phase-due-diligence", phase_id: "phase-due-diligence", position: 5,
    in_scope: [
      "Inventar aller Genehmigungen, Lizenzen und Erlaubnisse",
      "Pruefung der Uebertragbarkeit (personengebunden vs. sachgebunden)",
      "Identifikation neu zu beantragender Genehmigungen",
      "Gewerberechtliche Anforderungen fuer den Kaeufer",
      "Branchenspezifische Regulierung (z.B. BImSchG, Handwerksordnung)",
      "Zeitplan fuer Neubeantragungen und Uebergangsloesungen"
    ],
    out_of_scope: [
      "Beantragung neuer Genehmigungen beim Kaeufer",
      "Umweltrechtliche Detailgutachten",
      "Regulatorische Lobbying-Beratung",
      "Kartellrechtliche Genehmigungspruefung (separates WP)"
    ],
    assumptions: "Deutsches Recht, keine hochregulierte Branche (Pharma, Banken)",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-3-7-real-estate-dd", title: "Immobilienrechtliche DD",
    description: "Pruefung der zu uebertragenden Immobilien (Grunderwerbsteuer-relevant bei Asset Deal)",
    bucket_id: "phase-due-diligence", phase_id: "phase-due-diligence", position: 6,
    in_scope: [
      "Grundbuchauszuege und Belastungen pruefen",
      "Miet- und Pachtvertraege analysieren (Eintritt vs. Neuabschluss)",
      "Grunderwerbsteuer-Analyse (GrESt bei Immobilienuebertragung)",
      "Oeffentlich-rechtliche Beschraenkungen und Baurecht",
      "Altlasten- und Umweltlasten-Ersteinschaetzung",
      "Notarielle Beurkundungserfordernisse fuer Immobilientransfer"
    ],
    out_of_scope: [
      "Technische Gebaeudebewertung / Verkehrswertgutachten",
      "Umweltgutachten (Phase I / Phase II Environmental Site Assessment)",
      "Bewertung von Erbbaurechten",
      "Verhandlung neuer Mietvertraege"
    ],
    assumptions: "Bis zu 3 Immobilien, GrESt-pflichtige Uebertragung. Optional aktivieren.",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-3-8-litigation-compliance-dd", title: "Litigation & Compliance DD",
    description: "Pruefung auf Haftungsrisiken, die trotz Asset-Struktur uebergehen koennten",
    bucket_id: "phase-due-diligence", phase_id: "phase-due-diligence", position: 7,
    in_scope: [
      "Pruefung laufender und drohender Rechtsstreitigkeiten",
      "Analyse produkthaftungsrechtlicher Risiken (Successor Liability)",
      "Umwelthaftung und Altlasten-Risiken bei Standortuebertragung",
      "Compliance-Management-System Grundpruefung",
      "Anti-Korruptions- und Sanctions-Screening",
      "Pruefung bestehender Versicherungspolicen und deren Uebertragbarkeit"
    ],
    out_of_scope: [
      "Forensische Untersuchungen / Internal Investigations",
      "Kartellrechtliche Compliance-Audits",
      "Detaillierte Umweltgutachten und Bodensanierung",
      "Steuerliche Haftungsanalyse (durch Steuerberater)",
      "Geldwaesche-Praevention / AML-Audit"
    ],
    assumptions: "Keine aktiven Gerichtsverfahren, Standard-Compliance-Niveau",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-3-9-dd-report", title: "DD Report & Red Flag Report",
    description: "Erstellung des Legal DD Reports mit Asset-Deal-spezifischen Risiken und Consent-Matrix",
    bucket_id: "phase-due-diligence", phase_id: "phase-due-diligence", position: 8,
    in_scope: [
      "Red Flag Report (Executive Summary der wesentlichen Risiken)",
      "Vollstaendiger Legal Due Diligence Report",
      "Consent-Matrix (alle Zustimmungserfordernisse mit Status)",
      "Risikoklassifizierung (High / Medium / Low)",
      "Asset-Perimeter-Empfehlung (aufzunehmende/auszuschliessende Assets)",
      "Empfehlungen fuer APA-Schutzklauseln",
      "§613a-Risikoanalyse und Empfehlungen"
    ],
    out_of_scope: [
      "Vendor Due Diligence Report",
      "Integrierte DD-Reports (Legal + Financial + Tax)",
      "Laufendes DD-Monitoring nach Report-Erstellung",
      "Investment Committee Presentations"
    ],
    assumptions: "Standardformat, Executive Summary + Detailbericht + Consent-Matrix",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },

  // ═══ PHASE 4: APA-VERHANDLUNG ═══
  {
    ...wpDefaults, id: "wp-4-1-apa-draft", title: "APA Drafting (Erstfassung)",
    description: "Erstellung des Asset Purchase Agreement First Draft auf Kaeuferseite",
    bucket_id: "phase-apa-negotiation", phase_id: "phase-apa-negotiation", position: 0,
    in_scope: [
      "Erstellung des Asset Purchase Agreement (First Draft Kaeuferseite)",
      "Definition Kaufgegenstand (Purchased Assets & Excluded Assets)",
      "Definition uebernommene Verbindlichkeiten (Assumed & Excluded Liabilities)",
      "Kaufpreisbestimmung und Purchase Price Allocation (PPA)",
      "Gewaehrleistungskatalog (Representations & Warranties) – Asset-Deal-spezifisch",
      "Freistellungskatalog (Indemnities) fuer identifizierte DD-Risiken",
      "Haftungsregelungen (Caps, Baskets, De Minimis, Time Limits)",
      "§613a-Regelungen und Arbeitnehmeruebergangsklauseln",
      "Vollzugsvoraussetzungen (Conditions Precedent)",
      "Anlagen: Asset-Liste, Liability-Liste, Consent-Matrix, Mitarbeiterliste"
    ],
    out_of_scope: [
      "Earn-Out-Mechanik und Performance-basierte Kaufpreiskomponenten",
      "W&I-Versicherungskonforme APA-Anpassung",
      "Escrow-Vereinbarung und Treuhandkonto-Setup",
      "Debt/Equity Commitment Letters",
      "Steuerliche PPA-Optimierung (durch Steuerberater)"
    ],
    assumptions: "Asset Deal, deutsches Recht, 1 Geschaeftsbetrieb, keine Earn-Out-Struktur",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-4-2-apa-negotiation", title: "APA-Verhandlung (Markup-Runden)",
    description: "Review der Verkaeufer-Markups, Verhandlung der Gewaehrleistungen, Haftung und Asset-Perimeter",
    bucket_id: "phase-apa-negotiation", phase_id: "phase-apa-negotiation", position: 1,
    in_scope: [
      "Review und Kommentierung der Verkaeufer-Markups",
      "Verhandlung des Asset-Perimeters und der Liability-Abgrenzung",
      "Verhandlung der Gewaehrleistungen und Freistellungen",
      "Purchase Price Allocation Verhandlung",
      "Verhandlung der Haftungsbeschraenkungen",
      "§613a-Klauseln und Mitarbeiter-Uebergangsregelungen",
      "Issues List fuehren und Eskalationsmanagement",
      "Closing Conditions und Pre-Closing Covenants"
    ],
    out_of_scope: [
      "Verhandlungsrunden ueber die 5. Runde hinaus",
      "Mediations- oder Schiedsverfahrensklausel-Verhandlung",
      "Parallel-Verhandlung mit mehreren Verkaeufern",
      "Verhandlungsfuehrung in fremder Jurisdiktion / Sprache"
    ],
    assumptions: "Max. 5 Verhandlungsrunden, bilaterale Verhandlung",
    ...pricingEmpty("cap"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-4-3-schedules", title: "APA-Anlagen & Asset-/Liability-Listen",
    description: "Erstellung und Abstimmung der umfangreichen APA-Anlagen",
    bucket_id: "phase-apa-negotiation", phase_id: "phase-apa-negotiation", position: 2,
    in_scope: [
      "Purchased Assets Schedule (detaillierte Vermoegensaufstellung)",
      "Excluded Assets Schedule (ausgeschlossene Vermoegenswerte)",
      "Assumed Liabilities Schedule (uebernommene Verbindlichkeiten)",
      "Excluded Liabilities Schedule (ausgeschlossene Verbindlichkeiten)",
      "Assigned Contracts Schedule (zu uebertragende Vertraege)",
      "Employee Schedule (uebergehende Mitarbeiter mit Konditionen)",
      "Disclosure Schedules / Garantieanhaenge"
    ],
    out_of_scope: [
      "Erstellung der Disclosure Schedules fuer den Verkaeufer",
      "Inventar-Bewertung und Buchhalterische Abstimmung",
      "Nachtragspruefung (Updated Schedules vor Closing)"
    ],
    assumptions: "Verkaeufer liefert Erstfassungen, Kaeufer reviewt und kommentiert",
    ...pricingEmpty("cap"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-4-4-ancillary", title: "Nebenvereinbarungen (Ancillary Documents)",
    description: "TSA, Non-Compete, IP-Assignments, Mietvertragseintritt und Uebergabevereinbarungen",
    bucket_id: "phase-apa-negotiation", phase_id: "phase-apa-negotiation", position: 3,
    in_scope: [
      "Transitional Services Agreement (TSA) – typisch umfangreicher als bei Share Deal",
      "Wettbewerbsverbot / Non-Compete Agreement",
      "IP Assignment Agreements (Marken, Patente, Domains)",
      "Mietvertragseintritt oder -neuabschluss (Vermieter-Consent)",
      "Arbeitnehmer-Unterrichtungsschreiben nach §613a Abs. 5 BGB (Entwurf)",
      "Uebergabeprotokoll fuer physische Assets"
    ],
    out_of_scope: [
      "Shareholders' Agreement fuer neue Beteiligungsstruktur",
      "Management-Beteiligungsprogramme (MIP / ESOP / VSOP)",
      "Langfristige Supply Agreements mit dem Verkaeufer",
      "IT-Migrationvereinbarungen und Datenmigrationsplanung",
      "Langfristige Beratervertraege fuer Alt-Gesellschafter"
    ],
    assumptions: "Bis zu 7 Nebendokumente (mehr als Share Deal wegen Einzeluebertragung)",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-4-5-wi-insurance", title: "W&I-Versicherung (RWI)",
    description: "Koordination mit Broker/Underwriter und Abstimmung der W&I-Police mit APA",
    bucket_id: "phase-apa-negotiation", phase_id: "phase-apa-negotiation", position: 4,
    in_scope: [
      "Koordination mit W&I-Broker und Underwriter",
      "Abstimmung APA-Gewaehrleistungskatalog mit W&I-Police",
      "Review und Verhandlung der W&I-Polizierung",
      "De-Briefing gegenueber Underwriter",
      "Asset-Deal-spezifische Coverage-Anforderungen klaeren"
    ],
    out_of_scope: [
      "Broker-Auswahl und Beauty Contest",
      "Verhandlung von Excess / Top-Up-Policies",
      "Tax Opinion Letters fuer Steuergarantien"
    ],
    assumptions: "Transaktionsvolumen groesser EUR 20 Mio. Standardmaessig Out of Scope.",
    ...pricingEmpty("cap"), currency: "EUR",
  },

  // ═══ PHASE 5: SIGNING & CONDITIONS ═══
  {
    ...wpDefaults, id: "wp-5-1-signing", title: "Signing Vorbereitung & Vollzug",
    description: "Dokumentenpruefung, Signing-Durchfuehrung, ggf. notarielle Beurkundung fuer Immobilien",
    bucket_id: "phase-signing-conditions", phase_id: "phase-signing-conditions", position: 0,
    in_scope: [
      "Finale Dokumentenpruefung und Signing Checklist",
      "Notarielle Beurkundung (nur bei Immobilien- oder GmbH-Anteilsuebertragung im Asset-Paket)",
      "Signature Pages und Vollmachten vorbereiten",
      "Signing-Protokoll und Dokumentenverteilung",
      "Condition Precedent Tracking einrichten",
      "§613a-Unterrichtungsschreiben finalisieren und Versand koordinieren"
    ],
    out_of_scope: [
      "Signing in mehreren Jurisdiktionen",
      "Apostille- und Legalisierungsverfahren",
      "Mitarbeiter-Informationsveranstaltungen durchfuehren"
    ],
    assumptions: "1 Signing-Termin, Notar nur bei Immobilien im Asset-Perimeter",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-5-2-consent-management", title: "Consent Management & Drittpartei-Zustimmungen",
    description: "Systematische Einholung aller erforderlichen Drittpartei-Zustimmungen",
    bucket_id: "phase-signing-conditions", phase_id: "phase-signing-conditions", position: 1,
    in_scope: [
      "Consent-Matrix aktualisieren und priorisieren",
      "Entwurf der Consent-Anfragen an Vertragspartner",
      "Koordination der Consent-Einholung mit Verkaeufer",
      "Tracking und Eskalation ausstehender Consents",
      "Beratung zu Alternativloesungen bei verweigerten Consents",
      "Vermieter-Zustimmungen fuer Mietvertragseintritt"
    ],
    out_of_scope: [
      "Direkte Verhandlung mit Drittparteien im Namen des Verkaeufers",
      "Neuverhandlung der kommerziellen Konditionen bestehender Vertraege",
      "Beantragung oeffentlich-rechtlicher Genehmigungen"
    ],
    assumptions: "20-40 Consent-Anfragen, Verkaeufer kooperiert aktiv",
    ...pricingEmpty("cap"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-5-3-merger-control", title: "Kartellrechtliche Fusionskontrolle",
    description: "Merger Filing Vorbereitung und Einreichung beim Bundeskartellamt",
    bucket_id: "phase-signing-conditions", phase_id: "phase-signing-conditions", position: 2,
    in_scope: [
      "Merger Filing Vorbereitung und Einreichung",
      "Formularvorbereitung und Marktabgrenzung",
      "Korrespondenz mit der Kartellbehoerde",
      "Freigabe-Monitoring und Fristenmanagement"
    ],
    out_of_scope: [
      "Phase-II-Verfahren und Remedy-Verhandlung",
      "Multi-Jurisdictional Filings (EU, auslaendische Behoerden)",
      "Foreign Subsidy Regulation (FSR) Anmeldung",
      "FDI / Investitionspruefung (AWV-Pruefung)"
    ],
    assumptions: "BKartA Phase I. Standardmaessig Out of Scope.",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-5-4-pre-closing", title: "Pre-Closing Covenants Monitoring",
    description: "Ueberwachung der Interim-Pflichten und Vorbereitung der Asset-Uebergabe",
    bucket_id: "phase-signing-conditions", phase_id: "phase-signing-conditions", position: 3,
    in_scope: [
      "Ueberwachung der Ordinary Course of Business Covenants",
      "Monitoring der Closing Conditions inkl. Consent-Status",
      "Pruefung der §613a-Widerspruchsfrist (1 Monat nach Unterrichtung)",
      "Beratung bei wesentlichen Geschaeftsvorfaellen im Interim",
      "Vorbereitung der Asset-Uebergabeplanung"
    ],
    out_of_scope: [
      "Operative Interimssteuerung des Geschaeftsbetriebs",
      "MAC-Analyse und Ruecktrittsberatung",
      "IT-Migrationsplanung und -durchfuehrung"
    ],
    assumptions: "Interim-Periode 4-10 Wochen (laenger als Share Deal wegen Consents)",
    ...pricingEmpty("aufwand"), currency: "EUR",
  },

  // ═══ PHASE 6: CLOSING & POST-CLOSING ═══
  {
    ...wpDefaults, id: "wp-6-1-closing", title: "Closing Mechanics & Asset-Uebertragung",
    description: "Vollzug der Einzeluebertragungen, Kaufpreiszahlung und Uebergabeprotokoll",
    bucket_id: "phase-closing-post", phase_id: "phase-closing-post", position: 0,
    in_scope: [
      "Erstellung der Closing Agenda und Closing Checklist",
      "Pruefung der Closing Conditions Erfuellung (CP Satisfaction)",
      "Koordination der Kaufpreiszahlung / Funds Flow",
      "Vollzug der Einzeluebertragungen (Asset Transfers)",
      "Grundbuchliche Umschreibung (bei Immobilien)",
      "Marken-/Patent-Umschreibung beim DPMA/EPA",
      "Austausch der Closing Deliverables",
      "Uebergabeprotokoll fuer physische Vermoegenswerte",
      "Handelsregisteranmeldungen (falls Firma uebertragen wird)",
      "Closing Binder / Bible zusammenstellen"
    ],
    out_of_scope: [
      "Escrow-Einrichtung und Treuhandabwicklung",
      "Multi-Jurisdictional Closing",
      "Physische Inventur und Bestandsaufnahme am Closing-Tag",
      "IT-System-Migration und Datenuebergabe"
    ],
    assumptions: "Simultanes Closing, 1 Jurisdiktion, physische Uebergabe separat koordiniert",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-6-2-ppa", title: "Post-Closing Kaufpreisanpassung & PPA",
    description: "Completion Statement, Working Capital True-Up und finale Purchase Price Allocation",
    bucket_id: "phase-closing-post", phase_id: "phase-closing-post", position: 1,
    in_scope: [
      "Pruefung des Completion Statement / Closing Accounts",
      "Working Capital True-Up Berechnung und Abstimmung",
      "Beratung bei Meinungsverschiedenheiten ueber Inventarbewertung",
      "Koordination mit Wirtschaftspruefer bei Streitigkeiten",
      "Expert Determination Verfahren begleiten"
    ],
    out_of_scope: [
      "Schiedsverfahren ueber Purchase Price Adjustments",
      "Earn-Out-Berechnung und -Streitigkeiten",
      "Steuerliche PPA-Optimierung und Abschreibungsplanung",
      "Accounting-Beratung zur Completion Statement"
    ],
    assumptions: "Closing Accounts Mechanik, 60-90 Tage. Standardmaessig Out of Scope.",
    ...pricingEmpty("cap"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-6-3-post-closing-integration", title: "Post-Closing Rechtsintegration",
    description: "Gesellschaftsrechtliche Integration, Vertragsumstellungen und Behoerdenanmeldungen",
    bucket_id: "phase-closing-post", phase_id: "phase-closing-post", position: 2,
    in_scope: [
      "Gewerbeanmeldung und -ummeldung beim Kaeufer",
      "Beantragung neuer Genehmigungen und Lizenzen",
      "Umstellung von Versicherungspolicen",
      "Nachtraeglich einzuholende Consents abarbeiten",
      "Firmierung und Geschaeftsbezeichnung aktualisieren"
    ],
    out_of_scope: [
      "Operative Integration Planning (PMI)",
      "IT-System-Integration und Datenmigration",
      "HR-Integration und Organisationsaufbau",
      "Restrukturierung und Personalabbau",
      "Regulatorische Genehmigungen in anderen Jurisdiktionen"
    ],
    assumptions: "Grundlegende Rechtsintegration. Standardmaessig Out of Scope.",
    ...pricingEmpty("aufwand"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-6-4-warranty", title: "Gewaehrleistungsmanagement",
    description: "Monitoring von Gewaehrleistungsfristen und Geltendmachung von Anspruechen",
    bucket_id: "phase-closing-post", phase_id: "phase-closing-post", position: 3,
    in_scope: [
      "Monitoring der Gewaehrleistungsfristen und Verjaehrung",
      "Beratung bei Garantieverletzungen und Anspruechen",
      "Freistellungsansprueche geltend machen (insb. Successor Liability)",
      "Koordination mit W&I-Versicherer (falls vorhanden)",
      "Pruefung nachtraeglich entdeckter Verbindlichkeiten (Excluded Liabilities)"
    ],
    out_of_scope: [
      "Gerichtliche Durchsetzung von Gewaehrleistungsanspruechen",
      "Schiedsverfahren / Mediation",
      "Post-Closing Disputes und Litigation",
      "Produkthaftungsklagen gegen den Kaeufer als Rechtsnachfolger"
    ],
    assumptions: "Gewaehrleistungsfrist 18-24 Monate. Standardmaessig Out of Scope, Retainer empfohlen.",
    ...pricingEmpty("aufwand"), currency: "EUR",
  },
];

export const MA_ASSET_DEAL_TEMPLATE: TemplateData = { buckets, workPackages };

export const MA_ASSET_DEAL_META = {
  name: "M&A Buy-Side Asset Deal (Standard)",
  description: "Standardvorgehensmodell fuer M&A-Mandate auf der Kaeuferseite bei Asset-Deal-Transaktionen. 6 Phasen, 28 Arbeitspakete mit Asset-Perimeter, §613a-Analyse, Consent-Management und Einzeluebertragungsmechanik.",
  mandate_type: "ma" as const
};
