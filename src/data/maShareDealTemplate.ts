/**
 * M&A Buy-Side Share Deal – Standard Template Seed Data
 * 
 * This file contains the complete M&A process model with 6 phases and 26 work packages.
 * It exports a TemplateData object that is directly compatible with:
 *   - matter_templates.phases JSONB column
 *   - WorkPackageService.parseTemplateData()
 *   - TemplateWorkflowBoard component
 *   - MandateBoard page
 * 
 * Usage:
 *   import { MA_SHARE_DEAL_TEMPLATE } from '@/data/maShareDealTemplate';
 *   // Insert into Supabase:
 *   await supabase.from('matter_templates').insert({
 *     name: 'M&A Buy-Side Share Deal',
 *     mandate_type: 'ma',
 *     phases: MA_SHARE_DEAL_TEMPLATE,
 *     ...
 *   });
 */

import { TemplateData, StandardBucket, StandardWorkPackage } from '@/types/workpackage';

// ─── PHASE / BUCKET DEFINITIONS ───
const buckets: StandardBucket[] = [
  {
    id: "phase-pre-transaction",
    title: "Pre-Transaction",
    position: 0,
    color: "bg-slate-100 border-slate-300"
  },
  {
    id: "phase-loi-term-sheet",
    title: "LOI / Term Sheet",
    position: 1,
    color: "bg-emerald-100 border-emerald-300"
  },
  {
    id: "phase-due-diligence",
    title: "Due Diligence",
    position: 2,
    color: "bg-amber-100 border-amber-300"
  },
  {
    id: "phase-spa-negotiation",
    title: "SPA Negotiation",
    position: 3,
    color: "bg-purple-100 border-purple-300"
  },
  {
    id: "phase-signing-conditions",
    title: "Signing & Conditions",
    position: 4,
    color: "bg-yellow-100 border-yellow-300"
  },
  {
    id: "phase-closing-post",
    title: "Closing & Post-Closing",
    position: 5,
    color: "bg-teal-100 border-teal-300"
  }
];

