/**
 * M&A Sell-Side Share Deal - Standard Template Seed Data
 * 
 * Sell-Side differs fundamentally from Buy-Side:
 * - Vendor DD statt Buyer DD
 * - Datenraum-Aufbau und -Management (Verkaeufer steuert)
 * - Prozessbrief und Auktionsregeln (Verkaeufer definiert)
 * - SPA-Review statt SPA-Drafting (Kaeufer legt vor)
 * - Disclosure Schedules ERSTELLEN statt pruefen
 * - Gewaehrleistungen MINIMIEREN statt maximieren
 * - Escrow-/Holdback-Minimierung und Release-Management
 * - Gewaehrleistungsverteidigung statt -durchsetzung
 * 
 * Compatible with: matter_templates.phases JSONB, WorkPackageService, TemplateWorkflowBoard
 */

import { TemplateData } from '@/types/workpackage';

export const MA_SELLSIDE_SHARE_DEAL_TEMPLATE: TemplateData = {
  "buckets": [
    {
      "id": "phase-pre-transaction",
      "title": "Pre-Transaction & Exit-Strategie",
      "position": 0,
      "color": "bg-slate-100 border-slate-300"
    },
    {
      "id": "phase-preparation",
      "title": "Vorbereitung & Marketing",
      "position": 1,
      "color": "bg-emerald-100 border-emerald-300"
    },
    {
      "id": "phase-bidding-dd",
      "title": "Bieterverfahren & Buyer DD",
      "position": 2,
      "color": "bg-amber-100 border-amber-300"
    },
    {
      "id": "phase-spa-negotiation",
      "title": "SPA-Verhandlung (Sell-Side)",
      "position": 3,
      "color": "bg-purple-100 border-purple-300"
    },
    {
      "id": "phase-signing-conditions",
      "title": "Signing & Conditions",
      "position": 4,
      "color": "bg-yellow-100 border-yellow-300"
    },
    {
      "id": "phase-closing-post",
      "title": "Closing & Post-Closing",
      "position": 5,
      "color": "bg-teal-100 border-teal-300"
    }
  ],
  "workPackages": [
    {
      "id": "wp-1-1-engagement",
      "title": "Engagement & Conflict Check",
      "description": "Mandatsannahme und Conflict-Pruefung auf Verkaeuferseite",
      "bucket_id": "phase-pre-transaction",
      "phase_id": "phase-pre-transaction",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Mandatsvereinbarung / Engagement Letter erstellen",
        "Conflict-of-Interest-Pruefung (kanzleiintern)",
        "KYC / Anti-Money-Laundering-Pruefung des Mandanten",
        "Erstbesprechung und Erfassung der Exit-Ziele",
        "Festlegung des internen Deal-Teams und Verantwortlichkeiten",
        "Abstimmung mit M&A-Berater / Investment Bank (falls mandatiert)"
      ],
      "out_of_scope": [
        "Suche und Auswahl des M&A-Beraters / Investment Bank",
        "Unternehmensbewertung / Valuation",
        "Kaeufer-Screening und Long List-Erstellung",
        "Financial Modelling"
      ],
      "questions": [],
      "assumptions": "1 Zielgesellschaft (Verkaeufer), 1 Jurisdiktion",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": {
        "currency": "EUR",
        "hourly_rates": {},
        "total_amount": null,
        "cap_amount": null
      }
    },
    {
      "id": "wp-1-2-exit-structuring",
      "title": "Exit-Strukturierung & Steueroptimierung",
      "description": "Sell-Side-Strukturanalyse: Share Deal, Holding-Struktur, steuerliche Exit-Optimierung",
      "bucket_id": "phase-pre-transaction",
      "phase_id": "phase-pre-transaction",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Analyse und Bestaetigung der Share-Deal-Struktur (Sell-Side)",
        "Steuerliche Exit-Optimierung (Veraeusserungsgewinn, Holdingprivileg, 8b KStG)",
        "Pruefung gesellschaftsrechtlicher Zustimmungserfordernisse (Gesellschafterbeschluss, Vorkaufsrechte)",
        "Pruefung bestehender Gesellschaftervereinbarungen auf Verkaufsbeschraenkungen",
        "Tag-Along / Drag-Along Klauseln analysieren",
        "Identifikation regulatorischer Genehmigungserfordernisse",
        "Vorlaeufiger Transaktionsfahrplan / Timeline"
      ],
      "out_of_scope": [
        "Steuerliche Detailgutachten und Tax Modelling",
        "Umwandlungsrechtliche Vorab-Massnahmen (Pre-Sale Restructuring)",
        "Finanzierungsberatung fuer Kaeufer",
        "Unternehmensbewertung",
        "Alternative Exit-Optionen (IPO, Management Buyout)"
      ],
      "questions": [],
      "assumptions": "Share Deal Sell-Side, 1 GmbH, deutsche Jurisdiktion",
      "pricing_type": "cap",
      "fee_model": "Cap",
      "currency": "EUR",
      "pricing_details": {
        "currency": "EUR",
        "hourly_rates": {},
        "total_amount": null,
        "cap_amount": null
      }
    },
    {
      "id": "wp-1-3-nda-template",
      "title": "NDA-Template & Vertraulichkeitskonzept",
      "description": "Erstellung des Verkaeufer-NDAs fuer potenzielle Kaeufer",
      "bucket_id": "phase-pre-transaction",
      "phase_id": "phase-pre-transaction",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Erstellung des Standard-NDA-Templates fuer Bieter",
        "Vertraulichkeitskonzept (Stufen: Teaser, CIM, Datenraum)",
        "Clean-Team- / Chinese-Wall-Regelungen",
        "Standstill-Klauseln (falls gewuenscht)",
        "Non-Solicitation-Klauseln (Abwerbeverbot Mitarbeiter/Kunden)"
      ],
      "out_of_scope": [
        "Individuelle NDA-Verhandlung mit jedem Bieter",
        "Multi-Jurisdictional NDAs",
        "Separate Datenraum-Nutzungsvereinbarungen"
      ],
      "questions": [],
      "assumptions": "Standard-NDA, deutsches Recht, 5-10 potenzielle Bieter",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": {
        "currency": "EUR",
        "hourly_rates": {},
        "total_amount": null,
        "cap_amount": null
      }
    },
    {
      "id": "wp-2-1-vdd",
      "title": "Vendor Legal Due Diligence (VDD)",
      "description": "Sell-Side-Rechts-DD zur Identifikation und proaktiven Adressierung von Risiken",
      "bucket_id": "phase-preparation",
      "phase_id": "phase-preparation",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Durchfuehrung der Vendor Legal Due Diligence",
        "Gesellschaftsrechtliche Pruefung (Satzung, Beschluesse, Beteiligungen)",
        "Pruefung wesentlicher Vertraege (Top 20 Kunden/Lieferanten)",
        "Arbeitsrechtliche Pruefung (Arbeitsvertraege, bAV, GF-Vertraege)",
        "IP-/IT-Pruefung (Marken, Patente, Lizenzen, DSGVO)",
        "Pruefung laufender/drohender Rechtsstreitigkeiten",
        "Erstellung des Vendor Legal Due Diligence Reports"
      ],
      "out_of_scope": [
        "Financial Vendor DD (durch WP-Gesellschaft)",
        "Tax Vendor DD (durch Steuerberater)",
        "Commercial / Market DD",
        "Proaktive Bereinigung identifizierter Risiken (Pre-Sale Clean-Up)",
        "Reliance Letter fuer Kaeufer"
      ],
      "questions": [],
      "assumptions": "1 Target-GmbH, keine Toechter, Standardkomplexitaet",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": {
        "currency": "EUR",
        "hourly_rates": {},
        "total_amount": null,
        "cap_amount": null
      }
    },
    {
      "id": "wp-2-2-dataroom",
      "title": "Datenraum-Aufbau & -Management",
      "description": "Strukturierung, Befuellung und laufende Verwaltung des virtuellen Datenraums",
      "bucket_id": "phase-preparation",
      "phase_id": "phase-preparation",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Datenraum-Struktur definieren (Index erstellen)",
        "Koordination der Dokumentenbeschaffung mit Mandant",
        "Qualitaetspruefung und Schwaerzung sensibler Daten (Redaction)",
        "Rechtliche Pruefung der Vollstaendigkeit",
        "Zugangsverwaltung und Berechtigungskonzept (gestuft nach Bieterrunde)",
        "Laufende Aktualisierung waehrend des Prozesses"
      ],
      "out_of_scope": [
        "Technische Einrichtung des VDR-Providers (Intralinks, Datasite etc.)",
        "Financial und Tax Dokumente zusammenstellen",
        "Operative Dokumente und KPIs aufbereiten"
      ],
      "questions": [],
      "assumptions": "1 virtueller Datenraum, 500-2.000 Dokumente",
      "pricing_type": "cap",
      "fee_model": "Cap",
      "currency": "EUR",
      "pricing_details": {
        "currency": "EUR",
        "hourly_rates": {},
        "total_amount": null,
        "cap_amount": null
      }
    },
    {
      "id": "wp-2-3-cim-legal",
      "title": "Rechtliche Pruefung CIM / Information Memorandum",
      "description": "Pruefung der rechtlichen Aspekte des Confidential Information Memorandum",
      "bucket_id": "phase-preparation",
      "phase_id": "phase-preparation",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Rechtliche Pruefung des CIM auf Haftungsrisiken (Prospekthaftung analog)",
        "Pruefung der Disclaimer und Haftungsbeschraenkungen",
        "Sicherstellung der Konsistenz mit VDD-Erkenntnissen",
        "Beratung zu wettbewerbssensiblen Informationen (Kartellrecht)",
        "Pruefung der Vereinbarkeit mit bestehenden Vertraulichkeitspflichten"
      ],
      "out_of_scope": [
        "Erstellung des CIM (durch M&A-Berater)",
        "Financial Model und Bewertungsunterlagen",
        "Erstellung des Teasers",
        "Markt- und Wettbewerbsanalyse"
      ],
      "questions": [],
      "assumptions": "CIM wird von M&A-Berater erstellt, rechtliche Pruefung durch Kanzlei",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": {
        "currency": "EUR",
        "hourly_rates": {},
        "total_amount": null,
        "cap_amount": null
      }
    },
    {
      "id": "wp-2-4-process-letter",
      "title": "Prozessbrief & Verfahrensregeln",
      "description": "Erstellung des Prozessbriefs und Definition der Auktionsregeln",
      "bucket_id": "phase-preparation",
      "phase_id": "phase-preparation",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Erstellung des Prozessbriefs (Process Letter) mit Zeitplan",
        "Definition der Bieterrunden (Indikativ, Verbindlich)",
        "Festlegung der Bewertungsparameter und Zuschlagskriterien",
        "Regelungen zur Exklusivitaet und Bindung der Angebote",
        "Management-Presentation-Format und -Regeln",
        "Q&A-Prozess und Expert-Session-Regelungen"
      ],
      "out_of_scope": [
        "Kaeufer-Ansprache und Long List Management (durch M&A-Berater)",
        "Erstellung der Bieter-Praesentation",
        "Bewertung der eingehenden Angebote (Financial)"
      ],
      "questions": [],
      "assumptions": "Strukturiertes Bieterverfahren, 3-8 Bieter. Bei bilateralem Deal reduzierter Scope.",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": {
        "currency": "EUR",
        "hourly_rates": {},
        "total_amount": null,
        "cap_amount": null
      }
    },
    {
      "id": "wp-3-1-loi-evaluation",
      "title": "LOI-Bewertung & Bieterauswahl",
      "description": "Rechtliche Analyse und Vergleich der eingegangenen LOIs / Indikativangebote",
      "bucket_id": "phase-bidding-dd",
      "phase_id": "phase-bidding-dd",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Rechtliche Analyse der eingehenden LOIs / Term Sheets",
        "Vergleichsmatrix der Angebote (rechtliche Konditionen)",
        "Bewertung der Kaufpreismechanik und Zahlungsbedingungen",
        "Analyse der vorgeschlagenen Vollzugsbedingungen",
        "Bewertung der Finanzierungssicherheit (Certainty of Funds)",
        "Empfehlung zur Shortlist / Bieterauswahl"
      ],
      "out_of_scope": [
        "Financial Bewertung der Angebote (durch M&A-Berater)",
        "Strategische Bewertung der Kaeufer (Strategic Fit)",
        "Verhandlung der LOIs mit einzelnen Bietern",
        "Reference Checks der Bieter"
      ],
      "questions": [],
      "assumptions": "3-8 LOIs in Indikativrunde, 2-3 in Finalrunde",
      "pricing_type": "cap",
      "fee_model": "Cap",
      "currency": "EUR",
      "pricing_details": {
        "currency": "EUR",
        "hourly_rates": {},
        "total_amount": null,
        "cap_amount": null
      }
    },
    {
      "id": "wp-3-2-dd-management",
      "title": "DD-Begleitung & Q&A-Management",
      "description": "Steuerung der Buyer Due Diligence aus Verkaeufer-Perspektive",
      "bucket_id": "phase-bidding-dd",
      "phase_id": "phase-bidding-dd",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Koordination des Buyer-DD-Prozesses (Sell-Side DD Management)",
        "Q&A-Management: Pruefung und Freigabe der Antworten auf Kaeufer-Fragen",
        "Schutz vertraulicher Informationen (Need-to-Know-Prinzip)",
        "Koordination mit internem Management fuer DD-Antworten",
        "Monitoring der Datenraum-Aktivitaeten (wer sieht was)",
        "Eskalation kritischer Informationsanfragen"
      ],
      "out_of_scope": [
        "Beantwortung fachlicher DD-Fragen (durch Management/CFO)",
        "Financial und Tax DD-Begleitung",
        "Operative Expert Sessions durchfuehren",
        "Erstellung zusaetzlicher DD-Materialien"
      ],
      "questions": [],
      "assumptions": "2-3 Bieter in Finalrunde, 4-8 Wochen DD-Phase",
      "pricing_type": "cap",
      "fee_model": "Cap",
      "currency": "EUR",
      "pricing_details": {
        "currency": "EUR",
        "hourly_rates": {},
        "total_amount": null,
        "cap_amount": null
      }
    },
    {
      "id": "wp-3-3-mgmt-presentations",
      "title": "Management Presentations & Expert Sessions",
      "description": "Vorbereitung und Begleitung der Management-Praesentationen",
      "bucket_id": "phase-bidding-dd",
      "phase_id": "phase-bidding-dd",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Rechtliche Vorbereitung der Management Presentations",
        "Schulung des Managements zu rechtlichen Do's und Don'ts",
        "Begleitung der Praesentationstermine",
        "Pruefung der praesentationsbezogenen Materialien auf rechtliche Risiken",
        "Protokollierung rechtlich relevanter Aussagen"
      ],
      "out_of_scope": [
        "Erstellung der Praesentation selbst (durch Management/M&A-Berater)",
        "Financial Q&A und Modell-Diskussion",
        "Standortbesichtigungen organisieren"
      ],
      "questions": [],
      "assumptions": "2-4 Management Presentations",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": {
        "currency": "EUR",
        "hourly_rates": {},
        "total_amount": null,
        "cap_amount": null
      }
    },
    {
      "id": "wp-3-4-binding-offers",
      "title": "Verbindliche Angebote & Verhandlungsstrategie",
      "description": "Analyse der Binding Offers und Entwicklung der Verhandlungsstrategie",
      "bucket_id": "phase-bidding-dd",
      "phase_id": "phase-bidding-dd",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Rechtliche Analyse der verbindlichen Angebote (Binding Offers)",
        "Vergleich der SPA-Markup-Positionen der Bieter",
        "Bewertung der Gewaehrleistungs- und Freistellungsangebote",
        "Analyse der vorgeschlagenen Closing-Mechanik",
        "Bewertung der W&I-Versicherungsbereitschaft der Bieter",
        "Empfehlung zur Kaeuferauswahl (rechtliche Perspektive)",
        "Verhandlungsstrategie entwickeln (Sell-Side Positioning)"
      ],
      "out_of_scope": [
        "Financial Bewertung und Ranking (durch M&A-Berater)",
        "Verhandlung mit Finanzierungsbanken der Bieter",
        "Strategische Kaeuferauswahl (Board-Entscheidung)"
      ],
      "questions": [],
      "assumptions": "2-3 Binding Offers",
      "pricing_type": "cap",
      "fee_model": "Cap",
      "currency": "EUR",
      "pricing_details": {
        "currency": "EUR",
        "hourly_rates": {},
        "total_amount": null,
        "cap_amount": null
      }
    },
    {
      "id": "wp-4-1-spa-review",
      "title": "SPA-Review & Kommentierung (Sell-Side)",
      "description": "Pruefung und Kommentierung des vom Kaeufer vorgelegten SPA-Entwurfs",
      "bucket_id": "phase-spa-negotiation",
      "phase_id": "phase-spa-negotiation",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Pruefung des Kaeufer-SPA-Entwurfs (First Draft Review)",
        "Erstellung des Sell-Side Markups / Kommentierung",
        "Minimierung des Gewaehrleistungskatalogs (Scope und Dauer)",
        "Maximierung der Haftungsbeschraenkungen (Caps, De Minimis, Baskets)",
        "Pruefung und Einschraenkung der Freistellungskatalog-Forderungen",
        "Optimierung der Kaufpreismechanik aus Verkaeufer-Sicht",
        "Vollzugsvoraussetzungen eng definieren (minimale CPs)",
        "MAC-Klausel einschraenken oder ausschliessen"
      ],
      "out_of_scope": [
        "Erstellung eines Sell-Side SPA-Drafts (bei Verkaeufer-gefuehrtem Prozess)",
        "Earn-Out-Strukturierung und -Verhandlung",
        "Escrow-Vereinbarung und Treuhandkonto-Setup",
        "Tax Indemnity Verhandlung (durch Steuerberater)"
      ],
      "questions": [],
      "assumptions": "Kaeufer legt First Draft vor, Sell-Side reviewt und kommentiert",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": {
        "currency": "EUR",
        "hourly_rates": {},
        "total_amount": null,
        "cap_amount": null
      }
    },
    {
      "id": "wp-4-2-spa-negotiation",
      "title": "SPA-Verhandlung (Markup-Runden)",
      "description": "Verhandlung aus Verkaeufer-Perspektive: Haftung minimieren, Clean Exit sichern",
      "bucket_id": "phase-spa-negotiation",
      "phase_id": "phase-spa-negotiation",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Fuehrung der Verhandlung aus Sell-Side-Perspektive",
        "Verhandlung der Gewaehrleistungen (Einschraenkung Scope/Dauer/Hoehe)",
        "Verhandlung der Haftungsbeschraenkungen (Caps, Time Limits)",
        "Seller's Knowledge Qualifier durchsetzen",
        "Verhandlung der Kaufpreismechanik (Locked Box bevorzugt)",
        "Verhandlung Non-Compete / Non-Solicitation (Dauer und Umfang minimieren)",
        "Issues List fuehren und Eskalationsmanagement",
        "Closing Conditions und Interim Covenants verhandeln"
      ],
      "out_of_scope": [
        "Verhandlungsrunden ueber die 5. Runde hinaus",
        "Mediations- oder Schiedsklausel-Verhandlung",
        "Parallel-Verhandlung mit mehreren Kaeufern (nach Exklusivitaet)",
        "Verhandlungsfuehrung in fremder Jurisdiktion / Sprache"
      ],
      "questions": [],
      "assumptions": "Max. 5 Verhandlungsrunden, nach Exklusivitaetsvergabe bilateral",
      "pricing_type": "cap",
      "fee_model": "Cap",
      "currency": "EUR",
      "pricing_details": {
        "currency": "EUR",
        "hourly_rates": {},
        "total_amount": null,
        "cap_amount": null
      }
    },
    {
      "id": "wp-4-3-disclosure-schedules",
      "title": "Disclosure Schedules erstellen",
      "description": "Erstellung der Garantieanhaenge zur Absicherung des Verkaeufers",
      "bucket_id": "phase-spa-negotiation",
      "phase_id": "phase-spa-negotiation",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Erstellung der Disclosure Schedules (Sell-Side Kernleistung)",
        "Systematische Offenlegung aller bekannten Sachverhalte",
        "Abgleich mit VDD-Erkenntnissen und DD-Q&A-Protokollen",
        "Maximierung des Disclosure-Umfangs (Verkaeufer-Schutz)",
        "Koordination mit Management fuer vollstaendige Erfassung",
        "Pruefung auf Konsistenz mit SPA-Gewaehrleistungen"
      ],
      "out_of_scope": [
        "Nachtragspruefung (Updated Disclosures vor Closing)",
        "Financial Disclosures (durch CFO/Steuerberater)",
        "Erstellung von Data Room Indices als Referenz"
      ],
      "questions": [],
      "assumptions": "Verkaeufer erstellt Disclosure Schedules (umgekehrt zum Buy-Side-Prozess)",
      "pricing_type": "cap",
      "fee_model": "Cap",
      "currency": "EUR",
      "pricing_details": {
        "currency": "EUR",
        "hourly_rates": {},
        "total_amount": null,
        "cap_amount": null
      }
    },
    {
      "id": "wp-4-4-ancillary",
      "title": "Nebenvereinbarungen (Sell-Side Perspektive)",
      "description": "Non-Compete, TSA, GF-Regelungen aus Verkaeufer-Sicht",
      "bucket_id": "phase-spa-negotiation",
      "phase_id": "phase-spa-negotiation",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Non-Compete / Non-Solicitation (Dauer und Umfang minimieren)",
        "Transitional Services Agreement (Verkaeufer als Dienstleister)",
        "Geschaeftsfuehrer-Fortfuehrung oder Abfindungsregelung",
        "Gesellschafterbeschluesse zur Anteilsuebertragung vorbereiten",
        "Notarielle Beurkundungsvorbereitung (GmbH-Anteile)",
        "Escrow-/Holdback-Vereinbarung (Betrag und Laufzeit minimieren)"
      ],
      "out_of_scope": [
        "Management-Beteiligungsprogramme fuer Kaeufer (MIP/ESOP)",
        "Shareholders' Agreement (bei Teilverkauf/Rueckbeteiligung)",
        "Rueckbeteiligungs-/Rollover-Vereinbarung",
        "Langfristige Beratervertraege fuer abgehende Gesellschafter"
      ],
      "questions": [],
      "assumptions": "Bis zu 5 Nebendokumente, Clean-Exit-Fokus",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": {
        "currency": "EUR",
        "hourly_rates": {},
        "total_amount": null,
        "cap_amount": null
      }
    },
    {
      "id": "wp-4-5-wi-insurance",
      "title": "W&I-Versicherung (Sell-Side / Seller-Flip)",
      "description": "Begleitung der W&I-Versicherung aus Verkaeufer-Perspektive",
      "bucket_id": "phase-spa-negotiation",
      "phase_id": "phase-spa-negotiation",
      "position": 4,
      "status": "open",
      "in_scope": [
        "Abstimmung mit W&I-Broker des Kaeufers",
        "Sicherstellung der Konsistenz SPA-Gewaehrleistungen mit W&I-Police",
        "Pruefung der W&I-bedingten SPA-Anpassungen (Seller-Flip)",
        "Beratung zur Haftungsreduzierung durch W&I (Liability Cap Reduction)",
        "Seller-spezifische Ausnahmen und Carve-Outs pruefen"
      ],
      "out_of_scope": [
        "Auswahl und Beauftragung des W&I-Brokers (Kaeufer-seitig)",
        "Verhandlung der Praemie (Kaeufer-Angelegenheit)",
        "Seller-Side W&I-Police (Sell-Buy-Versicherung)"
      ],
      "questions": [],
      "assumptions": "Kaeufer arrangiert W&I, Verkaeufer begleitet. Optional.",
      "pricing_type": "cap",
      "fee_model": "Cap",
      "currency": "EUR",
      "pricing_details": {
        "currency": "EUR",
        "hourly_rates": {},
        "total_amount": null,
        "cap_amount": null
      }
    },
    {
      "id": "wp-5-1-signing",
      "title": "Signing Vorbereitung & Vollzug",
      "description": "Vorbereitung und Durchfuehrung des Signings aus Verkaeufer-Perspektive",
      "bucket_id": "phase-signing-conditions",
      "phase_id": "phase-signing-conditions",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Finale Dokumentenpruefung und Signing Checklist",
        "Gesellschafterbeschluesse zur Genehmigung des Verkaufs einholen",
        "Koordination des Beurkundungstermins (Notar fuer GmbH-Anteile)",
        "Vorkaufsrechte ausschliessen oder Verzicht einholen",
        "Signature Pages und Vollmachten vorbereiten",
        "Signing-Protokoll und Dokumentenverteilung"
      ],
      "out_of_scope": [
        "Signing in mehreren Jurisdiktionen",
        "Apostille- und Legalisierungsverfahren",
        "Gesellschafterversammlung mit streitigem Beschluss"
      ],
      "questions": [],
      "assumptions": "Beurkundung vor deutschem Notar, 1 Signing-Termin, einvernehmlicher Gesellschafterbeschluss",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": {
        "currency": "EUR",
        "hourly_rates": {},
        "total_amount": null,
        "cap_amount": null
      }
    },
    {
      "id": "wp-5-2-regulatory",
      "title": "Regulatorische Genehmigungen (Sell-Side Mitwirkung)",
      "description": "Unterstuetzung des Kaeufers bei Fusionskontrolle und regulatorischen Verfahren",
      "bucket_id": "phase-signing-conditions",
      "phase_id": "phase-signing-conditions",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Mitwirkung an Merger-Filing-Unterlagen (Sell-Side Informationen)",
        "Bereitstellung kartellrechtlich relevanter Marktdaten",
        "Korrespondenz mit Kartellbehoerde (Sell-Side Verpflichtungen)",
        "Mitwirkung bei FDI/AWV-Pruefung (falls erforderlich)",
        "Monitoring regulatorischer Fristen"
      ],
      "out_of_scope": [
        "Einreichung des Merger Filings (Kaeufer-Verantwortung)",
        "Phase-II-Verfahren und Remedy-Verhandlung",
        "FDI-Anmeldung (Kaeufer-Verantwortung)"
      ],
      "questions": [],
      "assumptions": "Kaeufer fuehrt regulatorische Verfahren, Verkaeufer wirkt mit. Optional.",
      "pricing_type": "aufwand",
      "fee_model": "Aufwand",
      "currency": "EUR",
      "pricing_details": {
        "currency": "EUR",
        "hourly_rates": {},
        "total_amount": null,
        "cap_amount": null
      }
    },
    {
      "id": "wp-5-3-pre-closing",
      "title": "Pre-Closing Covenants & Interim-Management",
      "description": "Einhaltung der Interim-Pflichten aus Verkaeufer-Sicht",
      "bucket_id": "phase-signing-conditions",
      "phase_id": "phase-signing-conditions",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Beratung zur Einhaltung der Ordinary Course of Business Covenants",
        "Pruefung von Zustimmungserfordernissen bei wesentlichen Geschaeftsvorfaellen",
        "Monitoring der eigenen Closing Conditions (Sell-Side CPs)",
        "Vorbereitung der Closing Deliverables (Sell-Side)",
        "Koordination mit Management zur Compliance mit Interim Covenants"
      ],
      "out_of_scope": [
        "Operative Geschaeftsfuehrung waehrend Interim",
        "Verhandlung von Drittpartei-Consents",
        "MAC-Verteidigung bei Kaeufer-Ruecktrittsversuch"
      ],
      "questions": [],
      "assumptions": "Interim-Periode 4-8 Wochen, Standard-Geschaeftsbetrieb",
      "pricing_type": "aufwand",
      "fee_model": "Aufwand",
      "currency": "EUR",
      "pricing_details": {
        "currency": "EUR",
        "hourly_rates": {},
        "total_amount": null,
        "cap_amount": null
      }
    },
    {
      "id": "wp-6-1-closing",
      "title": "Closing Mechanics (Sell-Side)",
      "description": "Vollzug der Anteilsuebertragung und Kaufpreisempfang",
      "bucket_id": "phase-closing-post",
      "phase_id": "phase-closing-post",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Erstellung / Pruefung der Closing Agenda (Sell-Side)",
        "Pruefung der Closing Conditions Erfuellung",
        "Vorbereitung und Vollzug der Anteilsuebertragung (Abtretung)",
        "Kaufpreisempfang koordinieren (Funds Flow Sell-Side)",
        "Closing Deliverables (Sell-Side) bereitstellen",
        "Ruecktritt Geschaeftsfuehrer / Prokuristen koordinieren",
        "Handelsregisteranmeldungen vorbereiten",
        "Closing Binder / Bible zusammenstellen"
      ],
      "out_of_scope": [
        "Escrow-Einrichtung (in Nebendokumenten geregelt)",
        "Multi-Jurisdictional Closing",
        "Kaufpreisverteilung unter mehreren Verkaeufern"
      ],
      "questions": [],
      "assumptions": "Simultanes Closing, 1 Jurisdiktion",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": {
        "currency": "EUR",
        "hourly_rates": {},
        "total_amount": null,
        "cap_amount": null
      }
    },
    {
      "id": "wp-6-2-ppa-defense",
      "title": "Post-Closing Kaufpreisanpassung (Sell-Side)",
      "description": "Verteidigung der Verkaeufer-Position bei Working-Capital-Streitigkeiten",
      "bucket_id": "phase-closing-post",
      "phase_id": "phase-closing-post",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Erstellung des Completion Statement (bei Sell-Side-Erstellungspflicht)",
        "Pruefung des Kaeufer-Completion-Statements",
        "Verteidigung der Verkaeufer-Position bei Working-Capital-Differenzen",
        "Koordination mit Wirtschaftspruefer",
        "Expert Determination Verfahren begleiten (Sell-Side)"
      ],
      "out_of_scope": [
        "Schiedsverfahren ueber Purchase Price Adjustments",
        "Earn-Out-Berechnung und -Verteidigung",
        "Accounting-Beratung"
      ],
      "questions": [],
      "assumptions": "Closing Accounts Mechanik, 60 Tage. Optional bei Locked Box.",
      "pricing_type": "cap",
      "fee_model": "Cap",
      "currency": "EUR",
      "pricing_details": {
        "currency": "EUR",
        "hourly_rates": {},
        "total_amount": null,
        "cap_amount": null
      }
    },
    {
      "id": "wp-6-3-escrow-release",
      "title": "Escrow-/Holdback-Release",
      "description": "Ueberwachung der Escrow-Fristen und Freigabe-Koordination",
      "bucket_id": "phase-closing-post",
      "phase_id": "phase-closing-post",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Monitoring der Escrow-/Holdback-Fristen",
        "Pruefung von Kaeufer-Claims gegen den Escrow",
        "Koordination der Escrow-Freigabe mit Escrow Agent",
        "Beratung bei streitigen Claims gegen Einbehalt",
        "Durchsetzung der Freigabe bei Fristablauf"
      ],
      "out_of_scope": [
        "Gerichtliche Durchsetzung der Escrow-Freigabe",
        "Schiedsverfahren ueber Escrow-Claims",
        "Verhandlung mit W&I-Versicherer (Kaeufer-seitig)"
      ],
      "questions": [],
      "assumptions": "Escrow 10-15% Kaufpreis, Laufzeit 12-18 Monate. Optional.",
      "pricing_type": "aufwand",
      "fee_model": "Aufwand",
      "currency": "EUR",
      "pricing_details": {
        "currency": "EUR",
        "hourly_rates": {},
        "total_amount": null,
        "cap_amount": null
      }
    },
    {
      "id": "wp-6-4-warranty-defense",
      "title": "Gewaehrleistungsverteidigung",
      "description": "Verteidigung gegen Gewaehrleistungsansprueche des Kaeufers",
      "bucket_id": "phase-closing-post",
      "phase_id": "phase-closing-post",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Monitoring der Gewaehrleistungsfristen und Verjaehrung",
        "Pruefung und Abwehr von Kaeufer-Claims",
        "Analyse der Disclosure-Schedule-Deckung",
        "Verteidigung gegen Freistellungsansprueche",
        "Koordination mit D&O-Versicherung (falls relevant)"
      ],
      "out_of_scope": [
        "Gerichtliche Verteidigung gegen Gewaehrleistungsansprueche",
        "Schiedsverfahren / Mediation",
        "Vergleichsverhandlungen ueber groessere Claims",
        "Rueckabwicklungsszenario-Beratung"
      ],
      "questions": [],
      "assumptions": "Gewaehrleistungsfrist 18-24 Monate. Optional, Retainer empfohlen.",
      "pricing_type": "aufwand",
      "fee_model": "Aufwand",
      "currency": "EUR",
      "pricing_details": {
        "currency": "EUR",
        "hourly_rates": {},
        "total_amount": null,
        "cap_amount": null
      }
    }
  ]
};

export const MA_SELLSIDE_SHARE_DEAL_META = {
  name: "M&A Sell-Side Share Deal (Standard)",
  description: "Standardvorgehensmodell fuer M&A-Mandate auf der Verkaeuferseite bei Share-Deal-Transaktionen. 6 Phasen, 23 Arbeitspakete mit VDD, Datenraum-Management, Bieterverfahren, SPA-Review und Gewaehrleistungsverteidigung.",
  mandate_type: "ma" as const
};
