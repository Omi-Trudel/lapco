-- Insert sample system templates
INSERT INTO public.system_templates (name, description, phases, mandate_type, status) VALUES
('M&A Full Process', 'Vollständiger Projektstrukturplan für M&A-Transaktionen mit allen Phasen von der Due Diligence bis zum Closing', 
 '[
   {
     "name": "Vorbereitung",
     "work_packages": [
       {"title": "Projektauftrag definieren", "activities": ["NDA-Verhandlung", "Projektteam aufstellen", "Zeitplan erstellen"]},
       {"title": "Datenraum vorbereiten", "activities": ["Dokumentenliste erstellen", "Kategorisierung", "Zugriffsrechte vergeben"]}
     ]
   },
   {
     "name": "Due Diligence",
     "work_packages": [
       {"title": "Legal DD", "activities": ["Gesellschaftsrecht prüfen", "Verträge analysieren", "Compliance bewerten"]},
       {"title": "Financial DD", "activities": ["Jahresabschlüsse prüfen", "Working Capital analysieren", "Bewertung erstellen"]}
     ]
   },
   {
     "name": "Closing",
     "work_packages": [
       {"title": "Vertragsverhandlung", "activities": ["Share Purchase Agreement", "Warranties & Indemnities", "Conditions Precedent"]},
       {"title": "Closing-Vorbereitung", "activities": ["Closing-Checkliste", "Vollmachten", "Unterschriftsrunde"]}
     ]
   }
 ]'::jsonb, 'corporate', 'active'),

('Due Diligence Lite', 'Schlanke Due-Diligence-Vorlage für kleinere Transaktionen und Carve-outs', 
 '[
   {
     "name": "DD-Vorbereitung",
     "work_packages": [
       {"title": "Scope Definition", "activities": ["DD-Bereiche festlegen", "Expertenteam bestimmen", "Zeitplan abstimmen"]},
       {"title": "Informationssammlung", "activities": ["Informationsanfrage versenden", "Datenraum-Zugang", "Management Presentations"]}
     ]
   },
   {
     "name": "DD-Durchführung",
     "work_packages": [
       {"title": "Commercial DD", "activities": ["Marktposition analysieren", "Geschäftsmodell bewerten", "Synergien identifizieren"]},
       {"title": "Risk Assessment", "activities": ["Key Risks identifizieren", "Mitigation-Strategien", "Deal-Breaker prüfen"]}
     ]
   }
 ]'::jsonb, 'corporate', 'active'),

('Arbeitsrecht Compliance', 'Standard-Vorlage für arbeitsrechtliche Compliance-Projekte', 
 '[
   {
     "name": "Ist-Analyse",
     "work_packages": [
       {"title": "Dokumentensammlung", "activities": ["Arbeitsverträge sammeln", "Betriebsvereinbarungen", "HR-Richtlinien"]},
       {"title": "Gap-Analyse", "activities": ["Rechtliche Anforderungen", "Best Practices", "Compliance-Lücken"]}
     ]
   },
   {
     "name": "Maßnahmenplan",
     "work_packages": [
       {"title": "Richtlinien-Update", "activities": ["Arbeitsverträge anpassen", "Neue Betriebsvereinbarungen", "Schulungskonzept"]},
       {"title": "Implementierung", "activities": ["Rollout-Plan", "Change Management", "Monitoring-System"]}
     ]
   }
 ]'::jsonb, 'employment', 'active'),

('IP-Portfolio Review', 'Umfassende Analyse und Bewertung von Intellectual Property-Portfolios', 
 '[
   {
     "name": "Portfolio-Mapping",
     "work_packages": [
       {"title": "IP-Inventar", "activities": ["Patente erfassen", "Marken auflisten", "Geschäftsgeheimnisse identifizieren"]},
       {"title": "Rechtsstand prüfen", "activities": ["Schutzrechte validieren", "Laufzeiten analysieren", "Verletzungsrisiken"]}
     ]
   },
   {
     "name": "Bewertung & Strategie",
     "work_packages": [
       {"title": "Wertanalyse", "activities": ["Marktrelevanz bewerten", "Technische Stärke", "Monetarisierungspotential"]},
       {"title": "Strategieentwicklung", "activities": ["Portfolio-Bereinigung", "Lizenzstrategien", "IP-Roadmap"]}
     ]
   }
 ]'::jsonb, 'ip', 'active')

ON CONFLICT (id) DO NOTHING;