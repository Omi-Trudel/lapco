/**
 * M&A Sell-Side Asset Deal - Standard Template Seed Data
 * 
 * Combines Sell-Side perspective with Asset Deal mechanics:
 * - VDD with asset perimeter analysis and consent overview
 * - Data room with asset-deal-specific structure
 * - APA review (not drafting) from seller perspective
 * - Disclosure Schedules + APA Schedules ERSTELLEN
 * - 613a management from seller side
 * - Consent support (seller assists, buyer leads)
 * - Warranty DEFENSE + Successor Liability defense
 * - Escrow Release management
 * 
 * Compatible with: matter_templates.phases JSONB, WorkPackageService, TemplateWorkflowBoard
 */

import { TemplateData } from '@/types/workpackage';

export const MA_SELLSIDE_ASSET_DEAL_TEMPLATE: TemplateData = {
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
      "id": "phase-apa-negotiation",
      "title": "APA-Verhandlung (Sell-Side)",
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
      "description": "Mandatsannahme auf Verkaeuferseite",
      "bucket_id": "phase-pre-transaction",
      "phase_id": "phase-pre-transaction",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Mandatsvereinbarung / Engagement Letter erstellen",
        "Conflict-of-Interest-Pruefung (kanzleiintern)",
        "KYC / Anti-Money-Laundering-Pruefung des Mandanten",
        "Erstbesprechung und Erfassung der Exit-Ziele",
        "Festlegung des internen Deal-Teams",
        "Abstimmung mit M&A-Berater / Investment Bank"
      ],
      "out_of_scope": [
        "Suche und Auswahl des M&A-Beraters",
        "Unternehmensbewertung / Valuation",
        "Kaeufer-Screening und Long List",
        "Financial Modelling"
      ],
      "questions": [],
      "assumptions": "1 Verkaeufer, 1 Jurisdiktion",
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
      "title": "Exit-Strukturierung (Asset Deal Sell-Side)",
      "description": "Asset-Perimeter-Definition, steuerliche Exit-Optimierung und Verkaufsvorbereitung",
      "bucket_id": "phase-pre-transaction",
      "phase_id": "phase-pre-transaction",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Analyse und Bestaetigung der Asset-Deal-Struktur (Sell-Side)",
        "Definition des Asset-Perimeters (welche Vermoegenswerte verkauft werden)",
        "Steuerliche Exit-Optimierung (USt-Implikationen, GrESt, AfA-Werte)",
        "Pruefung gesellschaftsrechtlicher Zustimmungserfordernisse",
        "Pruefung bestehender Gesellschaftervereinbarungen auf Verkaufsbeschraenkungen",
        "Identifikation von Change-of-Control-Klauseln in wesentlichen Vertraegen",
        "Vorlaeufige Consent-Bestandsaufnahme",
        "Transaktionsfahrplan erstellen"
      ],
      "out_of_scope": [
        "Steuerliche Detailgutachten und Tax Modelling",
        "Pre-Sale Restructuring / Carve-Out-Massnahmen",
        "Finanzierungsberatung fuer Kaeufer",
        "Unternehmensbewertung",
        "Alternative Exit-Optionen (Share Deal, IPO, MBO)",
        "Gruendung einer Auffanggesellschaft"
      ],
      "questions": [],
      "assumptions": "Asset Deal Sell-Side, 1 Geschaeftsbetrieb, deutsche Jurisdiktion",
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
        "Standard-NDA-Template fuer Bieter erstellen",
        "Vertraulichkeitskonzept (Stufen: Teaser, CIM, Datenraum)",
        "Clean-Team- / Chinese-Wall-Regelungen",
        "Standstill-Klauseln",
        "Non-Solicitation (Abwerbeverbot Mitarbeiter/Kunden)",
        "Asset-Deal-spezifische Vertraulichkeitsregelungen (Kundenlisten, Lieferantenbeziehungen)"
      ],
      "out_of_scope": [
        "Individuelle NDA-Verhandlung pro Bieter",
        "Multi-Jurisdictional NDAs",
        "Separate Datenraum-Nutzungsvereinbarungen"
      ],
      "questions": [],
      "assumptions": "Standard-NDA, deutsches Recht, 5-10 Bieter",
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
      "title": "Vendor Legal DD (Asset-Deal-spezifisch)",
      "description": "Sell-Side-DD mit Fokus auf Uebertragbarkeit, Consents und 613a",
      "bucket_id": "phase-preparation",
      "phase_id": "phase-preparation",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Vendor Legal Due Diligence durchfuehren",
        "Gesellschaftsrechtliche Pruefung (Inhaberschaft, Verfuegungsbefugnis)",
        "Asset-Perimeter-Pruefung: Eigentumsverhaeltnisse und Belastungen",
        "Vertragsrechtliche Pruefung mit Consent-Erstanalyse",
        "Arbeitsrechtliche Pruefung inkl. 613a-Vorabanalyse",
        "IP/IT-Pruefung: Inhaberschaft und Uebertragbarkeit",
        "Genehmigungen und Lizenzen: Uebertragbarkeit pruefen",
        "Rechtsstreitigkeiten und Haftungsrisiken (Successor Liability)",
        "Erstellung des Vendor Legal DD Reports mit Consent-Uebersicht"
      ],
      "out_of_scope": [
        "Financial Vendor DD",
        "Tax Vendor DD",
        "Commercial DD",
        "Proaktive Bereinigung identifizierter Risiken (Pre-Sale Clean-Up)",
        "Reliance Letter fuer Kaeufer"
      ],
      "questions": [],
      "assumptions": "1 Geschaeftsbetrieb, keine auslaendischen Assets, Standardkomplexitaet",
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
      "title": "Datenraum-Aufbau & Management (Asset-Deal-Struktur)",
      "description": "Datenraum mit Asset-Deal-spezifischer Struktur: Vertraege, Genehmigungen, Mitarbeiterlisten",
      "bucket_id": "phase-preparation",
      "phase_id": "phase-preparation",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Datenraum-Struktur/Index definieren (Asset-Deal-spezifisch)",
        "Dokumentenbeschaffung koordinieren",
        "Asset-Inventar und Anlageverzeichnisse einpflegen",
        "Vertraege nach Uebertragbarkeit kategorisieren",
        "Genehmigungen und Lizenzen separat strukturieren",
        "Mitarbeiterlisten und Arbeitsvertraege aufbereiten",
        "Qualitaetspruefung und Redaction sensibler Daten",
        "Zugangsverwaltung (gestuft nach Bieterrunde)",
        "Laufende Aktualisierung"
      ],
      "out_of_scope": [
        "VDR-Provider-Einrichtung (technisch)",
        "Financial und Tax-Dokumente zusammenstellen",
        "Operative Dokumente und KPIs aufbereiten"
      ],
      "questions": [],
      "assumptions": "500-2.500 Dokumente (mehr als Share Deal wegen Asset-Inventar)",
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
      "description": "Pruefung des CIM mit Fokus auf Asset-Perimeter-Darstellung",
      "bucket_id": "phase-preparation",
      "phase_id": "phase-preparation",
      "position": 2,
      "status": "open",
      "in_scope": [
        "CIM auf Haftungsrisiken pruefen (Prospekthaftung analog)",
        "Pruefung der Asset-Perimeter-Darstellung auf Richtigkeit",
        "Disclaimer und Haftungsbeschraenkungen",
        "Konsistenz mit VDD-Erkenntnissen",
        "Kartellrechtliche Sensibilitaet",
        "613a-Darstellung im CIM pruefen"
      ],
      "out_of_scope": [
        "CIM-Erstellung (M&A-Berater)",
        "Financial Model",
        "Teaser-Erstellung",
        "Marktanalyse"
      ],
      "questions": [],
      "assumptions": "CIM von M&A-Berater erstellt, rechtliche Pruefung durch Kanzlei",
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
      "description": "Erstellung des Prozessbriefs mit Asset-Deal-spezifischen Regelungen",
      "bucket_id": "phase-preparation",
      "phase_id": "phase-preparation",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Prozessbrief (Process Letter) erstellen mit Zeitplan",
        "Bieterrunden definieren (Indikativ, Verbindlich)",
        "Zuschlagskriterien (inkl. Consent-Risiko-Bewertung der Bieter)",
        "Exklusivitaet und Bindung regeln",
        "Regelungen zum Asset-Perimeter und aenderungsvorbehalte",
        "Management-Presentation- und Q&A-Regeln",
        "Vorgaben fuer APA-Markup der Bieter"
      ],
      "out_of_scope": [
        "Kaeufer-Ansprache und Long List (M&A-Berater)",
        "Bieter-Praesentation erstellen",
        "Financial Bewertung der Angebote"
      ],
      "questions": [],
      "assumptions": "Strukturiertes Bieterverfahren, 3-8 Bieter",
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
      "description": "Rechtliche Analyse der LOIs mit Fokus auf Asset-Perimeter und Liability-Uebernahme",
      "bucket_id": "phase-bidding-dd",
      "phase_id": "phase-bidding-dd",
      "position": 0,
      "status": "open",
      "in_scope": [
        "LOIs / Term Sheets rechtlich analysieren",
        "Vergleichsmatrix (rechtliche Konditionen)",
        "Bewertung der Asset-Perimeter-Vorschlaege der Bieter",
        "Analyse der vorgeschlagenen Liability-Uebernahme (Assumed vs. Excluded)",
        "Bewertung der 613a-Regelungsvorschlaege",
        "Certainty of Funds bewerten",
        "Bewertung der Consent-Risikobereitschaft der Bieter",
        "Shortlist-Empfehlung (rechtliche Perspektive)"
      ],
      "out_of_scope": [
        "Financial Bewertung (M&A-Berater)",
        "Strategic Fit (Board-Entscheidung)",
        "LOI-Verhandlung mit einzelnen Bietern",
        "Reference Checks"
      ],
      "questions": [],
      "assumptions": "3-8 LOIs, Shortlist 2-3 Bieter",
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
      "description": "Steuerung der Buyer DD mit Asset-Deal-spezifischem Q&A",
      "bucket_id": "phase-bidding-dd",
      "phase_id": "phase-bidding-dd",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Buyer-DD-Prozess steuern (Sell-Side DD Management)",
        "Q&A-Management: Pruefung und Freigabe der Antworten",
        "Schutz vertraulicher Informationen (Need-to-Know)",
        "Koordination mit Management fuer DD-Antworten",
        "Asset-Perimeter-Fragen koordinieren",
        "Consent-bezogene Fragen steuern",
        "613a-bezogene Informationsanfragen managen",
        "Datenraum-Monitoring",
        "Eskalation kritischer Anfragen"
      ],
      "out_of_scope": [
        "Fachliche DD-Antworten (Management/CFO)",
        "Financial und Tax DD-Begleitung",
        "Operative Expert Sessions",
        "Zusaetzliche DD-Materialien erstellen"
      ],
      "questions": [],
      "assumptions": "2-3 Bieter Finalrunde, 4-10 Wochen DD (laenger als Share Deal)",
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
      "description": "Vorbereitung mit Fokus auf Asset-Perimeter und Uebergabeplanung",
      "bucket_id": "phase-bidding-dd",
      "phase_id": "phase-bidding-dd",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Rechtliche Vorbereitung der Management Presentations",
        "Schulung zu Do's und Don'ts (insb. 613a, Consents)",
        "Begleitung der Praesentationstermine",
        "Pruefung praesentiationsbezogener Materialien",
        "Protokollierung rechtlich relevanter Aussagen"
      ],
      "out_of_scope": [
        "Praesentation erstellen (Management/M&A-Berater)",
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
      "title": "Binding Offers & Verhandlungsstrategie",
      "description": "Analyse der verbindlichen Angebote mit Asset-Deal-Fokus",
      "bucket_id": "phase-bidding-dd",
      "phase_id": "phase-bidding-dd",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Binding Offers rechtlich analysieren",
        "APA-Markup-Positionen der Bieter vergleichen",
        "Asset-Perimeter-Vorschlaege bewerten (Purchased vs. Excluded Assets)",
        "Assumed vs. Excluded Liabilities vergleichen",
        "Gewaehrleistungsangebote bewerten und vergleichen",
        "613a-Regelungen und Mitarbeiteruebernahme vergleichen",
        "Consent-Risiko-Verteilung bewerten",
        "W&I-Bereitschaft bewerten",
        "Kaeuferauswahl-Empfehlung (rechtlich)",
        "Verhandlungsstrategie entwickeln (Sell-Side)"
      ],
      "out_of_scope": [
        "Financial Ranking (M&A-Berater)",
        "Finanzierungsbank-Verhandlung",
        "Strategische Kaeuferauswahl (Board)"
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
      "id": "wp-4-1-apa-review",
      "title": "APA-Review & Kommentierung (Sell-Side)",
      "description": "Pruefung des Kaeufer-APA-Entwurfs aus Verkaeufer-Perspektive",
      "bucket_id": "phase-apa-negotiation",
      "phase_id": "phase-apa-negotiation",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Kaeufer-APA-Entwurf pruefen (First Draft Review)",
        "Sell-Side Markup erstellen",
        "Asset-Perimeter pruefen und optimieren (Verkaeufer-Perspektive)",
        "Excluded Liabilities maximieren (Verkaeufer-Schutz)",
        "Gewaehrleistungskatalog minimieren (Scope, Dauer, Hoehe)",
        "Haftungsbeschraenkungen maximieren (Caps, De Minimis, Baskets)",
        "Freistellungsforderungen einschraenken",
        "Seller's Knowledge Qualifier durchsetzen",
        "Purchase Price Allocation aus Verkaeufer-Sicht optimieren",
        "613a-Klauseln pruefen (Verkaeufer-Risikoverteilung)",
        "Vollzugsvoraussetzungen eng definieren",
        "MAC-Klausel einschraenken oder ausschliessen"
      ],
      "out_of_scope": [
        "Sell-Side APA-Draft erstellen (bei Verkaeufer-gefuehrtem Prozess)",
        "Earn-Out-Strukturierung",
        "Escrow-Setup",
        "Tax Indemnity (Steuerberater)",
        "Steuerliche PPA-Optimierung"
      ],
      "questions": [],
      "assumptions": "Kaeufer legt First Draft vor, Sell-Side reviewt",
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
      "id": "wp-4-2-apa-negotiation",
      "title": "APA-Verhandlung (Markup-Runden)",
      "description": "Sell-Side-Verhandlung: Haftung minimieren, Clean Exit sichern",
      "bucket_id": "phase-apa-negotiation",
      "phase_id": "phase-apa-negotiation",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Verhandlungsfuehrung aus Sell-Side-Perspektive",
        "Asset-Perimeter verhandeln (Excluded Assets minimieren)",
        "Excluded Liabilities durchsetzen",
        "Gewaehrleistungen einschraenken (Scope und Dauer)",
        "Haftungsbeschraenkungen maximieren",
        "Purchase Price Allocation verhandeln",
        "613a-Risikoverteilung verhandeln",
        "Consent-Risiko-Verteilung (wer traegt Risiko bei Verweigerung)",
        "Non-Compete / Non-Solicitation minimieren",
        "Issues List fuehren und Eskalation",
        "Closing Conditions verhandeln"
      ],
      "out_of_scope": [
        "Mehr als 5 Verhandlungsrunden",
        "Schiedsklausel-Verhandlung",
        "Parallel-Verhandlung nach Exklusivitaet",
        "Fremdsprachige Verhandlung"
      ],
      "questions": [],
      "assumptions": "Max. 5 Runden, bilateral nach Exklusivitaet",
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
      "id": "wp-4-3-schedules",
      "title": "APA-Anlagen & Disclosure Schedules erstellen",
      "description": "Erstellung der umfangreichen APA-Anlagen aus Verkaeufer-Perspektive",
      "bucket_id": "phase-apa-negotiation",
      "phase_id": "phase-apa-negotiation",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Purchased Assets Schedule mitwirken (Verkaeufer liefert Grundlage)",
        "Excluded Assets Schedule definieren (Verkaeufer-Interesse)",
        "Assumed Liabilities eng definieren",
        "Excluded Liabilities maximieren",
        "Assigned Contracts Schedule (uebergehende Vertraege)",
        "Employee Schedule (uebergehende Mitarbeiter)",
        "Disclosure Schedules erstellen (Sell-Side Kernaufgabe)",
        "Disclosure-Umfang maximieren (Verkaeufer-Schutz)",
        "Abgleich mit VDD und DD-Q&A-Protokollen",
        "Consent-Matrix aktualisieren"
      ],
      "out_of_scope": [
        "Updated Schedules vor Closing",
        "Financial Disclosures (CFO)",
        "Inventar-Bewertung (buchhalterisch)"
      ],
      "questions": [],
      "assumptions": "Verkaeufer erstellt wesentliche Anlagen (umgekehrt zum Buy-Side)",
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
      "title": "Nebenvereinbarungen (Sell-Side Asset Deal)",
      "description": "TSA, Non-Compete, IP-Assignment, 613a-Schreiben aus Verkaeufer-Sicht",
      "bucket_id": "phase-apa-negotiation",
      "phase_id": "phase-apa-negotiation",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Transitional Services Agreement (Verkaeufer als Dienstleister - Scope minimieren)",
        "Non-Compete / Non-Solicitation (Dauer und Umfang minimieren)",
        "IP Assignment Agreements (nur fuer Purchased Assets)",
        "Mietvertrags-Zustimmung koordinieren (Vermieter-Consent)",
        "613a-Unterrichtungsschreiben (Entwurf aus Sell-Side-Perspektive)",
        "Uebergabeprotokoll fuer physische Assets",
        "Escrow-/Holdback-Vereinbarung (Betrag und Laufzeit minimieren)"
      ],
      "out_of_scope": [
        "Shareholders' Agreement (bei Teilverkauf)",
        "Management-Beteiligungsprogramme Kaeufer",
        "IT-Migrationsvereinbarung",
        "Langfristige Supply Agreements mit Kaeufer",
        "Beratervertraege fuer abgehende Gesellschafter"
      ],
      "questions": [],
      "assumptions": "Bis zu 8 Nebendokumente (umfangreicher als Share Deal Sell-Side)",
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
      "title": "W&I-Versicherung (Sell-Side Asset Deal)",
      "description": "Begleitung der W&I aus Verkaeufer-Perspektive bei Asset Deal",
      "bucket_id": "phase-apa-negotiation",
      "phase_id": "phase-apa-negotiation",
      "position": 4,
      "status": "open",
      "in_scope": [
        "Abstimmung mit Kaeufer-W&I-Broker",
        "APA-Gewaehrleistungen mit W&I-Police abstimmen",
        "Seller-Flip-Anpassungen pruefen",
        "Haftungsreduzierung durch W&I",
        "Asset-Deal-spezifische Coverage-Fragen klaeren",
        "Seller-Carve-Outs pruefen (insb. Successor Liability)"
      ],
      "out_of_scope": [
        "W&I-Broker-Auswahl (Kaeufer-seitig)",
        "Praemien-Verhandlung",
        "Seller-Side W&I-Police",
        "Tax Opinion Letters"
      ],
      "questions": [],
      "assumptions": "Kaeufer arrangiert W&I. Optional.",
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
      "title": "Signing & 613a-Unterrichtung (Sell-Side)",
      "description": "Signing-Vorbereitung und 613a-Schreiben aus Verkaeufer-Perspektive",
      "bucket_id": "phase-signing-conditions",
      "phase_id": "phase-signing-conditions",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Finale Dokumentenpruefung und Signing Checklist",
        "Gesellschafterbeschluesse zur Genehmigung des Asset-Verkaufs",
        "Notarielle Beurkundung (nur bei Immobilien im Asset-Perimeter)",
        "Signature Pages und Vollmachten vorbereiten",
        "Signing-Protokoll und Dokumentenverteilung",
        "613a-Unterrichtungsschreiben finalisieren und Versand koordinieren",
        "Condition Precedent Tracking einrichten"
      ],
      "out_of_scope": [
        "Signing in mehreren Jurisdiktionen",
        "Apostille / Legalisierung",
        "Mitarbeiter-Informationsveranstaltungen durchfuehren",
        "Streitiger Gesellschafterbeschluss"
      ],
      "questions": [],
      "assumptions": "1 Signing-Termin, Notar nur bei Immobilien, einvernehmlicher Beschluss",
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
      "id": "wp-5-2-consent-support",
      "title": "Consent-Unterstuetzung (Sell-Side)",
      "description": "Mitwirkung an der Consent-Einholung aus Verkaeufer-Perspektive",
      "bucket_id": "phase-signing-conditions",
      "phase_id": "phase-signing-conditions",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Consent-Matrix mit Kaeufer abstimmen",
        "Verkaeufer-seitige Consent-Anfragen an Vertragspartner",
        "Koordination mit eigenen Vertragspartnern",
        "Vermieter-Zustimmung fuer Mietvertraege koordinieren",
        "Monitoring des Consent-Fortschritts",
        "Beratung bei verweigerten Consents (Sell-Side-Risiko)"
      ],
      "out_of_scope": [
        "Kaeufer-seitige Consent-Einholung",
        "Neuverhandlung kommerzieller Konditionen",
        "Beantragung oeffentlich-rechtlicher Genehmigungen (Kaeufer)"
      ],
      "questions": [],
      "assumptions": "Verkaeufer unterstuetzt aktiv, Kaeufer fuehrt. 20-40 Consents.",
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
      "id": "wp-5-3-regulatory",
      "title": "Regulatorische Mitwirkung (Sell-Side)",
      "description": "Mitwirkung an Fusionskontrolle und regulatorischen Verfahren",
      "bucket_id": "phase-signing-conditions",
      "phase_id": "phase-signing-conditions",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Sell-Side Informationen fuer Merger Filing bereitstellen",
        "Kartellrechtliche Marktdaten liefern",
        "Behoerdenkorrespondenz (Sell-Side Verpflichtungen)",
        "FDI/AWV-Mitwirkung (falls erforderlich)",
        "Regulatorische Fristen monitoren"
      ],
      "out_of_scope": [
        "Merger Filing einreichen (Kaeufer)",
        "Phase-II-Verfahren",
        "FDI-Anmeldung (Kaeufer)"
      ],
      "questions": [],
      "assumptions": "Kaeufer fuehrt regulatorische Verfahren. Optional.",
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
      "id": "wp-5-4-pre-closing",
      "title": "Pre-Closing Compliance & Uebergabevorbereitung (Sell-Side)",
      "description": "Einhaltung Interim-Pflichten und Vorbereitung der Asset-Uebergabe",
      "bucket_id": "phase-signing-conditions",
      "phase_id": "phase-signing-conditions",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Ordinary Course of Business Covenants einhalten",
        "Zustimmungserfordernisse bei Geschaeftsvorfaellen pruefen",
        "Eigene Closing Conditions erfuellen (Sell-Side CPs)",
        "613a-Widerspruchsfrist monitoren (1 Monat)",
        "Sell-Side Closing Deliverables vorbereiten",
        "Asset-Uebergabe physisch vorbereiten",
        "Management-Compliance mit Interim Covenants koordinieren"
      ],
      "out_of_scope": [
        "Operative Geschaeftsfuehrung waehrend Interim",
        "MAC-Verteidigung bei Kaeufer-Ruecktrittsversuch",
        "IT-Migrationsplanung und -durchfuehrung"
      ],
      "questions": [],
      "assumptions": "4-10 Wochen Interim (laenger als Share Deal wegen Consents und 613a)",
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
      "title": "Closing & Asset-Uebergabe (Sell-Side)",
      "description": "Vollzug der Einzeluebertragungen und Kaufpreisempfang",
      "bucket_id": "phase-closing-post",
      "phase_id": "phase-closing-post",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Closing Agenda (Sell-Side) erstellen/pruefen",
        "Closing Conditions Erfuellung pruefen",
        "Einzeluebertragungen vollziehen (Sell-Side Mitwirkung)",
        "Grundbuchliche Umschreibung mitwirken (bei Immobilien)",
        "Marken-/Patent-Umschreibung beim DPMA/EPA mitwirken",
        "Kaufpreisempfang koordinieren (Funds Flow Sell-Side)",
        "Sell-Side Closing Deliverables uebergeben",
        "Uebergabeprotokoll fuer physische Assets erstellen/unterzeichnen",
        "Handelsregisteranmeldungen mitwirken (bei Firmenuebertragung)",
        "Closing Binder / Bible zusammenstellen"
      ],
      "out_of_scope": [
        "Escrow-Einrichtung (in Nebendokumenten)",
        "Multi-Jurisdictional Closing",
        "Physische Inventur am Closing-Tag",
        "IT-System-Uebergabe und Datenmigration"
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
      "description": "Verteidigung bei Working-Capital- und Inventar-Streitigkeiten",
      "bucket_id": "phase-closing-post",
      "phase_id": "phase-closing-post",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Completion Statement erstellen (bei Sell-Side-Pflicht)",
        "Kaeufer-Completion-Statement pruefen",
        "Verkaeufer-Position bei Working-Capital-Differenzen verteidigen",
        "Inventarbewertungs-Streitigkeiten beraten",
        "Koordination mit Wirtschaftspruefer",
        "Expert Determination Verfahren begleiten (Sell-Side)"
      ],
      "out_of_scope": [
        "Schiedsverfahren ueber Purchase Price Adjustments",
        "Earn-Out-Berechnung und -Verteidigung",
        "Steuerliche PPA-Nachverhandlung",
        "Accounting-Beratung"
      ],
      "questions": [],
      "assumptions": "Closing Accounts, 60-90 Tage. Optional bei Locked Box.",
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
        "Escrow-/Holdback-Fristen monitoren",
        "Kaeufer-Claims gegen Escrow pruefen und abwehren",
        "Escrow-Freigabe mit Escrow Agent koordinieren",
        "Streitige Claims beraten",
        "Freigabe bei Fristablauf durchsetzen",
        "Pruefung nachtraeglich entdeckter Excluded Liabilities (Sell-Side-Verteidigung)"
      ],
      "out_of_scope": [
        "Gerichtliche Durchsetzung der Escrow-Freigabe",
        "Schiedsverfahren ueber Escrow-Claims",
        "W&I-Verhandlung (Kaeufer-seitig)"
      ],
      "questions": [],
      "assumptions": "Escrow 10-15% Kaufpreis, 12-18 Monate. Optional.",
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
      "title": "Gewaehrleistungsverteidigung (Asset Deal)",
      "description": "Abwehr von Kaeufer-Claims mit Fokus auf Successor Liability und Excluded Liabilities",
      "bucket_id": "phase-closing-post",
      "phase_id": "phase-closing-post",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Gewaehrleistungsfristen und Verjaehrung monitoren",
        "Kaeufer-Claims pruefen und abwehren",
        "Disclosure-Schedule-Deckung analysieren",
        "Freistellungsansprueche verteidigen",
        "Successor-Liability-Claims abwehren (Asset-Deal-spezifisch)",
        "Pruefung ob Claims unter Excluded Liabilities fallen",
        "Koordination mit D&O-Versicherung"
      ],
      "out_of_scope": [
        "Gerichtliche Verteidigung",
        "Schiedsverfahren / Mediation",
        "Vergleichsverhandlungen ueber groessere Claims",
        "Rueckabwicklungsszenario-Beratung",
        "Produkthaftungsklagen"
      ],
      "questions": [],
      "assumptions": "18-24 Monate. Optional, Retainer empfohlen.",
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

export const MA_SELLSIDE_ASSET_DEAL_META = {
  name: "M&A Sell-Side Asset Deal (Standard)",
  description: "Standardvorgehensmodell fuer M&A-Mandate auf der Verkaeuferseite bei Asset-Deal-Transaktionen. 6 Phasen, 24 Arbeitspakete.",
  mandate_type: "ma" as const
};
