-- Update the company template with the full M&A structure and correct name
UPDATE company_templates 
SET 
  name = 'M&A Full Process',
  phases = '{
    "phases": [
      {
        "id": "preparation",
        "title": "Phase 1: Vorbereitung", 
        "color": "bg-blue-100 border-blue-200",
        "position": 0
      },
      {
        "id": "due-diligence",
        "title": "Phase 2: Due Diligence",
        "color": "bg-green-100 border-green-200", 
        "position": 1
      },
      {
        "id": "negotiation",
        "title": "Phase 3: Verhandlung",
        "color": "bg-yellow-100 border-yellow-200",
        "position": 2
      },
      {
        "id": "signing", 
        "title": "Phase 4: Signing",
        "color": "bg-orange-100 border-orange-200",
        "position": 3
      },
      {
        "id": "closing",
        "title": "Phase 5: Closing", 
        "color": "bg-purple-100 border-purple-200",
        "position": 4
      },
      {
        "id": "post-closing",
        "title": "Phase 6: Post-Closing",
        "color": "bg-gray-100 border-gray-200", 
        "position": 5
      }
    ],
    "workPackages": [
      {
        "id": "prep-1",
        "title": "Mandats-Kickoff & Governance",
        "description": "Projektplan, Kommunikationsregeln, Risiko-Register",
        "bucket_id": "preparation",
        "fee_model": "Aufwand",
        "position": 0
      },
      {
        "id": "prep-2", 
        "title": "Mandats-Scoping & Budget/AFA-Rahmen",
        "description": "Leistungsrahmen, Phasen-Budget, AFA-Design",
        "bucket_id": "preparation",
        "fee_model": "Festpreis", 
        "position": 1
      },
      {
        "id": "dd-1",
        "title": "DD-Planung & Checklisten", 
        "description": "Scopes pro Werkstrom, Materialitäts-Schwellen",
        "bucket_id": "due-diligence",
        "fee_model": "Festpreis",
        "position": 0
      },
      {
        "id": "dd-2",
        "title": "Corporate & Cap Table Review",
        "description": "Satzung, Beteiligungen, Optionen", 
        "bucket_id": "due-diligence",
        "fee_model": "Aufwand",
        "position": 1
      },
      {
        "id": "neg-1",
        "title": "Vertragsverhandlung",
        "description": "Term Sheet, SPA Drafting, Verhandlungsrunden",
        "bucket_id": "negotiation", 
        "fee_model": "Cap",
        "position": 0
      },
      {
        "id": "sign-1",
        "title": "Signing Process",
        "description": "Finalisierung, Signing Koordination, CP-Erfüllung",
        "bucket_id": "signing",
        "fee_model": "Festpreis",
        "position": 0
      },
      {
        "id": "close-1", 
        "title": "Closing Execution",
        "description": "Vollzug, Registeranmeldungen, Zahlungsabwicklung", 
        "bucket_id": "closing",
        "fee_model": "Aufwand",
        "position": 0
      },
      {
        "id": "post-1",
        "title": "Post-Closing Integration",
        "description": "Integration Support, Warranty Claims, Dispute Resolution",
        "bucket_id": "post-closing", 
        "fee_model": "Aufwand", 
        "position": 0
      }
    ]
  }'::jsonb,
  updated_at = now()
WHERE id = 'feb0c785-b0af-4742-b85a-7a09de624a8c';