-- Insert the four system templates for RFP creation
INSERT INTO public.system_templates (name, description, phases) VALUES 
(
  'Litigation',
  'Vorlage für Litigation-Mandate mit strukturierten Phasen',
  '[
    {
      "name": "Analyse & Bewertung",
      "description": "Erste Bewertung des Falls und rechtliche Analyse",
      "tasks": ["Fallanalyse", "Rechtsprüfung", "Risikobewertung"]
    },
    {
      "name": "Vorbereitung",
      "description": "Vorbereitung der Verfahrensunterlagen",
      "tasks": ["Dokumentensammlung", "Beweissicherung", "Strategie entwickeln"]
    },
    {
      "name": "Verfahren",
      "description": "Durchführung des gerichtlichen Verfahrens",
      "tasks": ["Schriftsätze", "Terminswahrnehmung", "Verhandlung"]
    },
    {
      "name": "Abschluss",
      "description": "Verfahrensabschluss und Nachbereitung",
      "tasks": ["Urteilsanalyse", "Vollstreckung", "Reporting"]
    }
  ]'::jsonb
),
(
  'M&A Transaktion',
  'Vorlage für Mergers & Acquisitions Transaktionen',
  '[
    {
      "name": "Due Diligence",
      "description": "Umfassende Prüfung des Zielunternehmens",
      "tasks": ["Legal DD", "Financial DD", "Commercial DD", "Tax DD"]
    },
    {
      "name": "Strukturierung",
      "description": "Transaktionsstruktur und Vertragsgestaltung",
      "tasks": ["Deal Structure", "Purchase Agreement", "Warranties & Indemnities"]
    },
    {
      "name": "Verhandlung",
      "description": "Vertragsverhandlungen und Finalisierung",
      "tasks": ["SPA Verhandlung", "Disclosure Letter", "Financing"]
    },
    {
      "name": "Closing",
      "description": "Transaktionsabschluss und Post-Closing",
      "tasks": ["Closing Conditions", "Signing & Closing", "Integration"]
    }
  ]'::jsonb
),
(
  'Panel Review',
  'Vorlage für die Überprüfung und Auswahl von Anwaltskanzleien',
  '[
    {
      "name": "Vorbereitung",
      "description": "Definition der Anforderungen und Kriterien",
      "tasks": ["Bedarfsanalyse", "Kriterien definieren", "RFP erstellen"]
    },
    {
      "name": "Ausschreibung",
      "description": "Kanzlei-Ausschreibung und Angebotseingänge",
      "tasks": ["Kanzlei-Ansprache", "Proposal Review", "Bewertung"]
    },
    {
      "name": "Auswahl",
      "description": "Finale Kanzlei-Auswahl und Verhandlung",
      "tasks": ["Shortlist", "Interviews", "Fee Negotiation"]
    },
    {
      "name": "Onboarding",
      "description": "Integration der ausgewählten Kanzleien",
      "tasks": ["Panel Agreement", "Onboarding", "KPIs definieren"]
    }
  ]'::jsonb
),
(
  'Secondment',
  'Vorlage für Secondment-Programme und Personalaustausch',
  '[
    {
      "name": "Planung",
      "description": "Secondment-Planung und Anforderungsanalyse",
      "tasks": ["Skill Assessment", "Position Definition", "Timeline Planning"]
    },
    {
      "name": "Auswahl",
      "description": "Kandidatenauswahl und Matching",
      "tasks": ["Candidate Sourcing", "Interview Process", "Skill Matching"]
    },
    {
      "name": "Setup",
      "description": "Secondment-Vereinbarung und Vorbereitung",
      "tasks": ["Contract Setup", "Onboarding Prep", "Goal Setting"]
    },
    {
      "name": "Management",
      "description": "Laufende Betreuung und Evaluation",
      "tasks": ["Progress Monitoring", "Feedback Sessions", "Performance Review"]
    }
  ]'::jsonb
);