/**
 * Antitrust / Kartellrecht - Standard Template Seed Data
 * 
 * Covers the full lifecycle of antitrust proceedings:
 * - Dawn Raid Response & Document Preservation
 * - Leniency / Kronzeugen Assessment & Application
 * - Internal Investigation & E-Discovery
 * - Authority Proceedings (SO Response, Oral Hearing, Access to File)
 * - Settlement / Commitments / Appeal
 * - Follow-on Damages Defense
 * - Compliance Program & No-Poach Remediation
 * 
 * Reference case: Glovo/Delivery Hero - EU Commission cartel fine (2025)
 * covering no-poach agreements, labour law intersection, multi-jurisdictional enforcement
 * 
 * Compatible with: matter_templates.phases JSONB, WorkPackageService, TemplateWorkflowBoard
 */

import { TemplateData } from '@/types/workpackage';

export const ANTITRUST_TEMPLATE: TemplateData = {
  "buckets": [
    {
      "id": "phase-intake-assessment",
      "title": "Mandatsannahme & Erstbewertung",
      "position": 0,
      "color": "bg-slate-100 border-slate-300"
    },
    {
      "id": "phase-investigation-response",
      "title": "Ermittlungen & Dawn Raid Response",
      "position": 1,
      "color": "bg-red-100 border-red-300"
    },
    {
      "id": "phase-defense-strategy",
      "title": "Verteidigungsstrategie & Analyse",
      "position": 2,
      "color": "bg-amber-100 border-amber-300"
    },
    {
      "id": "phase-authority-proceedings",
      "title": "Behoerdenverfahren",
      "position": 3,
      "color": "bg-purple-100 border-purple-300"
    },
    {
      "id": "phase-settlement-decision",
      "title": "Settlement / Entscheidung",
      "position": 4,
      "color": "bg-blue-100 border-blue-300"
    },
    {
      "id": "phase-post-decision",
      "title": "Post-Entscheidung & Follow-on",
      "position": 5,
      "color": "bg-teal-100 border-teal-300"
    }
  ],
  "workPackages": [
    {
      "id": "wp-1-1-engagement",
      "title": "Engagement & Conflict Check",
      "description": "Mandatsannahme mit kartellrechtsspezifischer Conflict-Pruefung",
      "bucket_id": "phase-intake-assessment",
      "phase_id": "phase-intake-assessment",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Mandatsvereinbarung / Engagement Letter erstellen",
        "Erweiterte Conflict-Pruefung (Vertretung anderer Kartellbeteiligter pruefen)",
        "KYC / Anti-Money-Laundering-Pruefung",
        "Erstbesprechung und Sachverhaltserfassung",
        "Festlegung des internen Deal-Teams (Kartellrecht, Litigation, Arbeitsrecht)",
        "Privilege-Strategie festlegen (Legal Professional Privilege / Anwaltsprivileg)",
        "Kommunikationsprotokoll vereinbaren (verschluesselte Kommunikation)"
      ],
      "out_of_scope": [
        "Vertretung mehrerer Kartellbeteiligter (grundsaetzlich ausgeschlossen)",
        "Strafverteidigung bei persoenlicher Kartellhaftung (OWiG/StGB)",
        "Vertretung von Whistleblowern / Kronzeugen der Gegenseite",
        "PR- und Krisenkommunikationsberatung"
      ],
      "questions": [],
      "assumptions": "1 Unternehmen, 1 Kartellverfahren, keine Mehrfachvertretung",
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
      "id": "wp-1-2-preliminary-assessment",
      "title": "Kartellrechtliche Erstbewertung",
      "description": "Vorlaeufige Einschaetzung des Sachverhalts, der Rechtsgrundlagen und des Risikoprofils",
      "bucket_id": "phase-intake-assessment",
      "phase_id": "phase-intake-assessment",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Sachverhaltsanalyse anhand verfuegbarer Informationen",
        "Vorlaeufige rechtliche Einordnung (Art. 101/102 AEUV, GWB, nationale Regelungen)",
        "Identifikation der betroffenen Maerkte und Wettbewerber",
        "Vorlaeufige Risikobewertung (Bussgeld-Exposure, Schadensersatz-Exposure)",
        "Pruefung der Verjaeehrungsfristen und prozessualen Fristen",
        "Identifikation paralleler Verfahren (EU, national, Drittstaaten)",
        "Erstellung eines vorlaeufigen Massnahmenplans"
      ],
      "out_of_scope": [
        "Detaillierte oekonomische Marktanalyse",
        "Bussgeld-Berechnung / -Modellierung",
        "Quantifizierung des Schadensersatz-Exposures",
        "Strafrichtliche Risikoanalyse fuer Einzelpersonen",
        "Analyse von Drittstaaten-Verfahren (USA, UK, Asien)"
      ],
      "questions": [],
      "assumptions": "Erstbewertung auf Basis verfuegbarer Informationen, 1-2 Jurisdiktionen",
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
      "id": "wp-1-3-leniency-assessment",
      "title": "Leniency / Kronzeugen-Erstbewertung",
      "description": "Vorlaeufige Bewertung ob ein Leniency-/Kronzeugenantrag strategisch sinnvoll ist",
      "bucket_id": "phase-intake-assessment",
      "phase_id": "phase-intake-assessment",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Analyse der Leniency-Programme (EU-Kommission, BKartA, nationale Behoerden)",
        "Bewertung der strategischen Vor- und Nachteile eines Antrags",
        "Pruefung der zeitlichen Dringlichkeit (Marker, Reihenfolge der Antragsteller)",
        "Bewertung der Kooperationsanforderungen und -pflichten",
        "Analyse der Auswirkungen auf Follow-on Damages",
        "Vorlaeufige Empfehlung (Leniency ja/nein/spaeter)"
      ],
      "out_of_scope": [
        "Formelle Leniency-Antragstellung (separates WP in Phase 2)",
        "Verhandlung mit mehreren Behoerden gleichzeitig",
        "Koordination internationaler Leniency-Antraege (Multi-Jurisdictional)",
        "Analyse der strafrechtlichen Immunitaet"
      ],
      "questions": [],
      "assumptions": "Bewertung fuer 1-2 Jurisdiktionen (EU + 1 national). Optional bei offensichtlicher Verteidigung.",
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
      "id": "wp-1-4-document-preservation",
      "title": "Document Preservation & Litigation Hold",
      "description": "Sicherstellung der Dokumentenerhaltung und Vernichtungsstopp",
      "bucket_id": "phase-intake-assessment",
      "phase_id": "phase-intake-assessment",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Erstellung und Versendung des Litigation Hold / Document Preservation Notice",
        "Definition des Preservation Scope (Zeitraum, Personen, Datenquellen)",
        "Beratung zur Sicherung elektronischer Daten (E-Mails, Messenger, Cloud)",
        "Identifikation relevanter Custodians (Schluesselersonen)",
        "Pruefung bestehender Dokumentenmanagement- und Loeschpolicies",
        "Beratung zu Privilege-geschuetzten Dokumenten"
      ],
      "out_of_scope": [
        "Technische Forensik und Datensicherung (durch IT-Forensik-Dienstleister)",
        "E-Discovery-Plattform einrichten",
        "Physische Sicherung von Dokumenten an mehreren Standorten",
        "Sicherung von Daten in Drittstaaten"
      ],
      "questions": [],
      "assumptions": "1 Jurisdiktion, 5-20 Custodians, Standard-IT-Infrastruktur",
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
      "id": "wp-2-1-dawn-raid",
      "title": "Dawn Raid Response & Durchsuchungsbegleitung",
      "description": "Sofortige Unterstuetzung bei Durchsuchungen durch Kartellbehoerden",
      "bucket_id": "phase-investigation-response",
      "phase_id": "phase-investigation-response",
      "position": 0,
      "status": "open",
      "in_scope": [
        "24/7-Bereitschaft fuer Dawn-Raid-Hotline",
        "Sofortige Entsendung von Anwaelten zum Durchsuchungsort",
        "Begleitung der Durchsuchung vor Ort (EU-Kommission, BKartA, Staatsanwaltschaft)",
        "Pruefung der Durchsuchungsbeschluesse und Befugnisse",
        "Sicherstellung der Wahrung des Anwaltsprivilegs (LPP)",
        "Dokumentation aller beschlagnahmten / kopierten Dokumente",
        "Einspruch gegen ueberzogene Durchsuchungsmassnahmen",
        "Schulung der Mitarbeiter vor Ort (Rechte und Pflichten)",
        "Debriefing nach Durchsuchung und Erstellung eines Durchsuchungsprotokolls"
      ],
      "out_of_scope": [
        "Begleitung paralleler Durchsuchungen an mehreren Standorten gleichzeitig",
        "Begleitung von Durchsuchungen in anderen Jurisdiktionen",
        "Strafverteidigung bei gleichzeitiger Festnahme von Mitarbeitern",
        "IT-forensische Sicherung von Daten",
        "Medienberatung und Pressemitteilungen"
      ],
      "questions": [],
      "assumptions": "1 Standort, EU-Kommission oder BKartA, keine Parallelstandorte. Dawn Raid Response ist immer In Scope bei Kartellmandaten.",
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
      "id": "wp-2-2-leniency-application",
      "title": "Leniency-/Kronzeugenantrag",
      "description": "Formelle Antragstellung und laufende Kooperation mit der Behoerde",
      "bucket_id": "phase-investigation-response",
      "phase_id": "phase-investigation-response",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Vorbereitung und Einreichung des Leniency-Antrags (Marker oder Vollantrag)",
        "Erstellung der Leniency-Erklaerung (Corporate Statement)",
        "Zusammenstellung der stuetzenden Beweismittel",
        "Laufende Kooperation mit der Behoerde (Informationsnachlieferungen)",
        "Pruefung und Freigabe aller an die Behoerde gehenden Informationen",
        "Beratung zu den Kooperationspflichten und deren Grenzen",
        "Monitoring des Leniency-Status und der Antragsreihenfolge"
      ],
      "out_of_scope": [
        "Multi-Jurisdictional Leniency-Koordination (mehrere Behoerden gleichzeitig)",
        "Kronzeugenantrag im Strafverfahren (OWiG/StGB)",
        "Verhandlung ueber Immunitaet fuer Einzelpersonen",
        "Beratung zu Leniency-Programmen in Drittstaaten (USA DOJ, UK CMA)"
      ],
      "questions": [],
      "assumptions": "1 Behoerde (EU-Kommission oder BKartA), Vollantrag. Optional - nur bei Leniency-Strategie.",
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
      "id": "wp-2-3-internal-investigation",
      "title": "Interne Untersuchung (Internal Investigation)",
      "description": "Systematische interne Aufklaerung des Sachverhalts",
      "bucket_id": "phase-investigation-response",
      "phase_id": "phase-investigation-response",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Planung und Scoping der internen Untersuchung",
        "Dokumenten-Review und E-Discovery (Keyword-Suche, Relevanzpruefung)",
        "Mitarbeiter-Interviews (Befragung relevanter Personen)",
        "Privilege-Review (Aussortierung anwaltlich geschuetzter Dokumente)",
        "Chronologische Sachverhaltsrekonstruktion",
        "Identifikation belastender und entlastender Beweismittel",
        "Erstellung des Investigation Reports (privilegiert)",
        "Empfehlungen fuer Sofortmassnahmen"
      ],
      "out_of_scope": [
        "Forensische IT-Untersuchung (durch IT-Forensik-Dienstleister)",
        "E-Discovery-Plattform und Technology Assisted Review (TAR)",
        "Befragung ehemaliger Mitarbeiter",
        "Untersuchung in anderen Jurisdiktionen mit lokalen Counsel",
        "Strafverteidigung fuer einzelne Mitarbeiter (Interessenkonflikt)"
      ],
      "questions": [],
      "assumptions": "10-30 Custodians, 50.000-200.000 Dokumente Review, 10-20 Interviews",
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
      "id": "wp-2-4-authority-cooperation",
      "title": "Behoerden-Kooperation & Auskunftsersuchen",
      "description": "Beantwortung formeller Auskunftsersuchen (RFI) der Kartellbehoerde",
      "bucket_id": "phase-investigation-response",
      "phase_id": "phase-investigation-response",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Pruefung und Analyse eingehender Auskunftsersuchen (Requests for Information)",
        "Koordination der Informationsbeschaffung intern",
        "Rechtliche Pruefung der Antworten auf Richtigkeit und Vollstaendigkeit",
        "Pruefung auf Privilege-geschuetzte Informationen",
        "Fristenueberwachung und Verlaengerungsantraege",
        "Beratung zum Umfang der Auskunftspflicht (Selbstbelastungsfreiheit)",
        "Pruefung der Zulaessigkeit einzelner Fragen"
      ],
      "out_of_scope": [
        "Direkte Kommunikation mit der Behoerde ohne anwaltliche Pruefung",
        "Beantwortung von Auskunftsersuchen aus Drittstaaten",
        "Parallelverfahren: Koordination mit Strafverfolgungsbehoerden",
        "Sektoruntersuchungen und Marktuntersuchungen (separates Mandat)"
      ],
      "questions": [],
      "assumptions": "2-5 Auskunftsersuchen, Antwortfristen 3-6 Wochen je",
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
      "id": "wp-3-1-legal-analysis",
      "title": "Rechtliche Detailanalyse",
      "description": "Vertiefte rechtliche Pruefung des Kartellverstosses und der Verteidigungslinien",
      "bucket_id": "phase-defense-strategy",
      "phase_id": "phase-defense-strategy",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Detaillierte Analyse des Kartellverstosses (Art. 101 AEUV / GWB)",
        "Pruefung der Anwendbarkeit von Gruppenfreistellungsverordnungen",
        "Analyse der Tatbestandsmerkmale (Vereinbarung, abgestimmte Verhaltensweise, Beschluss)",
        "Pruefung von No-Poach / Wage-Fixing als Kartellverstoss (neuere Rechtsprechung)",
        "Identifikation und Ausarbeitung der Verteidigungslinien",
        "Pruefung von Rechtfertigungsgruenden und Effizienzeinreden",
        "Analyse der Beweislage (belastend und entlastend)",
        "Vergleichende Analyse der Rechtsprechung und Praezedenzen"
      ],
      "out_of_scope": [
        "Oekonomische Gutachten zur Marktabgrenzung (durch Oekononomen)",
        "Quantitative Analyse von Wettbewerbseffekten",
        "Pruefung von Missbrauchsverfahren (Art. 102 AEUV) parallel",
        "Analyse auslaendischer Kartellrechtsverstoeesse"
      ],
      "questions": [],
      "assumptions": "1 Kartellverstoss, EU- oder deutsches Kartellrecht, keine Parallel-Missbrauchsfaelle",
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
      "id": "wp-3-2-fine-assessment",
      "title": "Bussgeld-Risikoanalyse",
      "description": "Detaillierte Berechnung und Modellierung des erwarteten Bussgeldes",
      "bucket_id": "phase-defense-strategy",
      "phase_id": "phase-defense-strategy",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Bussgeld-Berechnung nach EU-Bussgeld-Leitlinien (2006) oder BKartA-Bussgeld-Leitlinien",
        "Bestimmung des relevanten Umsatzes (Affected Commerce)",
        "Analyse der Schwerefaktoren und Dauer des Verstosses",
        "Pruefung erschwerender und mildernder Umstaende",
        "Analyse moeglicher Bussgeld-Reduktionen (Leniency, Settlement, Kooperation)",
        "Beruecksichtigung der Zahlungsfaehigkeit (Inability to Pay)",
        "Best-Case / Worst-Case / Base-Case-Szenarien",
        "Vergleich mit Bussgeldern in vergleichbaren Faellen"
      ],
      "out_of_scope": [
        "Oekonomische Umsatzberechnung und Marktabgrenzung (durch Oekonomen)",
        "Pruefung der persoenlichen Bussgeld-Haftung von Geschaeftsfuehrern",
        "Analyse von Bussgeldern in Drittstaaten (USA, UK, Asien)",
        "Financial Impact Assessment auf Unternehmensebene"
      ],
      "questions": [],
      "assumptions": "EU-Bussgeld-Leitlinien oder BKartA, 1 Verfahren",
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
      "id": "wp-3-3-damages-exposure",
      "title": "Schadensersatz-Exposure-Analyse",
      "description": "Bewertung des Follow-on Damages Risikos",
      "bucket_id": "phase-defense-strategy",
      "phase_id": "phase-defense-strategy",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Analyse des Schadensersatz-Exposures (EU-Kartellschadensersatz-Richtlinie)",
        "Identifikation potenzieller Klaeger (Kunden, Wettbewerber, Arbeitnehmer)",
        "Pruefung der Passing-On-Defence",
        "Vorlaeufige Schadensschaetzung (Overcharge-Analyse)",
        "Analyse der Verjaeehrungsfristen fuer Follow-on Claims",
        "Pruefung der gesamtschuldnerischen Haftung",
        "Bewertung der Auswirkungen einer Leniency auf Follow-on Claims",
        "Empfehlung zur Schadensersatz-Minimierungsstrategie"
      ],
      "out_of_scope": [
        "Oekonomisches Schadensgutachten (durch Oekonomen)",
        "Detaillierte Passing-On-Analyse",
        "Analyse von Sammelklagen-Risiken in EU-Mitgliedstaaten",
        "Pruefung von US-Treble-Damages-Exposure",
        "Versicherungsdeckungspruefung fuer Kartellschaeden"
      ],
      "questions": [],
      "assumptions": "EU-Recht, potenzielle Follow-on Claims in 1-2 Jurisdiktionen",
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
      "id": "wp-3-4-defense-strategy",
      "title": "Verteidigungsstrategie & Positionspapier",
      "description": "Entwicklung der Gesamtverteidigungsstrategie und Erstellung des Positionspapiers",
      "bucket_id": "phase-defense-strategy",
      "phase_id": "phase-defense-strategy",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Entwicklung der Gesamtverteidigungsstrategie",
        "Erstellung des Verteidigungsschriftsatzes / Positionspapiers (Statement of Objections Response)",
        "Argumentative Aufbereitung der Verteidigungslinien",
        "Vorbereitung auf die muendliche Anhoerung (Oral Hearing)",
        "Koordination mit oekonomischen Beratern fuer Economic Submission",
        "Abstimmung der Verteidigungsstrategie ueber Jurisdiktionen hinweg",
        "Beruecksichtigung der Auswirkungen auf parallele Verfahren"
      ],
      "out_of_scope": [
        "Erstellung oekonomischer Gutachten (durch Oekonomen)",
        "Ghostwriting von Management-Erklaerungen",
        "Koordination mit mehr als 2 weiteren Jurisdiktionen",
        "Lobbyarbeit gegenueber der Behoerde",
        "PR-Strategie und Medienarbeit"
      ],
      "questions": [],
      "assumptions": "1 Verfahren vor EU-Kommission oder BKartA, inkl. Anhoerungsvorbereitung",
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
      "id": "wp-4-1-statement-of-objections",
      "title": "Statement of Objections / Mitteilung der Beschwerdepunkte",
      "description": "Analyse und Beantwortung der formellen Beschwerdepunktmitteilung",
      "bucket_id": "phase-authority-proceedings",
      "phase_id": "phase-authority-proceedings",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Detaillierte Analyse des Statement of Objections (SO)",
        "Pruefung der Beweislage und Beweiskraft einzelner Dokumente",
        "Akteneinsicht beantragen und auswerten",
        "Erstellung der formellen Erwiderung (Reply to SO)",
        "Vorbereitung und Begleitung der muendlichen Anhoerung (Oral Hearing)",
        "Nachreichung ergaenzender Schriftsaetze (Supplementary Submissions)",
        "Pruefung der Einhaltung der Verfahrensrechte (Right of Defence)"
      ],
      "out_of_scope": [
        "Erstellung paralleler Erwiderungen in anderen Jurisdiktionen",
        "Oekonomische Gegengutachten (durch Oekonomen)",
        "Zeugenvorbereitung fuer Oral Hearing",
        "Einschaltung des Anhoerungsbeauftragten (Hearing Officer)"
      ],
      "questions": [],
      "assumptions": "EU-Kommission oder BKartA, 1 SO, formelle Erwiderung + Oral Hearing",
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
      "id": "wp-4-2-access-to-file",
      "title": "Akteneinsicht & Beweismittelpruefung",
      "description": "Auswertung der Verfahrensakte und Pruefung der Beweismittel",
      "bucket_id": "phase-authority-proceedings",
      "phase_id": "phase-authority-proceedings",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Beantragung und Durchfuehrung der Akteneinsicht (Access to File)",
        "Systematische Auswertung der Verfahrensakte",
        "Identifikation entlastender Beweismittel (Exculpatory Evidence)",
        "Pruefung der Zulaessigkeit einzelner Beweismittel",
        "Identifikation von Privilege-Verletzungen in der Akte",
        "Pruefung der Vollstaendigkeit der Akte",
        "Erstellung einer Beweis-Matrix (belastend/entlastend)"
      ],
      "out_of_scope": [
        "Forensische Analyse einzelner Dokumente",
        "E-Discovery und Technology Assisted Review der Akte",
        "Uebersetzung fremdsprachiger Dokumente",
        "Beauftragung externer Sachverstaendiger zur Dokumentenanalyse"
      ],
      "questions": [],
      "assumptions": "Akteneinsicht bei EU-Kommission oder BKartA, digitale Akte",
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
      "id": "wp-4-3-interim-measures",
      "title": "Einstweilige Massnahmen & Verpflichtungszusagen",
      "description": "Beratung zu und Verteidigung gegen einstweilige Massnahmen",
      "bucket_id": "phase-authority-proceedings",
      "phase_id": "phase-authority-proceedings",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Analyse und Verteidigung gegen einstweilige Massnahmen der Behoerde",
        "Pruefung der Voraussetzungen fuer Verpflichtungszusagen (Commitments)",
        "Erstellung und Verhandlung von Verpflichtungszusagen",
        "Monitoring der Einhaltung von Verpflichtungszusagen",
        "Beratung zu Verhaltensauflagen und deren praktischer Umsetzung"
      ],
      "out_of_scope": [
        "Beantragung eigener einstweiliger Massnahmen gegen Wettbewerber",
        "Umsetzung operativer Compliance-Massnahmen",
        "Monitoring durch externen Trustee begleiten",
        "Langfristige Verhaltensauflagen-Compliance (separates Mandat)"
      ],
      "questions": [],
      "assumptions": "1 Verfahren, Commitments als Alternative zur Entscheidung. Optional.",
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
      "id": "wp-4-4-multi-jurisdictional",
      "title": "Multi-Jurisdictional Koordination",
      "description": "Koordination paralleler Verfahren in mehreren Jurisdiktionen",
      "bucket_id": "phase-authority-proceedings",
      "phase_id": "phase-authority-proceedings",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Koordination mit lokalen Counsel in anderen EU-Mitgliedstaaten",
        "Abstimmung der Verteidigungsstrategie ueber Jurisdiktionen",
        "Konsistenz-Check der Einlassungen gegenueber verschiedenen Behoerden",
        "Pruefung der Informationsweitergabe zwischen Behoerden (ECN-Kooperation)",
        "Beratung zu Ne-bis-in-idem-Grundsatz",
        "Fristen-Monitoring ueber alle Jurisdiktionen"
      ],
      "out_of_scope": [
        "Direkte Vertretung vor auslaendischen Behoerden",
        "Koordination mit US DOJ / FTC",
        "Koordination mit UK CMA / Asiatischen Behoerden",
        "Internationale Leniency-Koordination"
      ],
      "questions": [],
      "assumptions": "2-3 EU-Jurisdiktionen. Optional bei rein nationalem Verfahren.",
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
      "id": "wp-5-1-settlement",
      "title": "Settlement-Verhandlung",
      "description": "Verhandlung einer einvernehmlichen Verfahrensbeendigung",
      "bucket_id": "phase-settlement-decision",
      "phase_id": "phase-settlement-decision",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Analyse der Settlement-Optionen (EU Settlement Procedure, BKartA-Vergleich)",
        "Beratung zur strategischen Abwaegung Settlement vs. Vollverfahren",
        "Verhandlung mit der Behoerde ueber Settlement-Konditionen",
        "Bussgeld-Verhandlung und Reduktionsverhandlung (10% EU-Settlement-Rabatt)",
        "Pruefung und Verhandlung der Sachverhaltsfeststellungen",
        "Formulierung des Settlement Submissions",
        "Abstimmung der Settlement-Erklaerung mit der Verteidigungsstrategie"
      ],
      "out_of_scope": [
        "Settlement in mehreren Jurisdiktionen gleichzeitig",
        "Hybrid-Settlement (teilweises Settlement, teilweises Vollverfahren)",
        "Verhandlung ueber Leniency + Settlement Kumulation",
        "Oekonomische Verhandlung ueber relevanten Umsatz"
      ],
      "questions": [],
      "assumptions": "EU Settlement Procedure oder BKartA-Vergleich, 1 Verfahren",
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
      "id": "wp-5-2-decision-analysis",
      "title": "Entscheidungsanalyse & Bussgeld-Pruefung",
      "description": "Analyse der Behoerden-Entscheidung und Pruefung des Bussgeldbescheids",
      "bucket_id": "phase-settlement-decision",
      "phase_id": "phase-settlement-decision",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Detaillierte Analyse der Behoerden-Entscheidung",
        "Pruefung der Bussgeld-Berechnung auf Fehler",
        "Analyse der Sachverhaltsfeststellungen auf Richtigkeit",
        "Pruefung der Verfahrensrechte-Einhaltung",
        "Pruefung der Verjaehrung und Zustaendigkeit",
        "Bewertung der Bindungswirkung fuer Follow-on Claims",
        "Empfehlung: Akzeptanz oder Anfechtung"
      ],
      "out_of_scope": [
        "Oekonomische Ueberpruefung der Bussgeld-Berechnung",
        "Analyse der Auswirkungen auf Parallelverfahren",
        "Pruefung von Amtshaftungsanspruechen bei Verfahrensfehlern"
      ],
      "questions": [],
      "assumptions": "1 Entscheidung, EU-Kommission oder BKartA",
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
      "id": "wp-5-3-appeal",
      "title": "Rechtsmittel / Anfechtung",
      "description": "Einlegung und Begruendung von Rechtsmitteln gegen die Entscheidung",
      "bucket_id": "phase-settlement-decision",
      "phase_id": "phase-settlement-decision",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Strategische Bewertung der Erfolgsaussichten einer Anfechtung",
        "Erstellung und Einreichung der Nichtigkeitsklage (EuG) oder Beschwerde (OLG)",
        "Begruendungsschriftsatz verfassen",
        "Beantragung aufschiebender Wirkung / Aussetzung des Bussgeldes",
        "Vorbereitung und Begleitung der muendlichen Verhandlung",
        "Replik auf Erwiderung der Behoerde / Kommission",
        "Monitoring der Rechtsprechungsentwicklung"
      ],
      "out_of_scope": [
        "Revision zum EuGH / BGH",
        "Parallelrechtsmittel in anderen Jurisdiktionen",
        "Verfassungsbeschwerde",
        "Vorlage an EuGH (Vorabentscheidungsverfahren)"
      ],
      "questions": [],
      "assumptions": "Nichtigkeitsklage vor EuG oder Beschwerde vor OLG, 1 Instanz. Optional.",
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
      "id": "wp-6-1-follow-on-defense",
      "title": "Follow-on Damages Verteidigung",
      "description": "Verteidigung gegen Schadensersatzklagen geschaedigter Dritter",
      "bucket_id": "phase-post-decision",
      "phase_id": "phase-post-decision",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Pruefung und Bewertung eingehender Schadensersatzklagen",
        "Erstellung der Klageerwiderung (Follow-on Damages Defence)",
        "Analyse und Geltendmachung der Passing-On-Defence",
        "Bestreiten der Schadenshoehe und Kausalitaet",
        "Pruefung der Bindungswirkung der Behoerden-Entscheidung",
        "Beratung zur gesamtschuldnerischen Haftung und Regressanspruechen",
        "Koordination mit anderen Kartellbeteiligten (Contribution Claims)",
        "Vorbereitung auf Offenlegungsantraege (Disclosure Requests)"
      ],
      "out_of_scope": [
        "Oekonomisches Gegengutachten zur Schadenshoehe",
        "Verteidigung in Sammelklagen / Musterverfahren",
        "Verteidigung vor auslaendischen Gerichten",
        "Mediations- oder Schiedsverfahren",
        "Versicherungsdeckungsklage"
      ],
      "questions": [],
      "assumptions": "1-3 Follow-on Claims in 1-2 Jurisdiktionen. Optional - abhaengig von Kaeufer-Claims.",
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
      "id": "wp-6-2-compliance-program",
      "title": "Kartellrechts-Compliance-Programm",
      "description": "Aufbau oder Ueberarbeitung des kartellrechtlichen Compliance-Programms",
      "bucket_id": "phase-post-decision",
      "phase_id": "phase-post-decision",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Bestandsaufnahme des bestehenden Compliance-Programms",
        "Risiko-Assessment (kartellrechtliche Risikobereiche identifizieren)",
        "Erstellung / Ueberarbeitung der Kartellrechts-Compliance-Richtlinie",
        "Erstellung von Verhaltenskodex-Ergaenzungen (No-Poach, Informationsaustausch)",
        "Schulungskonzept entwickeln (Management und Mitarbeiter)",
        "Durchfuehrung von Compliance-Schulungen",
        "Einrichtung eines Hinweisgebersystems / Whistleblower-Hotline",
        "Monitoring- und Audit-Konzept",
        "Dokumentation fuer potenzielle Bussgeld-Minderung"
      ],
      "out_of_scope": [
        "Operative Implementierung des Compliance-Management-Systems",
        "IT-Umsetzung (Compliance-Software, Monitoring-Tools)",
        "Laufendes Compliance-Monitoring (Retainer-Basis)",
        "Zertifizierung des Compliance-Programms",
        "Schulungen an auslaendischen Standorten"
      ],
      "questions": [],
      "assumptions": "Mittelgrosses Unternehmen, 1 Jurisdiktion, 3-5 Risikobereiche",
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
      "id": "wp-6-3-regulatory-reporting",
      "title": "Regulatorisches Reporting & Bussgeld-Zahlung",
      "description": "Abwicklung der Bussgeld-Zahlung und regulatorische Nachpflichten",
      "bucket_id": "phase-post-decision",
      "phase_id": "phase-post-decision",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Beratung zur Bussgeld-Zahlungsmodalitaet und -frist",
        "Pruefung von Ratenzahlung oder Sicherheitsleistung",
        "Beratung zu steuerlicher Abzugsfaehigkeit des Bussgeldes",
        "Erfuellung von Berichts- und Meldepflichten",
        "Monitoring der Auflagen-Erfuellung",
        "Koordination mit Wirtschaftspruefern zur bilanziellen Erfassung"
      ],
      "out_of_scope": [
        "Steuerliche Detailberatung zur Bussgeld-Behandlung",
        "Verhandlung ueber Zahlungserleichterungen",
        "Insolvenzrechtliche Beratung bei Zahlungsunfaehigkeit",
        "Gesellschaftsrechtliche Haftungsansprueche gegen Geschaeftsfuehrer"
      ],
      "questions": [],
      "assumptions": "1 Bussgeld, 1 Jurisdiktion",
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
      "id": "wp-6-4-no-poach-remediation",
      "title": "No-Poach / Arbeitsmarkt-Remediation",
      "description": "Spezifische Massnahmen bei No-Poach/Wage-Fixing-Kartellverfahren",
      "bucket_id": "phase-post-decision",
      "phase_id": "phase-post-decision",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Analyse der arbeitsrechtlichen Implikationen des Kartellverstosses",
        "Beratung zur Beendigung von No-Poach-Vereinbarungen",
        "Pruefung von Schadensersatzanspruechen betroffener Arbeitnehmer",
        "Beratung zur Anpassung von Gehaltsstrukturen und Recruiting-Praktiken",
        "Abstimmung zwischen Kartell- und Arbeitsrecht",
        "Compliance-Schulung zu No-Poach / Wage-Fixing",
        "Dokumentation der Remediation fuer die Behoerde"
      ],
      "out_of_scope": [
        "Arbeitsrechtliche Einzelklagen verteidigen",
        "Kollektivrechtliche Verhandlungen mit Gewerkschaften",
        "Gehaltsanpassungsprogramme umsetzen",
        "Schadensersatzzahlungen an Arbeitnehmer verhandeln",
        "Arbeitsmarkt-oekonomische Gutachten"
      ],
      "questions": [],
      "assumptions": "No-Poach/Wage-Fixing als Teil des Kartellverstosses (wie Glovo-Fall). Optional.",
      "pricing_type": "cap",
      "fee_model": "Cap",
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

export const ANTITRUST_META = {
  name: "Kartellrecht / Antitrust (Standard)",
  description: "Standardvorgehensmodell fuer Kartellrechtsmandate. 6 Phasen, 23 Arbeitspakete.",
  mandate_type: "compliance" as const
};
