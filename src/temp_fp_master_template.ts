/**
 * Foodpanda SEA - Vendor Due Diligence (Sell-Side Share Deal) - Standard Template Seed Data
 *
 * Vendor Due Diligence board for Foodpanda SEA divestiture. Covers corporate/regulatory, commercial/IP, employment, data privacy, litigation, and reporting across 7 jurisdictions.
 *
 * 6 phases, 22 work packages
 *
 * Compatible with: matter_templates.phases JSONB, WorkPackageService, TemplateWorkflowBoard
 */

import { TemplateData } from '@/types/workpackage';

export const FP_SEA_VDD_TEMPLATE: TemplateData = {
  "buckets": [
    {
      "id": "phase-vdd-scoping-data-room",
      "title": "VDD Scoping & Data Room",
      "position": 0,
      "color": "bg-slate-100 border-slate-300"
    },
    {
      "id": "phase-corporate-structural-dd",
      "title": "Corporate & Structural DD",
      "position": 1,
      "color": "bg-emerald-100 border-emerald-300"
    },
    {
      "id": "phase-material-contracts-commercial-dd",
      "title": "Material Contracts & Commercial DD",
      "position": 2,
      "color": "bg-amber-100 border-amber-300"
    },
    {
      "id": "phase-litigation-claims-regulatory",
      "title": "Litigation, Claims & Regulatory",
      "position": 3,
      "color": "bg-purple-100 border-purple-300"
    },
    {
      "id": "phase-ip-technology-data",
      "title": "IP, Technology & Data",
      "position": 4,
      "color": "bg-blue-100 border-blue-300"
    },
    {
      "id": "phase-vdd-report-disclosure",
      "title": "VDD Report & Disclosure",
      "position": 5,
      "color": "bg-green-100 border-green-300"
    }
  ],
  "workPackages": [
    {
      "id": "wp-1-1-vdd-scope-definition",
      "title": "VDD Scope Definition",
      "description": "Define scope of sell-side legal DD; agree topic list with DH; align with buyer expectations (based on Taiwan/Uber precedent).",
      "bucket_id": "phase-vdd-scoping-data-room",
      "phase_id": "phase-vdd-scoping-data-room",
      "position": 0,
      "status": "open",
      "in_scope": [
        "VDD scope document",
        "Topic matrix per jurisdiction",
        "Materiality thresholds"
      ],
      "out_of_scope": [
        "Commercial/financial DD (separate advisor)"
      ],
      "questions": [],
      "assumptions": "",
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
      "id": "wp-1-2-information-request-list",
      "title": "Information Request List",
      "description": "Prepare comprehensive document request list per entity covering corporate, contracts, litigation, employment, IP, regulatory, real estate, insurance.",
      "bucket_id": "phase-vdd-scoping-data-room",
      "phase_id": "phase-vdd-scoping-data-room",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Master IRL (Information Request List)",
        "Entity-specific supplements",
        "Priority classification"
      ],
      "out_of_scope": [
        "Document collection from business (DH internal)"
      ],
      "questions": [],
      "assumptions": "",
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
      "id": "wp-1-3-virtual-data-room-setup",
      "title": "Virtual Data Room Setup",
      "description": "Structure VDR index; establish access protocols; upload and index initial document population.",
      "bucket_id": "phase-vdd-scoping-data-room",
      "phase_id": "phase-vdd-scoping-data-room",
      "position": 2,
      "status": "open",
      "in_scope": [
        "VDR index (mirroring IRL structure)",
        "Access matrix (DH team, advisors, buyer  -  phased)",
        "VDR provider selection support"
      ],
      "out_of_scope": [
        "VDR licence costs (DH cost)"
      ],
      "questions": [],
      "assumptions": "",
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
      "id": "wp-1-4-vdd-project-management",
      "title": "VDD Project Management",
      "description": "Ongoing coordination of document collection, jurisdiction-by-jurisdiction progress tracking, escalation of gaps.",
      "bucket_id": "phase-vdd-scoping-data-room",
      "phase_id": "phase-vdd-scoping-data-room",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Weekly progress tracker",
        "Gap analysis reports",
        "Escalation memos to DH legal"
      ],
      "out_of_scope": [
        "Chasing business units for documents (DH internal)"
      ],
      "questions": [],
      "assumptions": "",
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
      "id": "wp-2-1-entity-verification-org-chart",
      "title": "Entity Verification & Org Chart",
      "description": "Verify incorporation details, registered office, directors, shareholders, share capital for all ~10+ entities; produce verified org chart.",
      "bucket_id": "phase-corporate-structural-dd",
      "phase_id": "phase-corporate-structural-dd",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Verified entity schedule",
        "Org chart with ownership percentages",
        "Director/officer matrix"
      ],
      "out_of_scope": [
        "Historical corporate actions (unless material)"
      ],
      "questions": [],
      "assumptions": "",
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
      "id": "wp-2-2-constitutional-documents-review",
      "title": "Constitutional Documents Review",
      "description": "Review MOA/AOA (or equivalent) per entity for transfer restrictions, pre-emption rights, board approval requirements, change-of-control provisions.",
      "bucket_id": "phase-corporate-structural-dd",
      "phase_id": "phase-corporate-structural-dd",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Constitutional document summary per entity",
        "Transfer restriction analysis",
        "Action items for consents needed"
      ],
      "out_of_scope": [
        "Amending constitutional documents (SPA matter)"
      ],
      "questions": [],
      "assumptions": "",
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
      "id": "wp-2-3-intercompany-agreements-analysis",
      "title": "Intercompany Agreements Analysis",
      "description": "Review all intercompany agreements (management fees, IP licences, cost allocations, cash pooling, guarantees); assess termination/novation requirements.",
      "bucket_id": "phase-corporate-structural-dd",
      "phase_id": "phase-corporate-structural-dd",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Intercompany agreement register",
        "Termination/novation analysis",
        "SPA implications (survive vs. terminate)"
      ],
      "out_of_scope": [
        "Renegotiation of intercompany terms (commercial)"
      ],
      "questions": [],
      "assumptions": "",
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
      "id": "wp-2-4-corporate-housekeeping-issues",
      "title": "Corporate Housekeeping Issues",
      "description": "Identify and flag any corporate defects: overdue filings, missing resolutions, unauthorised share issuances, dormant entities.",
      "bucket_id": "phase-corporate-structural-dd",
      "phase_id": "phase-corporate-structural-dd",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Housekeeping issues register",
        "Remediation recommendations",
        "Priority matrix (must-fix vs. disclosure)"
      ],
      "out_of_scope": [
        "Remediation execution (DH legal / local counsel)"
      ],
      "questions": [],
      "assumptions": "",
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
      "id": "wp-3-1-key-commercial-contracts",
      "title": "Key Commercial Contracts",
      "description": "Review material vendor agreements, restaurant/merchant partner agreements, logistics/rider framework agreements; identify change-of-control triggers.",
      "bucket_id": "phase-material-contracts-commercial-dd",
      "phase_id": "phase-material-contracts-commercial-dd",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Material contract summary (top 20-30 per jurisdiction)",
        "CoC trigger register",
        "Consent requirement matrix"
      ],
      "out_of_scope": [
        "Review of every individual restaurant agreement (template only)"
      ],
      "questions": [],
      "assumptions": "",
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
      "id": "wp-3-2-technology-platform-agreements",
      "title": "Technology & Platform Agreements",
      "description": "Review technology licences, SaaS agreements, payment processing agreements, API partnerships; assess transferability and termination risk.",
      "bucket_id": "phase-material-contracts-commercial-dd",
      "phase_id": "phase-material-contracts-commercial-dd",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Technology agreement summary",
        "Licence transferability analysis",
        "Payment processor notification requirements"
      ],
      "out_of_scope": [
        "Source code review (CTO / technical DD)"
      ],
      "questions": [],
      "assumptions": "",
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
      "id": "wp-3-3-real-estate-lease-review",
      "title": "Real Estate & Lease Review",
      "description": "Review office leases, dark store/warehouse leases, cloud kitchen agreements; identify CoC clauses and break costs.",
      "bucket_id": "phase-material-contracts-commercial-dd",
      "phase_id": "phase-material-contracts-commercial-dd",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Lease register per jurisdiction",
        "CoC/consent requirements",
        "Break cost estimates",
        "Lease expiry timeline"
      ],
      "out_of_scope": [
        "Lease renegotiation (commercial decision)"
      ],
      "questions": [],
      "assumptions": "",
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
      "id": "wp-3-4-insurance-programme-review",
      "title": "Insurance Programme Review",
      "description": "Review existing insurance coverage (D&O, PI, cyber, property); assess adequacy for transaction; identify tail coverage needs.",
      "bucket_id": "phase-material-contracts-commercial-dd",
      "phase_id": "phase-material-contracts-commercial-dd",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Insurance programme summary",
        "Gap analysis",
        "Tail coverage recommendation",
        "Run-off policy requirements"
      ],
      "out_of_scope": [
        "Insurance placement (broker responsibility)"
      ],
      "questions": [],
      "assumptions": "",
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
      "id": "wp-4-1-litigation-claims-register",
      "title": "Litigation & Claims Register",
      "description": "Compile all pending, threatened, and recently settled litigation/claims across all entities; assess financial exposure and SPA disclosure implications.",
      "bucket_id": "phase-litigation-claims-regulatory",
      "phase_id": "phase-litigation-claims-regulatory",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Litigation register per entity",
        "Exposure assessment (probable, possible, remote)",
        "SPA disclosure recommendations"
      ],
      "out_of_scope": [
        "Conduct of ongoing litigation (existing counsel)"
      ],
      "questions": [],
      "assumptions": "",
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
      "id": "wp-4-2-regulatory-investigations-fines",
      "title": "Regulatory Investigations & Fines",
      "description": "Review regulatory investigation history (competition, consumer protection, data protection, labour); assess ongoing exposure; EU cartel fine relevance.",
      "bucket_id": "phase-litigation-claims-regulatory",
      "phase_id": "phase-litigation-claims-regulatory",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Regulatory issues summary",
        "Connection to EU cartel fine analysis",
        "Individual entity exposure analysis"
      ],
      "out_of_scope": [
        "Defence of ongoing investigations (existing counsel)"
      ],
      "questions": [],
      "assumptions": "EUR 329M EU cartel fine (Glovo) is at DH SE level, not Foodpanda entity level  -  but interconnection to be verified.",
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
      "id": "wp-4-3-data-protection-privacy-compliance",
      "title": "Data Protection & Privacy Compliance",
      "description": "Assess PDPA compliance (Singapore), PDPA equivalent compliance per jurisdiction; DPO appointments; data breach history; cross-border data transfer mechanisms.",
      "bucket_id": "phase-litigation-claims-regulatory",
      "phase_id": "phase-litigation-claims-regulatory",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Data protection compliance summary per entity",
        "DPIA register",
        "Breach notification history",
        "Cross-border transfer mechanism adequacy"
      ],
      "out_of_scope": [
        "Remediation of compliance gaps (operational)"
      ],
      "questions": [],
      "assumptions": "",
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
      "id": "wp-4-4-rider-labour-disputes",
      "title": "Rider & Labour Disputes",
      "description": "Compile rider-related disputes, misclassification claims, labour authority investigations; assess systemic risk across jurisdictions.",
      "bucket_id": "phase-litigation-claims-regulatory",
      "phase_id": "phase-litigation-claims-regulatory",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Rider dispute register",
        "Classification risk heat map",
        "Financial exposure estimate",
        "Cross-reference to Employment board findings"
      ],
      "out_of_scope": [
        "Individual dispute resolution (Employment board)"
      ],
      "questions": [],
      "assumptions": "",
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
      "id": "wp-5-1-ip-ownership-registration",
      "title": "IP Ownership & Registration",
      "description": "Verify ownership of \"foodpanda\" and related trademarks, domain names, app registrations; identify whether IP sits at Singapore HQ, Berlin, or elsewhere.",
      "bucket_id": "phase-ip-technology-data",
      "phase_id": "phase-ip-technology-data",
      "position": 0,
      "status": "open",
      "in_scope": [
        "IP register (marks, domains, apps)",
        "Ownership chain analysis",
        "Registration status per jurisdiction",
        "Encumbrances (pledges, licences to third parties)"
      ],
      "out_of_scope": [
        "IP valuation (commercial advisor)"
      ],
      "questions": [],
      "assumptions": "",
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
      "id": "wp-5-2-technology-stack-proprietary-software",
      "title": "Technology Stack & Proprietary Software",
      "description": "Map proprietary vs. licensed technology; open-source licence compliance; identify technology dependencies on DH Group systems post-closing.",
      "bucket_id": "phase-ip-technology-data",
      "phase_id": "phase-ip-technology-data",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Technology stack map",
        "Open-source audit summary",
        "DH Group dependency analysis",
        "Separation requirements"
      ],
      "out_of_scope": [
        "Detailed code audit (CTO / technical consultant)"
      ],
      "questions": [],
      "assumptions": "",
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
      "id": "wp-5-3-customer-business-data",
      "title": "Customer & Business Data",
      "description": "Assess scope and ownership of customer databases, rider databases, vendor databases, transaction data; data portability and retention obligations.",
      "bucket_id": "phase-ip-technology-data",
      "phase_id": "phase-ip-technology-data",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Data inventory per entity",
        "Ownership/controller analysis",
        "Retention obligation summary",
        "Portability framework for SPA"
      ],
      "out_of_scope": [
        "Data migration planning (CTO / operational)"
      ],
      "questions": [],
      "assumptions": "",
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
      "id": "wp-6-1-vdd-report-drafting",
      "title": "VDD Report Drafting",
      "description": "Compile findings into structured VDD report covering all workstreams; executive summary with traffic-light risk assessment.",
      "bucket_id": "phase-vdd-report-disclosure",
      "phase_id": "phase-vdd-report-disclosure",
      "position": 0,
      "status": "open",
      "in_scope": [
        "VDD Report (full version, ~100-200 pages)",
        "Executive Summary (~10-15 pages)",
        "Traffic-light risk matrix"
      ],
      "out_of_scope": [
        "Translation into languages other than English"
      ],
      "questions": [],
      "assumptions": "",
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
      "id": "wp-6-2-management-presentation-support",
      "title": "Management Presentation Support",
      "description": "Prepare VDD-related slides for management presentation to buyer; support Q&A preparation.",
      "bucket_id": "phase-vdd-report-disclosure",
      "phase_id": "phase-vdd-report-disclosure",
      "position": 1,
      "status": "open",
      "in_scope": [
        "VDD contribution to management presentation (5-10 slides)",
        "Q&A briefing document",
        "Anticipated buyer concerns list"
      ],
      "out_of_scope": [
        "Full management presentation (investment bank)"
      ],
      "questions": [],
      "assumptions": "",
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
      "id": "wp-6-3-disclosure-letter-population",
      "title": "Disclosure Letter Population",
      "description": "Populate SPA disclosure schedules from VDD findings; coordinate with SPA counsel on materiality and disclosure standards.",
      "bucket_id": "phase-vdd-report-disclosure",
      "phase_id": "phase-vdd-report-disclosure",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Populated disclosure schedules",
        "Disclosure vs. warranty cross-reference matrix",
        "Items requiring specific indemnities"
      ],
      "out_of_scope": [
        "SPA negotiation of disclosure adequacy (Master board)"
      ],
      "questions": [],
      "assumptions": "",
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

export const FP_SEA_VDD_META = {
  name: "Foodpanda SEA - Vendor Due Diligence (Sell-Side Share Deal)",
  description: "Vendor Due Diligence board for Foodpanda SEA divestiture. Covers corporate/regulatory, commercial/IP, employment, data privacy, litigation, and reporting across 7 jurisdictions. 6 phases, 22 work packages.",
  mandate_type: "ma" as const
};
