-- Update the M&A Full Process company template with exact work packages from the matter mandate
UPDATE company_templates 
SET phases = '{
  "phases": [
    {
      "id": "preparation",
      "title": "Phase 1: Vorbereitung", 
      "position": 0,
      "color": "bg-blue-100 border-blue-200"
    },
    {
      "id": "due_diligence", 
      "title": "Phase 2: Due Diligence",
      "position": 1,
      "color": "bg-green-100 border-green-200"
    },
    {
      "id": "negotiation",
      "title": "Phase 3: Verhandlung", 
      "position": 2,
      "color": "bg-yellow-100 border-yellow-200"
    },
    {
      "id": "signing",
      "title": "Phase 4: Signing",
      "position": 3, 
      "color": "bg-orange-100 border-orange-200"
    },
    {
      "id": "closing",
      "title": "Phase 5: Closing",
      "position": 4,
      "color": "bg-purple-100 border-purple-200"
    },
    {
      "id": "post_closing",
      "title": "Phase 6: Post-Closing",
      "position": 5,
      "color": "bg-gray-100 border-gray-200"
    }
  ],
  "workPackages": [
    {
      "id": "wp-70bcb6ee-ea89-4caf-93bd-746c57630ef3",
      "bucket_id": "preparation",
      "title": "Projektplan erstellen",
      "description": "Zeitplan und Meilensteine definieren",
      "fee_model": "Aufwand",
      "position": 0,
      "in_scope": [],
      "out_of_scope": [],
      "pricing_details": {},
      "assumptions": ""
    },
    {
      "id": "wp-2f1eb4e6-ec5b-4021-9546-0a474d16c94b", 
      "bucket_id": "preparation",
      "title": "Team zusammenstellen",
      "description": "Interne und externe Berater identifizieren und beauftragen",
      "fee_model": "Aufwand",
      "position": 1,
      "in_scope": [],
      "out_of_scope": [],
      "pricing_details": {},
      "assumptions": ""
    },
    {
      "id": "wp-ca23ff9d-6bf9-4b54-af39-a17671e53b0b",
      "bucket_id": "preparation", 
      "title": "Test Card 050925",
      "description": "Entwurf und Finalisierung des Mandatsschreibens",
      "fee_model": "Aufwand",
      "position": 2,
      "in_scope": ["Test"],
      "out_of_scope": ["OOS"],
      "pricing_details": {},
      "assumptions": "Annahme"
    },
    {
      "id": "wp-38341566-389d-4cc7-b327-95c018ec13d2",
      "bucket_id": "preparation",
      "title": "Vertraulichkeitsvereinbarungen", 
      "description": "NDAs mit allen Beteiligten abschließen",
      "fee_model": "Aufwand",
      "position": 3,
      "in_scope": [],
      "out_of_scope": [],
      "pricing_details": {},
      "assumptions": ""
    },
    {
      "id": "wp-9db7f422-e618-4e7a-b958-19d1e77bcdd5",
      "bucket_id": "due_diligence",
      "title": "Commercial Due Diligence",
      "description": "Markt- und Wettbewerbsanalyse", 
      "fee_model": "Aufwand",
      "position": 0,
      "in_scope": [],
      "out_of_scope": [],
      "pricing_details": {},
      "assumptions": ""
    },
    {
      "id": "wp-83340610-aafc-4303-b2a5-02fc8b835a7b",
      "bucket_id": "due_diligence",
      "title": "Datenraum aufsetzen",
      "description": "Virtuellen Datenraum strukturieren und einrichten",
      "fee_model": "Aufwand", 
      "position": 1,
      "in_scope": [],
      "out_of_scope": [],
      "pricing_details": {},
      "assumptions": ""
    },
    {
      "id": "wp-c31cf6f5-7b38-44a1-b60c-16f2b77fa283",
      "bucket_id": "due_diligence",
      "title": "Financial Due Diligence",
      "description": "Finanzprüfung durch externe Berater",
      "fee_model": "Aufwand",
      "position": 2,
      "in_scope": [],
      "out_of_scope": [],
      "pricing_details": {},
      "assumptions": ""
    },
    {
      "id": "wp-4d2a31c5-6ba1-4054-a668-7cdff67b666b",
      "bucket_id": "due_diligence", 
      "title": "Legal Due Diligence",
      "description": "Rechtsprüfung wichtiger Verträge und Compliance",
      "fee_model": "Aufwand",
      "position": 3,
      "in_scope": [],
      "out_of_scope": [],
      "pricing_details": {},
      "assumptions": ""
    },
    {
      "id": "wp-769a434d-2590-4949-a46b-08ebf5647ea3",
      "bucket_id": "due_diligence",
      "title": "Tax Due Diligence", 
      "description": "Steuerliche Prüfung und Strukturierung",
      "fee_model": "Aufwand",
      "position": 4,
      "in_scope": [],
      "out_of_scope": [],
      "pricing_details": {},
      "assumptions": ""
    },
    {
      "id": "wp-9419bf27-f794-4eb0-9117-d8069438146d",
      "bucket_id": "negotiation",
      "title": "Bewertung finalisieren",
      "description": "Endgültige Unternehmensbewertung",
      "fee_model": "Aufwand",
      "position": 0,
      "in_scope": [],
      "out_of_scope": [],
      "pricing_details": {},
      "assumptions": ""
    },
    {
      "id": "wp-3c942afb-383d-4723-8f62-68cd1cc8799b", 
      "bucket_id": "negotiation",
      "title": "Kaufvertragsverhandlung",
      "description": "Share Purchase Agreement aushandeln",
      "fee_model": "Aufwand",
      "position": 1,
      "in_scope": [],
      "out_of_scope": [],
      "pricing_details": {},
      "assumptions": ""
    },
    {
      "id": "wp-e11fa15c-ba5f-443e-a496-aa5af4e9c27d",
      "bucket_id": "negotiation",
      "title": "Letter of Intent",
      "description": "LOI verhandeln und unterzeichnen",
      "fee_model": "Aufwand", 
      "position": 2,
      "in_scope": [],
      "out_of_scope": [],
      "pricing_details": {},
      "assumptions": ""
    },
    {
      "id": "wp-b7279cc9-1c5b-4fc4-8e6a-4e8f3c2d1a0b",
      "bucket_id": "signing",
      "title": "Vollzugsbedingungen",
      "description": "Erfüllung der Vollzugsbedingungen überwachen",
      "fee_model": "Aufwand",
      "position": 0,
      "in_scope": [],
      "out_of_scope": [],
      "pricing_details": {},
      "assumptions": ""
    },
    {
      "id": "wp-signing-docs",
      "bucket_id": "signing", 
      "title": "Signing-Dokumentation",
      "description": "Finale Vertragsunterzeichnung und Dokumentation",
      "fee_model": "Festpreis",
      "position": 1,
      "in_scope": [],
      "out_of_scope": [],
      "pricing_details": {},
      "assumptions": ""
    },
    {
      "id": "wp-closing-exec",
      "bucket_id": "closing",
      "title": "Closing-Durchführung", 
      "description": "Vollzug der Transaktion und Übergabe",
      "fee_model": "Aufwand",
      "position": 0,
      "in_scope": [],
      "out_of_scope": [],
      "pricing_details": {},
      "assumptions": ""
    },
    {
      "id": "wp-post-integration",
      "bucket_id": "post_closing",
      "title": "Integration Support",
      "description": "Unterstützung bei der Post-Closing Integration",
      "fee_model": "Aufwand",
      "position": 0,
      "in_scope": [],
      "out_of_scope": [],
      "pricing_details": {},
      "assumptions": ""
    }
  ]
}'::jsonb
WHERE id = 'feb0c785-b0af-4742-b85a-7a09de624a8c';