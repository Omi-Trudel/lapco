/**
 * Commercial Contract Review & Negotiation - Standard Template
 *
 * Simple, universal template for the most common legal matter type:
 * reviewing, negotiating, and executing a commercial contract.
 *
 * 3 phases, 9 work packages, 3 pricing models:
 * - Phase 1: Intake & Initial Review (conflict check, risk assessment, full markup)
 * - Phase 2: Negotiation & Redrafting (strategy, negotiation support, version management)
 * - Phase 3: Finalization & Execution (sign-off, execution, post-signing obligations)
 *
 * Compatible with: matter_templates.phases JSONB, WorkPackageService, TemplateWorkflowBoard
 */

import { TemplateData } from '@/types/workpackage';

export const CONTRACT_REVIEW_TEMPLATE: TemplateData = {
  "buckets": [
    {
      "id": "phase-intake-review",
      "title": "Intake & Initial Review",
      "position": 0,
      "color": "bg-slate-100 border-slate-300"
    },
    {
      "id": "phase-negotiation",
      "title": "Negotiation & Redrafting",
      "position": 1,
      "color": "bg-blue-100 border-blue-300"
    },
    {
      "id": "phase-finalization",
      "title": "Finalization & Execution",
      "position": 2,
      "color": "bg-emerald-100 border-emerald-300"
    }
  ],
  "workPackages": [
    {
      "id": "wp-1-1-intake",
      "title": "Contract Receipt & Conflict Check",
      "description": "Receipt of the draft contract, initial administrative processing, and conflict of interest screening",
      "bucket_id": "phase-intake-review",
      "phase_id": "phase-intake-review",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Receipt and logging of the draft contract",
        "Identification of all contracting parties",
        "Conflict of interest check against existing clients and matters",
        "Determination of applicable law and jurisdiction",
        "Identification of internal stakeholders and approval requirements",
        "Assignment of matter number and responsible lawyer",
        "Initial timeline assessment and deadline confirmation"
      ],
      "out_of_scope": [
        "Negotiation of engagement terms with the client",
        "Business or commercial assessment of the deal",
        "Tax advisory on contract structure"
      ],
      "questions": [],
      "assumptions": "1 contract, 1 counterparty, 1 jurisdiction, standard complexity",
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
      "id": "wp-1-2-risk-assessment",
      "title": "Preliminary Risk Assessment",
      "description": "High-level risk screening to identify critical issues before full review",
      "bucket_id": "phase-intake-review",
      "phase_id": "phase-intake-review",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Identification of contract type and applicable regulatory framework",
        "High-level review of key commercial terms (value, duration, termination)",
        "Identification of unusual or non-standard clauses",
        "Preliminary risk categorization (High / Medium / Low)",
        "Assessment of whether specialist input is required (IP, data protection, employment, regulatory)",
        "Recommendation on review depth and priority"
      ],
      "out_of_scope": [
        "Detailed legal analysis of individual clauses",
        "Market benchmarking of commercial terms",
        "Financial modelling of contract economics"
      ],
      "questions": [],
      "assumptions": "Standard commercial contract, preliminary assessment only",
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
      "id": "wp-1-3-full-review",
      "title": "Full Legal Review & Markup",
      "description": "Comprehensive clause-by-clause legal review with markup and commentary",
      "bucket_id": "phase-intake-review",
      "phase_id": "phase-intake-review",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Clause-by-clause review of the entire contract",
        "Review of definitions and interpretation provisions",
        "Analysis of representations, warranties, and indemnities",
        "Review of limitation of liability and exclusion clauses",
        "Analysis of termination rights and consequences",
        "Review of confidentiality and data protection provisions",
        "Assessment of IP ownership and licensing provisions",
        "Review of force majeure and hardship clauses",
        "Analysis of dispute resolution mechanism (jurisdiction, arbitration, mediation)",
        "Review of boilerplate provisions (assignment, notices, amendments, severability)",
        "Preparation of marked-up version with tracked changes",
        "Preparation of summary issues list with risk ratings and recommendations"
      ],
      "out_of_scope": [
        "Review of schedules, annexes, or technical specifications (non-legal content)",
        "Preparation of board or committee approval memoranda",
        "Regulatory filing requirements analysis",
        "Review of related ancillary agreements (unless separately instructed)"
      ],
      "questions": [],
      "assumptions": "1 contract, 20-60 pages, English language, standard commercial terms",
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
      "id": "wp-2-1-strategy",
      "title": "Issues List & Negotiation Strategy",
      "description": "Prioritized issues list with recommended positions and fallback options for each negotiation point",
      "bucket_id": "phase-negotiation",
      "phase_id": "phase-negotiation",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Preparation of prioritized issues list categorized as Must-Have, Should-Have, Nice-to-Have",
        "Recommended position for each issue with supporting rationale",
        "Identification of fallback positions and walk-away points",
        "Assessment of counterparty likely positions and arguments",
        "Coordination with internal business team on commercial priorities",
        "Preparation of negotiation strategy memo for the client team"
      ],
      "out_of_scope": [
        "Direct negotiation with the counterparty (separate work package)",
        "Business strategy advisory",
        "Competitive intelligence on counterparty"
      ],
      "questions": [],
      "assumptions": "Based on the full review markup, 10-25 open issues expected",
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
      "id": "wp-2-2-negotiation",
      "title": "Counterparty Negotiation Support",
      "description": "Support during negotiation rounds including calls, meetings, and written exchanges",
      "bucket_id": "phase-negotiation",
      "phase_id": "phase-negotiation",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Participation in negotiation calls and meetings with the counterparty",
        "Preparation of talking points and briefing notes before each session",
        "Real-time legal advisory during negotiation sessions",
        "Drafting of written counter-proposals and position papers",
        "Analysis of counterparty counter-proposals and revised drafts",
        "Escalation recommendations when positions are deadlocked",
        "Progress tracking and status reporting to the client team"
      ],
      "out_of_scope": [
        "Direct lead negotiation on behalf of the client (unless specifically instructed)",
        "Commercial or pricing negotiations",
        "Negotiation of ancillary agreements not covered in scope"
      ],
      "questions": [],
      "assumptions": "2-4 negotiation rounds expected, mix of calls and written exchanges",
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
      "id": "wp-2-3-redrafting",
      "title": "Redrafting & Version Management",
      "description": "Incorporation of agreed changes, version control, and preparation of clean and comparison drafts",
      "bucket_id": "phase-negotiation",
      "phase_id": "phase-negotiation",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Incorporation of negotiated changes into the contract",
        "Preparation of clean draft and comparison (redline) version after each round",
        "Consistency check across the entire document after changes",
        "Cross-reference verification (definitions, clause references, schedules)",
        "Version control and naming convention management",
        "Circulation of revised drafts to internal stakeholders for comment",
        "Preparation of summary of changes for each revision round"
      ],
      "out_of_scope": [
        "Translation of the contract into other languages",
        "Preparation of execution versions in multiple formats",
        "Desktop publishing or formatting services"
      ],
      "questions": [],
      "assumptions": "2-4 revision rounds, tracked changes maintained throughout",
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
      "id": "wp-3-1-final-review",
      "title": "Final Review & Sign-off",
      "description": "Final legal review of the agreed version and preparation for internal sign-off",
      "bucket_id": "phase-finalization",
      "phase_id": "phase-finalization",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Final legal review of the execution version (clean copy)",
        "Verification that all negotiated changes have been correctly incorporated",
        "Final consistency and cross-reference check",
        "Preparation of sign-off memorandum summarizing key terms, residual risks, and recommendations",
        "Coordination of internal approval process (legal sign-off, business sign-off, compliance)",
        "Confirmation that all conditions precedent to signing are satisfied"
      ],
      "out_of_scope": [
        "Board resolution or committee approval drafting",
        "Regulatory or antitrust clearance analysis",
        "Tax clearance or structuring advisory"
      ],
      "questions": [],
      "assumptions": "Final agreed version, all negotiation points resolved",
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
      "id": "wp-3-2-execution",
      "title": "Execution & Closing",
      "description": "Management of the signing process, exchange of executed copies, and closing formalities",
      "bucket_id": "phase-finalization",
      "phase_id": "phase-finalization",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Preparation of signature pages and execution instructions",
        "Coordination of signing logistics (wet ink, electronic signature, or virtual signing)",
        "Verification of signatory authority and powers of attorney",
        "Exchange of executed counterparts",
        "Preparation of closing checklist (if applicable)",
        "Filing and archiving of the fully executed contract",
        "Distribution of executed copies to all relevant parties"
      ],
      "out_of_scope": [
        "Notarization or apostille requirements",
        "Registration of the contract with public authorities",
        "Escrow arrangements for execution"
      ],
      "questions": [],
      "assumptions": "Standard bilateral signing, no complex closing mechanics",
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
      "id": "wp-3-3-post-signing",
      "title": "Post-Signing Obligations & Reminders",
      "description": "Identification and tracking of ongoing obligations, key dates, and renewal deadlines",
      "bucket_id": "phase-finalization",
      "phase_id": "phase-finalization",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Extraction of all key dates, deadlines, and milestones from the executed contract",
        "Setup of reminder system for renewal dates, termination notice periods, and option exercise dates",
        "Identification of post-signing deliverables and conditions subsequent",
        "Summary of ongoing compliance obligations for the business team",
        "Handover memo to the in-house team for ongoing contract management",
        "Filing in the contract management system"
      ],
      "out_of_scope": [
        "Ongoing contract management and monitoring",
        "Compliance monitoring during the contract term",
        "Amendment or variation drafting (separate instruction)",
        "Dispute advisory arising from the contract (separate instruction)"
      ],
      "questions": [],
      "assumptions": "Standard contract with defined term, renewal, and termination provisions",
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

export const CONTRACT_REVIEW_META = {
  name: "Commercial Contract Review & Negotiation",
  description: "Simple standard template. 3 phases, 9 work packages.",
  mandate_type: "compliance" as const
};
