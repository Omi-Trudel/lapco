-- Create default system template for Panel matter type
INSERT INTO system_templates (name, matter_type, description, phases, status)
VALUES (
  'Panel Management Template',
  'panel',
  'Comprehensive template for managing external counsel panels from strategy through ongoing management',
  '{
    "buckets": [
      {
        "id": "bucket_strategy",
        "title": "Panel Strategy Definition",
        "position": 0
      },
      {
        "id": "bucket_prequalification",
        "title": "Pre-Qualification",
        "position": 1
      },
      {
        "id": "bucket_selection",
        "title": "Panel Selection",
        "position": 2
      },
      {
        "id": "bucket_onboarding",
        "title": "Onboarding",
        "position": 3
      },
      {
        "id": "bucket_management",
        "title": "Panel Management",
        "position": 4
      }
    ],
    "workPackages": [
      {
        "id": "wp_scope",
        "title": "Panel Scope and Objectives",
        "description": "Define the strategic scope and objectives for the external counsel panel",
        "bucket_id": "bucket_strategy",
        "position": 0,
        "in_scope": ["Panel coverage areas", "Matter types to be included", "Expected panel size", "Geographic coverage requirements"],
        "out_of_scope": ["Individual matter assignments", "Specific rate negotiations"],
        "assumptions": "Panel will cover multiple practice areas and jurisdictions",
        "pricing_type": "aufwand",
        "questions": []
      },
      {
        "id": "wp_matter_types",
        "title": "Matter Types Covered",
        "description": "Specify which matter types and practice areas the panel will cover",
        "bucket_id": "bucket_strategy",
        "position": 1,
        "in_scope": ["Practice area definitions", "Matter complexity levels", "Volume expectations"],
        "out_of_scope": ["Specific matter allocation"],
        "assumptions": "Multiple practice areas will be covered",
        "pricing_type": "aufwand",
        "questions": []
      },
      {
        "id": "wp_geographic",
        "title": "Geographic Requirements",
        "description": "Define geographic and jurisdictional coverage requirements",
        "bucket_id": "bucket_strategy",
        "position": 2,
        "in_scope": ["Required jurisdictions", "Local presence requirements", "Language capabilities"],
        "out_of_scope": ["Office visit requirements"],
        "assumptions": "Multi-jurisdictional coverage may be required",
        "pricing_type": "aufwand",
        "questions": []
      },
      {
        "id": "wp_diversity",
        "title": "Diversity Requirements",
        "description": "Establish diversity and inclusion criteria for panel composition",
        "bucket_id": "bucket_strategy",
        "position": 3,
        "in_scope": ["Diversity metrics", "Inclusion commitments", "Reporting requirements"],
        "out_of_scope": ["Individual matter staffing"],
        "assumptions": "Diversity is a key selection criterion",
        "pricing_type": "aufwand",
        "questions": []
      },
      {
        "id": "wp_eligibility",
        "title": "Firm Eligibility Criteria",
        "description": "Define minimum eligibility requirements for panel consideration",
        "bucket_id": "bucket_prequalification",
        "position": 0,
        "in_scope": ["Minimum firm size", "Practice area expertise", "Years in business", "Client references"],
        "out_of_scope": ["Final selection criteria"],
        "assumptions": "All firms must meet baseline requirements",
        "pricing_type": "aufwand",
        "questions": []
      },
      {
        "id": "wp_financial",
        "title": "Financial Stability Check",
        "description": "Verify financial stability and professional liability insurance",
        "bucket_id": "bucket_prequalification",
        "position": 1,
        "in_scope": ["Financial statements review", "Insurance verification", "Credit checks"],
        "out_of_scope": ["Detailed financial audits"],
        "assumptions": "Firms must demonstrate financial stability",
        "pricing_type": "aufwand",
        "questions": []
      },
      {
        "id": "wp_conflict",
        "title": "Conflict Check",
        "description": "Conduct comprehensive conflict of interest screening",
        "bucket_id": "bucket_prequalification",
        "position": 2,
        "in_scope": ["Conflict screening", "Related parties check", "Competitor representation review"],
        "out_of_scope": ["Matter-by-matter conflict checks"],
        "assumptions": "No material conflicts exist",
        "pricing_type": "aufwand",
        "questions": []
      },
      {
        "id": "wp_insurance",
        "title": "Insurance Verification",
        "description": "Verify professional liability and cyber insurance coverage",
        "bucket_id": "bucket_prequalification",
        "position": 3,
        "in_scope": ["PI insurance limits", "Cyber insurance", "Certificate verification"],
        "out_of_scope": ["Claims history"],
        "assumptions": "Minimum insurance thresholds apply",
        "pricing_type": "aufwand",
        "questions": []
      },
      {
        "id": "wp_rfp_prep",
        "title": "RFP Preparation",
        "description": "Prepare and distribute comprehensive panel RFP to qualified firms",
        "bucket_id": "bucket_selection",
        "position": 0,
        "in_scope": ["RFP document creation", "Scope definition", "Timeline establishment", "Distribution to qualified firms"],
        "out_of_scope": ["Individual responses"],
        "assumptions": "Multiple qualified firms will respond",
        "pricing_type": "aufwand",
        "questions": []
      },
      {
        "id": "wp_evaluation",
        "title": "Proposal Evaluation",
        "description": "Systematically evaluate and score all panel proposals",
        "bucket_id": "bucket_selection",
        "position": 1,
        "in_scope": ["Scoring criteria", "Team evaluation", "Interviews", "Reference checks"],
        "out_of_scope": ["Final selection decision"],
        "assumptions": "Objective scoring methodology will be used",
        "pricing_type": "aufwand",
        "questions": []
      },
      {
        "id": "wp_rate_negotiation",
        "title": "Rate Card Negotiation",
        "description": "Negotiate standardized rate cards with selected firms",
        "bucket_id": "bucket_selection",
        "position": 2,
        "in_scope": ["Rate card structure", "Pricing negotiations", "Discount agreements", "Rate caps"],
        "out_of_scope": ["Matter-specific pricing"],
        "assumptions": "Standard rate cards will apply across panel",
        "pricing_type": "festpreis",
        "questions": []
      },
      {
        "id": "wp_composition",
        "title": "Panel Composition Decision",
        "description": "Finalize panel composition and notify selected firms",
        "bucket_id": "bucket_selection",
        "position": 3,
        "in_scope": ["Final panel selection", "Notification letters", "Public announcement"],
        "out_of_scope": ["Contract negotiation"],
        "assumptions": "Panel will have optimal size and coverage",
        "pricing_type": "aufwand",
        "questions": []
      },
      {
        "id": "wp_agreements",
        "title": "Panel Agreements",
        "description": "Execute panel agreements with all selected firms",
        "bucket_id": "bucket_onboarding",
        "position": 0,
        "in_scope": ["Agreement drafting", "Terms negotiation", "Signature collection", "Effective dates"],
        "out_of_scope": ["Individual matter agreements"],
        "assumptions": "Standard panel terms will apply",
        "pricing_type": "aufwand",
        "questions": []
      },
      {
        "id": "wp_rate_finalization",
        "title": "Rate Card Finalization",
        "description": "Finalize and document all rate cards in the system",
        "bucket_id": "bucket_onboarding",
        "position": 1,
        "in_scope": ["Rate card upload", "System configuration", "Rate verification"],
        "out_of_scope": ["Rate adjustments"],
        "assumptions": "Rates are locked for panel term",
        "pricing_type": "aufwand",
        "questions": []
      },
      {
        "id": "wp_system_access",
        "title": "System Access Setup",
        "description": "Provision system access for all panel member firms",
        "bucket_id": "bucket_onboarding",
        "position": 2,
        "in_scope": ["User account creation", "Access permissions", "System training", "Documentation"],
        "out_of_scope": ["Ongoing technical support"],
        "assumptions": "All firms have necessary IT capabilities",
        "pricing_type": "aufwand",
        "questions": []
      },
      {
        "id": "wp_training",
        "title": "Training and Guidelines",
        "description": "Conduct training and distribute panel guidelines to all members",
        "bucket_id": "bucket_onboarding",
        "position": 3,
        "in_scope": ["Training sessions", "Guidelines documentation", "Best practices", "Contact information"],
        "out_of_scope": ["Ongoing training"],
        "assumptions": "Initial training will be sufficient",
        "pricing_type": "aufwand",
        "questions": []
      },
      {
        "id": "wp_monitoring",
        "title": "Performance Monitoring",
        "description": "Establish ongoing performance monitoring and reporting",
        "bucket_id": "bucket_management",
        "position": 0,
        "in_scope": ["KPI tracking", "Quarterly reports", "Performance dashboards", "Feedback collection"],
        "out_of_scope": ["Individual matter reviews"],
        "assumptions": "Regular performance data will be available",
        "pricing_type": "aufwand",
        "questions": []
      },
      {
        "id": "wp_annual_review",
        "title": "Annual Review",
        "description": "Conduct comprehensive annual panel review and evaluation",
        "bucket_id": "bucket_management",
        "position": 1,
        "in_scope": ["Annual performance review", "Panel composition assessment", "Satisfaction surveys", "Improvement recommendations"],
        "out_of_scope": ["Mid-year reviews"],
        "assumptions": "Annual reviews will drive panel optimization",
        "pricing_type": "aufwand",
        "questions": []
      },
      {
        "id": "wp_rate_updates",
        "title": "Rate Card Updates",
        "description": "Manage periodic rate card updates and negotiations",
        "bucket_id": "bucket_management",
        "position": 2,
        "in_scope": ["Rate review schedule", "Update negotiations", "Market benchmarking", "Rate approvals"],
        "out_of_scope": ["Retroactive rate changes"],
        "assumptions": "Rates will be reviewed annually",
        "pricing_type": "aufwand",
        "questions": []
      },
      {
        "id": "wp_refresh",
        "title": "Panel Refresh Cycle",
        "description": "Manage panel refresh process including additions and removals",
        "bucket_id": "bucket_management",
        "position": 3,
        "in_scope": ["Refresh schedule", "Addition process", "Removal criteria", "Transition management"],
        "out_of_scope": ["Emergency removals"],
        "assumptions": "Panel will be refreshed every 2-3 years",
        "pricing_type": "aufwand",
        "questions": []
      }
    ]
  }'::jsonb,
  'active'
);