// ─── WORK PACKAGE DEFINITIONS ───
const workPackages: StandardWorkPackage[] = [

  // ═══════════════════════════════════════════════
  // PHASE 1: PRE-TRANSACTION
  // ═══════════════════════════════════════════════

  {
    id: "wp-1-1-engagement",
    title: "Engagement & Conflict Check",
    description: "Mandate acceptance, conflict-of-interest review, and client KYC",
    bucket_id: "phase-pre-transaction",
    phase_id: "phase-pre-transaction",
    position: 0,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Prepare engagement letter / mandate agreement",
      "Conflict-of-interest check (firm-internal)",
      "KYC / Anti-Money Laundering review of the client",
      "Initial meeting and capture of transaction objectives",
      "Define internal deal team and responsibilities"
    ],
    out_of_scope: [
      "Market / target screening and identification of target companies",
      "Vendor due diligence on buyer side (reverse DD)",
      "Preparation of fairness opinions or company valuations",
      "Obtaining financing commitments / debt advisory"
    ],
    questions: [],
    assumptions: "1 target company, 1 jurisdiction, no intra-group conflicts",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-1-2-structuring",
    title: "Transaction Structuring",
    description: "Analysis and recommendation on transaction structure including tax coordination",
    bucket_id: "phase-pre-transaction",
    phase_id: "phase-pre-transaction",
    position: 1,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Analysis and recommendation on transaction structure (share deal)",
      "Tax structuring considerations (coordination with tax advisors)",
      "Corporate law feasibility analysis",
      "Identification of regulatory approval requirements",
      "Preparation of preliminary transaction timeline"
    ],
    out_of_scope: [
      "Detailed tax opinions and tax modelling",
      "Alternative structures (asset deal, merger, demerger)",
      "Financing structuring and credit agreement negotiation",
      "Antitrust pre-assessment (merger filing analysis)",
      "Foreign Direct Investment (FDI) screening analysis"
    ],
    questions: [],
    assumptions: "Share deal, 1 target entity, German jurisdiction, no corporate transformation",
    pricing_type: "cap",
    fee_model: "Cap",
    pricing: "Cap",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-1-3-nda",
    title: "NDA / Confidentiality Agreement",
    description: "Review, negotiation, or drafting of the confidentiality agreement",
    bucket_id: "phase-pre-transaction",
    phase_id: "phase-pre-transaction",
    position: 2,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Review and negotiation of NDA (provided by seller)",
      "Alternatively: drafting of NDA on behalf of buyer",
      "Integrate clean team / Chinese wall provisions",
      "Advice on confidentiality obligations and sanctions"
    ],
    out_of_scope: [
      "Multi-party NDAs for consortium structures",
      "Separate data room usage agreements",
      "Standstill agreements",
      "NDAs for multiple jurisdictions (multi-jurisdictional)"
    ],
    questions: [],
    assumptions: "Bilateral NDA, German law, standard complexity",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },

  // ═══════════════════════════════════════════════
  // PHASE 2: LOI / TERM SHEET
  // ═══════════════════════════════════════════════

  {
    id: "wp-2-1-loi",
    title: "LOI / Term Sheet Drafting & Negotiation",
    description: "Drafting or review of the Letter of Intent with purchase price mechanics and exclusivity",
    bucket_id: "phase-loi-term-sheet",
    phase_id: "phase-loi-term-sheet",
    position: 0,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Drafting or review of Letter of Intent / Term Sheet",
      "Define purchase price mechanics (locked box vs. closing accounts)",
      "Negotiate exclusivity clause (period, break fee)",
      "Delineate binding vs. non-binding provisions",
      "Define milestones and DD period",
      "Agree governance rules for the DD phase"
    ],
    out_of_scope: [
      "Detailed purchase price adjustment mechanisms",
      "Earn-out structuring and negotiation",
      "W&I insurance initiation (RWI broker engagement)",
      "Consortium agreement between co-investors",
      "Financing commitments / commitment letter review"
    ],
    questions: [],
    assumptions: "1 target, bilateral negotiation, no auction structure",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-2-2-auction",
    title: "Process Letter / Auction Process",
    description: "Advisory in structured auction processes (only for auction procedures)",
    bucket_id: "phase-loi-term-sheet",
    phase_id: "phase-loi-term-sheet",
    position: 1,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Review and commentary on seller's process letter",
      "Advice on bidding strategy and tactical approach",
      "Preparation of indicative offer (non-binding offer)",
      "Preparation of binding offer"
    ],
    out_of_scope: [
      "Financial modelling for offer preparation",
      "Coordination with co-investors or financing partners"
    ],
    questions: [],
    assumptions: "Structured auction process with 3+ bidders. Out of scope by default – activate only for auction processes.",
    pricing_type: "cap",
    fee_model: "Cap",
    pricing: "Cap",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },

  // ═══════════════════════════════════════════════
  // PHASE 3: DUE DILIGENCE
  // ═══════════════════════════════════════════════

  {
    id: "wp-3-1-dd-planning",
    title: "DD Planning & Coordination",
    description: "Project management of the due diligence phase including request list and data room",
    bucket_id: "phase-due-diligence",
    phase_id: "phase-due-diligence",
    position: 0,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Preparation of due diligence request list",
      "Setup and management of data room access",
      "Coordination of DD workstreams (legal, tax, financial)",
      "Regular status reports and issue tracking",
      "Management presentation / expert session preparation"
    ],
    out_of_scope: [
      "Financial due diligence (by auditing firm)",
      "Tax due diligence (by tax advisors)",
      "Commercial / market due diligence",
      "Technical / IT due diligence",
      "ESG / sustainability due diligence"
    ],
    questions: [],
    assumptions: "1 data room, 1 jurisdiction, coordination with up to 3 advisors",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-3-2-corporate-dd",
    title: "Corporate / Company Law DD",
    description: "Review of constitutional documents, articles, shareholder structure, and corporate resolutions",
    bucket_id: "phase-due-diligence",
    phase_id: "phase-due-diligence",
    position: 1,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Review of constitutional documents and articles of association",
      "Shareholder structure and ownership interests",
      "Corporate resolutions and minutes of governing bodies",
      "Managing director service contracts and compensation",
      "Commercial register extracts and registration history",
      "Existing shareholders' agreements / SHA"
    ],
    out_of_scope: [
      "Review of foreign subsidiaries",
      "Group law analysis (domination and profit transfer agreements)",
      "Assessment of minority interests and joint ventures",
      "Review of convertible bonds / ESOP"
    ],
    questions: [],
    assumptions: "1 target GmbH, no subsidiaries, standard complexity",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-3-3-contract-dd",
    title: "Contract DD (Contract Review)",
    description: "Review of material customer and supplier contracts including change-of-control analysis",
    bucket_id: "phase-due-diligence",
    phase_id: "phase-due-diligence",
    position: 2,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Review of material customer and supplier contracts (top 20 each)",
      "Review of change-of-control clauses",
      "Termination rights and term provisions",
      "Identification of consent requirements",
      "Summary in contract review report"
    ],
    out_of_scope: [
      "Full review of all contracts below the materiality threshold",
      "Contract review in other jurisdictions / languages",
      "Renegotiation of existing contracts",
      "IT license contract audit"
    ],
    questions: [],
    assumptions: "Up to 100 material contracts, materiality threshold > EUR 50,000 p.a.",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-3-4-employment-dd",
    title: "Employment DD",
    description: "Review of employment contracts, occupational pensions, bonus programs, and §613a risks",
    bucket_id: "phase-due-diligence",
    phase_id: "phase-due-diligence",
    position: 3,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Review of employment contracts (template + individual key employees)",
      "Managing director service contracts and removal",
      "Occupational pension schemes and pension provisions",
      "Bonus programs and profit-sharing arrangements",
      "Compliance with working time regulations and minimum wage",
      "Identification of employment law risks (§613a BGB)"
    ],
    out_of_scope: [
      "Works council negotiations and reconciliation of interests / social plan",
      "Collective bargaining agreement analysis",
      "Expat / secondment agreements and immigration",
      "Workforce reduction planning and restructuring advisory",
      "Management equity programs (ESOP / VSOP / MIP)"
    ],
    questions: [],
    assumptions: "Target with 50–200 employees, no works council, no collective bargaining agreement",
    pricing_type: "cap",
    fee_model: "Cap",
    pricing: "Cap",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-3-5-ip-it-dd",
    title: "IP / IT Due Diligence",
    description: "Review of trademarks, patents, GDPR compliance, and IT contracts",
    bucket_id: "phase-due-diligence",
    phase_id: "phase-due-diligence",
    position: 4,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Review of trademark, patent, and domain registrations",
      "Analysis of IP ownership and license agreements",
      "Data protection compliance (GDPR status check)",
      "Review of material IT contracts and SaaS licenses",
      "Open-source software compliance (basic review)"
    ],
    out_of_scope: [
      "Freedom-to-operate opinions (patent)",
      "Comprehensive cybersecurity due diligence",
      "Software code audit / technical DD",
      "Data protection impact assessment (DPIA)",
      "AI compliance review (EU AI Act)"
    ],
    questions: [],
    assumptions: "Standard IP portfolio, no patent litigation, German trademark law",
    pricing_type: "cap",
    fee_model: "Cap",
    pricing: "Cap",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-3-6-litigation-dd",
    title: "Litigation & Compliance DD",
    description: "Review of pending litigation, compliance systems, and insurance policies",
    bucket_id: "phase-due-diligence",
    phase_id: "phase-due-diligence",
    position: 5,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Review of pending and threatened litigation",
      "Analysis of regulatory proceedings and penalty notices",
      "Compliance management system basic review",
      "Anti-corruption and sanctions screening",
      "Review of existing insurance policies (D&O, E&O)"
    ],
    out_of_scope: [
      "Forensic investigations / internal investigations",
      "Antitrust compliance audits",
      "Environmental DD and contamination reports",
      "Foreign trade and export control analysis",
      "Anti-money laundering / AML audit"
    ],
    questions: [],
    assumptions: "No active court proceedings, standard compliance level",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-3-7-real-estate-dd",
    title: "Real Estate Due Diligence",
    description: "Land register review, lease agreements, and public law restrictions",
    bucket_id: "phase-due-diligence",
    phase_id: "phase-due-diligence",
    position: 6,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Review of land register extracts and encumbrances",
      "Analysis of lease and tenancy agreements",
      "Public law restrictions and building regulations",
      "Initial assessment of contamination risks"
    ],
    out_of_scope: [
      "Technical building valuation",
      "Environmental reports (Phase I / Phase II)",
      "Assessment of hereditary building rights"
    ],
    questions: [],
    assumptions: "Up to 3 properties, German land register law. Out of scope by default – activate only for real-estate-relevant targets.",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-3-8-dd-report",
    title: "DD Report & Red Flag Report",
    description: "Preparation of the full legal DD report with risk classification",
    bucket_id: "phase-due-diligence",
    phase_id: "phase-due-diligence",
    position: 7,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Red flag report (executive summary of material risks)",
      "Full legal due diligence report",
      "Risk classification (high / medium / low)",
      "Recommendations for SPA protective clauses",
      "Closing conditions recommendations"
    ],
    out_of_scope: [
      "Vendor due diligence report",
      "Integrated DD reports (legal + financial + tax)",
      "Ongoing DD monitoring after report issuance",
      "Presentations to supervisory boards or investment committees"
    ],
    questions: [],
    assumptions: "Standard format, executive summary + detailed report",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },

  // ═══════════════════════════════════════════════
  // PHASE 4: SPA NEGOTIATION
  // ═══════════════════════════════════════════════

  {
    id: "wp-4-1-spa-draft",
    title: "SPA Drafting (First Draft)",
    description: "Preparation of the Share Purchase Agreement first draft on buyer side",
    bucket_id: "phase-spa-negotiation",
    phase_id: "phase-spa-negotiation",
    position: 0,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Drafting of the Share Purchase Agreement (first draft, buyer side)",
      "Subject matter and share transfer provisions",
      "Purchase price determination and mechanics (locked box or closing accounts)",
      "Representations & warranties catalogue",
      "Indemnification catalogue for identified DD risks",
      "Liability provisions (caps, baskets, de minimis, time limits)",
      "MAC clause (material adverse change)",
      "Conditions precedent"
    ],
    out_of_scope: [
      "Earn-out mechanics and performance-based purchase price components",
      "W&I insurance-compliant SPA adjustments",
      "Escrow agreement and escrow account setup",
      "Debt/equity commitment letters"
    ],
    questions: [],
    assumptions: "Share deal, German law, 1 target, no earn-out structure",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-4-2-spa-negotiation",
    title: "SPA Negotiation (Markup Rounds)",
    description: "Review of seller markups, negotiation of representations and liability",
    bucket_id: "phase-spa-negotiation",
    phase_id: "phase-spa-negotiation",
    position: 1,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Review and commentary on seller markups",
      "Negotiation of representations and indemnifications",
      "Purchase price adjustment negotiation (working capital targets)",
      "Negotiation of liability limitations",
      "Maintain issues list and escalation management",
      "Closing conditions and pre-closing covenants"
    ],
    out_of_scope: [
      "Negotiation rounds beyond the 5th round",
      "Mediation or arbitration clause negotiation",
      "Parallel negotiation with multiple sellers",
      "Negotiation in a foreign jurisdiction / language"
    ],
    questions: [],
    assumptions: "Max. 5 negotiation rounds, bilateral negotiation",
    pricing_type: "cap",
    fee_model: "Cap",
    pricing: "Cap",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-4-3-disclosures",
    title: "Disclosure Schedules / Warranty Annexes",
    description: "Review and negotiation of seller-prepared disclosure schedules",
    bucket_id: "phase-spa-negotiation",
    phase_id: "phase-spa-negotiation",
    position: 2,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Review of seller-prepared disclosure schedules",
      "Reconciliation with DD findings and red flag report",
      "Identification of incomplete or insufficient disclosures",
      "Negotiation on scope and quality of disclosures"
    ],
    out_of_scope: [
      "Preparation of disclosure schedules for the seller",
      "Updated disclosures review (updated disclosures before closing)"
    ],
    questions: [],
    assumptions: "Seller provides first draft, buyer review",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-4-4-ancillary",
    title: "Ancillary Documents",
    description: "Non-compete, TSA, managing director arrangements, and notarization preparation",
    bucket_id: "phase-spa-negotiation",
    phase_id: "phase-spa-negotiation",
    position: 3,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Non-compete agreement",
      "Transitional Services Agreement (TSA)",
      "Managing director continuation or removal",
      "Shareholder resolutions for share transfer",
      "Notarization preparation (for GmbH shares)"
    ],
    out_of_scope: [
      "Shareholders' agreement for new ownership structure",
      "Management participation programs (MIP / ESOP / VSOP)",
      "Supply agreement or long-term customer contracts",
      "Intellectual property assignment agreements",
      "Long-term advisory agreements for former shareholders"
    ],
    questions: [],
    assumptions: "Up to 5 standard ancillary documents",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-4-5-wi-insurance",
    title: "W&I Insurance (RWI)",
    description: "Coordination with broker/underwriter and alignment of W&I policy with SPA",
    bucket_id: "phase-spa-negotiation",
    phase_id: "phase-spa-negotiation",
    position: 4,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Coordination with W&I broker and underwriter",
      "Alignment of SPA warranty catalogue with W&I policy",
      "Review and negotiation of W&I policy",
      "De-briefing with underwriter"
    ],
    out_of_scope: [
      "Broker selection and beauty contest",
      "Negotiation of excess / top-up policies",
      "Tax opinion letters for tax warranties"
    ],
    questions: [],
    assumptions: "Transaction volume > EUR 20m, standard coverage. Out of scope by default – activate only for W&I-insured deals.",
    pricing_type: "cap",
    fee_model: "Cap",
    pricing: "Cap",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },

  // ═══════════════════════════════════════════════
  // PHASE 5: SIGNING & CONDITIONS
  // ═══════════════════════════════════════════════

  {
    id: "wp-5-1-signing",
    title: "Signing Preparation & Execution",
    description: "Final document review, notary coordination, and signing execution",
    bucket_id: "phase-signing-conditions",
    phase_id: "phase-signing-conditions",
    position: 0,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Final document review and signing checklist",
      "Coordination of notarization appointment (notary)",
      "Prepare signature pages and powers of attorney",
      "Signing protocol and document distribution",
      "Set up condition precedent tracking"
    ],
    out_of_scope: [
      "Signing in multiple jurisdictions",
      "Apostille and legalization procedures",
      "Certificates of authority for foreign entities"
    ],
    questions: [],
    assumptions: "Notarization before a German notary, 1 signing date",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-5-2-merger-control",
    title: "Antitrust Merger Control",
    description: "Merger filing preparation and submission to the competition authority",
    bucket_id: "phase-signing-conditions",
    phase_id: "phase-signing-conditions",
    position: 1,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Merger filing preparation and submission",
      "Form preparation and market definition",
      "Correspondence with the competition authority",
      "Clearance monitoring and deadline management"
    ],
    out_of_scope: [
      "Phase II proceedings and remedy negotiation",
      "Multi-jurisdictional filings (EU, foreign authorities)",
      "Foreign Subsidy Regulation (FSR) notification",
      "FDI / investment screening"
    ],
    questions: [],
    assumptions: "1 filing (national competition authority), Phase I clearance expected. Out of scope by default – activate only for merger-control-relevant deals.",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-5-3-pre-closing",
    title: "Pre-Closing Covenants Monitoring",
    description: "Monitoring of interim obligations between signing and closing",
    bucket_id: "phase-signing-conditions",
    phase_id: "phase-signing-conditions",
    position: 2,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Monitoring of ordinary course of business covenants",
      "Review of consent requirements (material consents)",
      "Monitoring of closing conditions",
      "Advisory on material business events during interim period"
    ],
    out_of_scope: [
      "Operational interim management of the target company",
      "Negotiation of third-party consents",
      "MAC analysis and withdrawal advisory"
    ],
    questions: [],
    assumptions: "Interim period 4–8 weeks, standard operations",
    pricing_type: "aufwand",
    fee_model: "Aufwand",
    pricing: "Aufwand",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },

  // ═══════════════════════════════════════════════
  // PHASE 6: CLOSING & POST-CLOSING
  // ═══════════════════════════════════════════════

  {
    id: "wp-6-1-closing",
    title: "Closing Mechanics",
    description: "Closing agenda, CP satisfaction, funds flow, and share transfer",
    bucket_id: "phase-closing-post",
    phase_id: "phase-closing-post",
    position: 0,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Preparation of closing agenda and closing checklist",
      "Review of closing conditions satisfaction (CP satisfaction)",
      "Coordination of purchase price payment / funds flow",
      "Execution of share transfer (assignment)",
      "Exchange of closing deliverables",
      "Preparation of commercial register filings",
      "Compilation of closing binder / bible"
    ],
    out_of_scope: [
      "Escrow setup and escrow administration",
      "Multi-jurisdictional closing",
      "Post-closing purchase price adjustment (working capital true-up)",
      "Funds flow for syndicated financing"
    ],
    questions: [],
    assumptions: "Simultaneous closing, 1 jurisdiction",
    pricing_type: "festpreis",
    fee_model: "Festpreis",
    pricing: "Festpreis",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-6-2-ppa",
    title: "Post-Closing Purchase Price Adjustment",
    description: "Review of completion statement and advisory on working capital disputes",
    bucket_id: "phase-closing-post",
    phase_id: "phase-closing-post",
    position: 1,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Review of completion statement / closing accounts",
      "Advisory on disputes regarding working capital",
      "Coordination with auditors in case of disputes",
      "Accompany expert determination proceedings"
    ],
    out_of_scope: [
      "Arbitration proceedings on purchase price adjustments",
      "Earn-out calculation and disputes",
      "Accounting advisory on completion statement"
    ],
    questions: [],
    assumptions: "Closing accounts mechanism, completion statement within 60 days. Out of scope by default – activate only for closing accounts deals.",
    pricing_type: "cap",
    fee_model: "Cap",
    pricing: "Cap",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-6-3-reorganisation",
    title: "Post-Closing Reorganization",
    description: "Corporate measures after closing (MD change, articles amendment, commercial register)",
    bucket_id: "phase-closing-post",
    phase_id: "phase-closing-post",
    position: 2,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Managing director removal and new appointment",
      "Amendment of articles and shareholder resolutions",
      "Commercial register changes",
      "Grant / revocation of commercial powers of representation"
    ],
    out_of_scope: [
      "Integration planning (PMI)",
      "Transformation measures (merger, demerger)",
      "Group law integration (domination and profit transfer agreements)",
      "Restructuring and workforce measures",
      "Post-closing regulatory approvals"
    ],
    questions: [],
    assumptions: "Basic corporate measures. Out of scope by default.",
    pricing_type: "aufwand",
    fee_model: "Aufwand",
    pricing: "Aufwand",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  },
  {
    id: "wp-6-4-warranty",
    title: "Warranty Management",
    description: "Monitoring of warranty periods and enforcement of claims",
    bucket_id: "phase-closing-post",
    phase_id: "phase-closing-post",
    position: 3,
    status: "open",
    owner_id: null,
    deadline: null,
    activities: [],
    in_scope: [
      "Monitoring of warranty periods and limitation periods",
      "Advisory on warranty breaches and claims",
      "Assert indemnification claims",
      "Coordination with W&I insurer (if applicable)"
    ],
    out_of_scope: [
      "Judicial enforcement of warranty claims",
      "Arbitration / mediation proceedings",
      "Post-closing disputes and litigation"
    ],
    questions: [],
    assumptions: "Warranty period 18–24 months. Out of scope by default – retainer recommended.",
    pricing_type: "aufwand",
    fee_model: "Aufwand",
    pricing: "Aufwand",
    currency: "EUR",
    pricing_details: {
      currency: "EUR",
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    }
  }
];

// ─── EXPORTED TEMPLATE DATA ───

/**
 * Complete M&A Buy-Side Share Deal template.
 * Ready for direct insertion into matter_templates.phases JSONB column.
 */
export const MA_SHARE_DEAL_TEMPLATE: TemplateData = {
  buckets,
  workPackages
};

/**
 * Template metadata for matter_templates table insertion.
 */
export const MA_SHARE_DEAL_META = {
  name: "M&A Buy-Side Share Deal (Standard)",
  description: "Standard process model for M&A mandates on the buy-side in share deal transactions. 6 phases, 26 work packages with in-scope/out-of-scope definitions and recommended fee models.",
  mandate_type: "ma" as const
};
