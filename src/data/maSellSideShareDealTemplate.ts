/**
 * M&A Sell-Side Share Deal - Standard Template Seed Data (v2)
 * 
 * 6 Phases, 29 Work Packages
 * 
 * Sell-Side differs fundamentally from Buy-Side:
 * - Vendor DD instead of Buyer DD
 * - Data room setup and management (seller controls)
 * - Process letter and auction rules (seller defines)
 * - SPA review instead of SPA drafting (buyer provides draft)
 * - Disclosure Schedules PREPARATION instead of review
 * - Warranties MINIMIZATION instead of maximization
 * - Escrow/holdback minimization and release management
 * - Warranty DEFENSE instead of enforcement
 * 
 * Compatible with: matter_templates.phases JSONB, WorkPackageService, TemplateWorkflowBoard
 */

import { TemplateData } from '@/types/workpackage';

export const MA_SELLSIDE_SHARE_DEAL_TEMPLATE: TemplateData = {
  "buckets": [
    {
      "id": "phase-pre-transaction",
      "title": "Pre-Transaction & Exit Strategy",
      "position": 0,
      "color": "bg-slate-100 border-slate-300"
    },
    {
      "id": "phase-preparation",
      "title": "Preparation & Marketing",
      "position": 1,
      "color": "bg-emerald-100 border-emerald-300"
    },
    {
      "id": "phase-bidding-dd",
      "title": "Bidding Process & Buyer DD",
      "position": 2,
      "color": "bg-amber-100 border-amber-300"
    },
    {
      "id": "phase-spa-negotiation",
      "title": "SPA Negotiation (Sell-Side)",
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
      "description": "Mandate acceptance and conflict check on the seller side",
      "bucket_id": "phase-pre-transaction",
      "phase_id": "phase-pre-transaction",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Prepare engagement letter / mandate agreement",
        "Conflict-of-interest check (firm-internal)",
        "KYC / anti-money laundering review of the client",
        "Initial meeting and capture of exit objectives",
        "Establish internal deal team and responsibilities",
        "Coordination with M&A advisor / investment bank (if mandated)",
        "Preliminary fee estimate / budget framework agreement",
        "GDPR data processing agreement with client",
        "Identification of specialist co-counsel needs (tax, employment, regulatory)",
        "Privilege and document-hold protocol"
      ],
      "out_of_scope": [
        "Search and selection of M&A advisor / investment bank",
        "Company valuation",
        "Buyer screening and long list preparation",
        "Financial modelling"
      ],
      "questions": [],
      "assumptions": "1 target company (seller), 1 jurisdiction",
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
      "title": "Exit Structuring & Tax Optimization",
      "description": "Sell-side structural analysis: share deal, holding structure, tax-optimized exit planning",
      "bucket_id": "phase-pre-transaction",
      "phase_id": "phase-pre-transaction",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Analysis and confirmation of share deal structure (sell-side)",
        "Tax-optimized exit planning (capital gains, holding privilege, Section 8b KStG)",
        "Review of corporate law approval requirements (shareholder resolution, pre-emption rights)",
        "Review of existing shareholders' agreements for transfer restrictions",
        "Tag-along / drag-along clause analysis",
        "Identification of regulatory approval requirements",
        "Preliminary transaction timeline",
        "Corporate governance review (supervisory board, advisory board, co-determination)",
        "Holding structure optimization (intermediate holding, Section 8b KStG, trade tax)",
        "Management incentivization / retention concept",
        "Comprehensive mapping of pre-emption rights and tender obligations",
        "Preliminary antitrust assessment (filing obligation, timeline)",
        "Locked box date strategy (effective date pre-selection)"
      ],
      "out_of_scope": [
        "Detailed tax opinions and tax modelling",
        "Pre-sale restructuring measures (corporate transformation law)",
        "Financing advisory for buyer",
        "Company valuation",
        "Alternative exit options (IPO, management buyout)"
      ],
      "questions": [],
      "assumptions": "Share deal sell-side, 1 GmbH, German jurisdiction",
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
      "title": "NDA Template & Confidentiality Framework",
      "description": "Preparation of the seller NDA for potential buyers",
      "bucket_id": "phase-pre-transaction",
      "phase_id": "phase-pre-transaction",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Prepare standard NDA template for bidders",
        "Confidentiality concept (tiers: teaser, CIM, data room)",
        "Clean team / Chinese wall arrangements",
        "Standstill clauses (if required)",
        "Non-solicitation clauses (employees/customers)",
        "GDPR-compliant data room access terms"
      ],
      "out_of_scope": [
        "Individual NDA negotiation per bidder",
        "Multi-jurisdictional NDAs",
        "Separate data room usage agreements",
        "Separate clean-team agreement for competitor bidders"
      ],
      "questions": [],
      "assumptions": "Standard NDA, German law, 5-10 potential bidders",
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
      "id": "wp-1-4-health-check",
      "title": "Pre-Deal Legal Health Check",
      "description": "Early-stage legal audit to identify and remediate deal-critical issues before marketing",
      "bucket_id": "phase-pre-transaction",
      "phase_id": "phase-pre-transaction",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Corporate housekeeping review (commercial register, articles of association, resolutions, ownership structure)",
        "Material contracts: change-of-control and termination clause scan",
        "Pending litigation and disputes inventory",
        "Compliance status check (anti-corruption, sanctions, export control)",
        "Permits and licenses inventory",
        "Key employee restriction analysis (non-competes, special termination rights)",
        "Intellectual property ownership confirmation (registered and unregistered rights)",
        "Identification of pre-sale remediation actions and timeline impact"
      ],
      "out_of_scope": [
        "Full vendor due diligence (Phase 2)",
        "Financial audit",
        "Tax compliance review (tax advisor)",
        "Environmental site assessment (external consultant)"
      ],
      "questions": [],
      "assumptions": "1 target GmbH, German jurisdiction, 2-3 weeks turnaround",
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
      "id": "wp-1-5-governance-roadmap",
      "title": "Governance Approval Roadmap",
      "description": "Mapping and executing all internal governance approvals required for the share transfer",
      "bucket_id": "phase-pre-transaction",
      "phase_id": "phase-pre-transaction",
      "position": 4,
      "status": "open",
      "in_scope": [
        "Review articles of association for share transfer restrictions (Vinkulierung), pre-emption rights, consent requirements",
        "Draft shareholder resolution (review qualified majority requirements)",
        "Supervisory board / advisory board approval pathway and timeline",
        "Review and exercise/waiver of pre-emption rights (Section 463 ff. BGB)",
        "Drag-along / tag-along execution (if applicable)",
        "Group-internal approval chain (if subsidiary seller)",
        "Timeline integration with transaction schedule"
      ],
      "out_of_scope": [
        "Contested shareholder resolutions",
        "Minority shareholder squeeze-out",
        "Extraordinary general meeting logistics"
      ],
      "questions": [],
      "assumptions": "GmbH, single seller entity, no contested governance",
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
      "title": "Vendor Legal Due Diligence (VDD)",
      "description": "Sell-side legal DD to identify and proactively address risks",
      "bucket_id": "phase-preparation",
      "phase_id": "phase-preparation",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Conduct vendor legal due diligence",
        "Corporate law review (articles of association, resolutions, shareholdings)",
        "Review of material contracts (top 20 customers/suppliers)",
        "Employment law review (employment contracts, occupational pensions, managing director agreements)",
        "IP/IT review (trademarks, patents, licenses, GDPR)",
        "Review of pending/threatened litigation",
        "Prepare vendor legal DD report",
        "Environmental law review (contaminated sites, BImSchG permits, waste law)",
        "GDPR compliance review (records of processing, DPAs, TOMs)",
        "Compliance / anti-corruption review",
        "Sanctions screening and export control review",
        "Insurance coverage review (scope, D&O, pending claims)",
        "Public subsidies / grants (clawback risk assessment)",
        "Occupational pension obligations (bAV) - detailed review",
        "Real estate review (lease/tenancy agreements, land register encumbrances)"
      ],
      "out_of_scope": [
        "Financial vendor DD (by auditing firm)",
        "Tax vendor DD (by tax advisor)",
        "Commercial / market DD",
        "Proactive remediation of identified risks (pre-sale clean-up)",
        "Reliance letter for buyer",
        "Phase I/II environmental site assessment (external consultant)",
        "Actuarial pension valuation",
        "Technical building DD",
        "Full compliance programme audit"
      ],
      "questions": [],
      "assumptions": "1 target GmbH, no subsidiaries, standard complexity",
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
      "title": "Data Room Setup & Management",
      "description": "Structuring, populating, and ongoing management of the virtual data room",
      "bucket_id": "phase-preparation",
      "phase_id": "phase-preparation",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Define data room structure / index",
        "Coordinate document procurement with client",
        "Quality review and redaction of sensitive data",
        "Legal completeness review",
        "Access management and permissions concept (tiered by bidding round)",
        "Ongoing updates during the process",
        "Environmental documents (permits, assessments, remediation reports)",
        "Pension / occupational benefit documents and actuarial reports",
        "Insurance policies and claims history",
        "Subsidy and grant documentation",
        "GDPR records of processing activities and data protection concepts",
        "Works council agreements and collective bargaining agreements",
        "Land register extracts and lease/tenancy agreements"
      ],
      "out_of_scope": [
        "Technical VDR provider setup (Intralinks, Datasite, etc.)",
        "Compile financial and tax documents",
        "Prepare operational documents and KPIs"
      ],
      "questions": [],
      "assumptions": "1 virtual data room, 500-2,500 documents",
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
      "title": "Legal Review of CIM / Information Memorandum",
      "description": "Review of legal aspects of the Confidential Information Memorandum",
      "bucket_id": "phase-preparation",
      "phase_id": "phase-preparation",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Review CIM for liability risks (prospectus liability analogy)",
        "Review disclaimers and limitations of liability",
        "Ensure consistency with VDD findings",
        "Advise on competition-sensitive information (antitrust)",
        "Review compatibility with existing confidentiality obligations",
        "Review environmental representations and disclosures in CIM",
        "Review pension / employee benefit disclosures in CIM"
      ],
      "out_of_scope": [
        "CIM preparation (M&A advisor)",
        "Financial model and valuation materials",
        "Teaser preparation",
        "Market and competitive analysis"
      ],
      "questions": [],
      "assumptions": "CIM prepared by M&A advisor, legal review by law firm",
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
      "title": "Process Letter & Procedural Rules",
      "description": "Preparation of the process letter and definition of auction rules",
      "bucket_id": "phase-preparation",
      "phase_id": "phase-preparation",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Prepare process letter with timeline",
        "Define bidding rounds (indicative, binding)",
        "Establish evaluation parameters and award criteria",
        "Exclusivity and binding offer provisions",
        "Management presentation format and rules",
        "Q&A process and expert session rules",
        "Reverse break fee / cost reimbursement provisions",
        "Antitrust timeline guidance for bidders",
        "Requirements for bidder SPA markup",
        "Data room usage rules within process letter"
      ],
      "out_of_scope": [
        "Buyer outreach and long list management (M&A advisor)",
        "Prepare bidder presentation",
        "Financial evaluation of offers"
      ],
      "questions": [],
      "assumptions": "Structured bidding process, 3-8 bidders",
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
      "title": "LOI Evaluation & Bidder Selection",
      "description": "Legal analysis and comparison of received LOIs / indicative offers",
      "bucket_id": "phase-bidding-dd",
      "phase_id": "phase-bidding-dd",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Legal analysis of incoming LOIs / term sheets",
        "Comparison matrix (legal terms and conditions)",
        "Evaluate purchase price mechanism and payment terms",
        "Analyze proposed closing conditions",
        "Assess certainty of funds",
        "Shortlist recommendation (legal perspective)",
        "Evaluate bidders' warranty / liability proposals",
        "Analyze non-compete proposals per bidder",
        "Assess regulatory risk per bidder (domestic/foreign)",
        "Evaluate locked box vs. completion accounts preference per bidder"
      ],
      "out_of_scope": [
        "Financial evaluation of offers (M&A advisor)",
        "Strategic fit assessment (board decision)",
        "LOI negotiation with individual bidders",
        "Reference checks"
      ],
      "questions": [],
      "assumptions": "3-8 LOIs in indicative round, 2-3 in final round",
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
      "title": "DD Support & Q&A Management",
      "description": "Managing buyer due diligence from seller's perspective",
      "bucket_id": "phase-bidding-dd",
      "phase_id": "phase-bidding-dd",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Manage buyer DD process (sell-side DD management)",
        "Q&A management: review and approve responses",
        "Protect confidential information (need-to-know basis)",
        "Coordinate with management for DD responses",
        "Monitor data room activities (who views what)",
        "Escalation of critical information requests",
        "Environmental DD Q&A management",
        "GDPR / data protection DD queries coordination",
        "Pension / occupational benefits DD queries coordination",
        "Insurance DD queries coordination",
        "Red flag escalation protocol"
      ],
      "out_of_scope": [
        "Subject-matter DD responses (management/CFO)",
        "Financial and tax DD support",
        "Conduct operational expert sessions",
        "Prepare additional DD materials"
      ],
      "questions": [],
      "assumptions": "2-3 bidders in final round, 4-8 weeks DD phase",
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
      "description": "Preparation and support of management presentations",
      "bucket_id": "phase-bidding-dd",
      "phase_id": "phase-bidding-dd",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Legal preparation of management presentations",
        "Coaching on legal do's and don'ts",
        "Attend presentation meetings",
        "Review presentation materials for legal risks",
        "Record legally relevant statements",
        "Coaching on environmental and compliance matters",
        "Coaching on pension / occupational benefit obligations",
        "Coaching on GDPR and data protection matters"
      ],
      "out_of_scope": [
        "Prepare presentation (management / M&A advisor)",
        "Financial Q&A and model discussion",
        "Organize site visits"
      ],
      "questions": [],
      "assumptions": "2-4 management presentations",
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
      "title": "Binding Offers & Negotiation Strategy",
      "description": "Analysis of binding offers and development of negotiation strategy",
      "bucket_id": "phase-bidding-dd",
      "phase_id": "phase-bidding-dd",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Legal analysis of binding offers",
        "Compare bidder SPA markup positions",
        "Evaluate warranty and indemnity offerings",
        "Analyze proposed closing mechanics",
        "Assess W&I insurance readiness",
        "Buyer selection recommendation (legal perspective)",
        "Develop negotiation strategy (sell-side positioning)",
        "Compare purchase price mechanism (locked box vs. completion accounts)",
        "Compare liability regimes (caps, baskets, time limits)",
        "Evaluate anti-embarrassment clauses",
        "Evaluate reverse break fee proposals",
        "Assess financing structure and closing certainty"
      ],
      "out_of_scope": [
        "Financial evaluation and ranking (M&A advisor)",
        "Negotiation with bidders' financing banks",
        "Strategic buyer selection (board decision)"
      ],
      "questions": [],
      "assumptions": "2-3 binding offers",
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
      "id": "wp-4-1-spa-review",
      "title": "SPA Review & Commentary (Sell-Side)",
      "description": "Review and commentary of the buyer's SPA draft",
      "bucket_id": "phase-spa-negotiation",
      "phase_id": "phase-spa-negotiation",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Review buyer's SPA draft (first draft review)",
        "Prepare sell-side markup / commentary",
        "Minimize warranty catalog (scope and duration)",
        "Maximize liability limitations (caps, de minimis, baskets)",
        "Review and limit indemnification claims",
        "Optimize purchase price mechanism from seller's perspective",
        "Narrowly define conditions precedent (minimal CPs)",
        "Limit or exclude MAC clause",
        "Purchase price mechanism design (locked box vs. completion accounts - seller preference)",
        "Review and limit environmental indemnity",
        "Review and limit tax indemnity",
        "Review anti-embarrassment clause",
        "Review GDPR data transfer clauses",
        "Seller's knowledge qualifier - definition and enforcement",
        "Retained liability ring-fencing"
      ],
      "out_of_scope": [
        "Prepare sell-side SPA draft (in seller-led processes)",
        "Earn-out structuring and negotiation",
        "Escrow agreement and escrow account setup",
        "Tax indemnity negotiation (tax advisor)"
      ],
      "questions": [],
      "assumptions": "Buyer provides first draft, sell-side reviews and comments",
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
      "id": "wp-4-2-spa-negotiation",
      "title": "SPA Negotiation (Markup Rounds)",
      "description": "Negotiation from seller's perspective: minimize liability, secure clean exit",
      "bucket_id": "phase-spa-negotiation",
      "phase_id": "phase-spa-negotiation",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Lead negotiations from sell-side perspective",
        "Negotiate warranties (limit scope, duration, amount)",
        "Negotiate liability limitations (caps, time limits)",
        "Enforce seller's knowledge qualifier",
        "Negotiate purchase price mechanism (locked box preferred)",
        "Negotiate non-compete / non-solicitation (minimize duration and scope)",
        "Maintain issues list and escalation management",
        "Negotiate closing conditions and interim covenants",
        "Negotiate environmental liability cap",
        "Negotiate tax indemnity (scope, duration, amount)",
        "Negotiate anti-embarrassment provisions"
      ],
      "out_of_scope": [
        "More than 5 negotiation rounds",
        "Arbitration clause negotiation",
        "Parallel negotiation with multiple buyers (after exclusivity)",
        "Negotiation in foreign jurisdiction / language"
      ],
      "questions": [],
      "assumptions": "Max. 5 negotiation rounds, bilateral after exclusivity",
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
      "id": "wp-4-3-disclosure-schedules",
      "title": "Disclosure Schedules Preparation",
      "description": "Preparation of warranty schedules to protect the seller",
      "bucket_id": "phase-spa-negotiation",
      "phase_id": "phase-spa-negotiation",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Prepare disclosure schedules (sell-side core deliverable)",
        "Systematic disclosure of all known matters",
        "Reconcile with VDD findings and DD Q&A records",
        "Maximize disclosure scope (seller protection)",
        "Coordinate with management for complete capture",
        "Review consistency with SPA warranties",
        "Environmental disclosures",
        "Pension / occupational benefit disclosures",
        "Insurance disclosures",
        "Compliance / anti-corruption disclosures",
        "Real estate disclosures (lease/tenancy, land register)",
        "Subsidy / grant disclosures"
      ],
      "out_of_scope": [
        "Updated disclosures prior to closing (bring-down)",
        "Financial disclosures (CFO / tax advisor)",
        "Data room indices as cross-reference"
      ],
      "questions": [],
      "assumptions": "Seller prepares disclosure schedules (reverse of buy-side process)",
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
      "title": "Ancillary Agreements (Sell-Side Perspective)",
      "description": "Non-compete, TSA, MD arrangements from seller's perspective",
      "bucket_id": "phase-spa-negotiation",
      "phase_id": "phase-spa-negotiation",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Non-compete / non-solicitation (minimize duration and scope)",
        "Transitional services agreement (seller as service provider - minimize scope)",
        "Managing director continuation or severance arrangement",
        "Shareholder resolutions for share transfer",
        "Notarization preparation (GmbH shares, Section 15 GmbHG)",
        "Escrow / holdback agreement (minimize amount and duration)",
        "Data processing agreement (GDPR Art. 28)",
        "Shared services separation agreement",
        "IP license agreement (if brand use continues post-closing)",
        "Premises handover / vacation protocol (if applicable)",
        "Pension transfer / settlement agreement (bAV)"
      ],
      "out_of_scope": [
        "Management participation programs for buyer (MIP/ESOP)",
        "Shareholders' agreement (in partial sales / rollover)",
        "Rollover / reinvestment agreement",
        "Long-term consulting agreements for departing shareholders"
      ],
      "questions": [],
      "assumptions": "Up to 10 ancillary documents, clean exit focus",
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
      "title": "W&I Insurance (Sell-Side / Seller-Flip)",
      "description": "W&I insurance support from seller's perspective",
      "bucket_id": "phase-spa-negotiation",
      "phase_id": "phase-spa-negotiation",
      "position": 4,
      "status": "open",
      "in_scope": [
        "Coordination with buyer's W&I broker",
        "Align SPA warranties with W&I policy",
        "Review W&I-driven SPA adjustments (seller-flip)",
        "Advise on liability reduction through W&I (liability cap reduction)",
        "Review seller-specific exclusions and carve-outs",
        "Identify typical W&I exclusions (environmental, tax, pensions, known matters)",
        "Known / disclosed matters exclusion management"
      ],
      "out_of_scope": [
        "W&I broker selection (buyer-side)",
        "Premium negotiation (buyer matter)",
        "Seller-side W&I policy (sell-buy insurance)"
      ],
      "questions": [],
      "assumptions": "Buyer arranges W&I, seller supports. Optional.",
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
      "id": "wp-4-6-price-mechanism",
      "title": "Purchase Price Mechanism Design (Sell-Side)",
      "description": "Design and optimization of purchase price mechanics from seller's perspective",
      "bucket_id": "phase-spa-negotiation",
      "phase_id": "phase-spa-negotiation",
      "position": 5,
      "status": "open",
      "in_scope": [
        "Locked box vs. completion accounts analysis and recommendation",
        "Locked box date selection and leakage provision design",
        "Permitted leakage definitions (ordinary course of business)",
        "Working capital target/peg negotiation (if completion accounts)",
        "Purchase price allocation (PPA) optimization for seller",
        "Earn-out structure design (if applicable, seller-protective)",
        "Ticking fee / interest provisions (locked box to closing)",
        "Deferred consideration / vendor loan structure (if applicable)"
      ],
      "out_of_scope": [
        "Financial modelling (M&A advisor / CFO)",
        "Accounting advisory on completion accounts",
        "Tax PPA optimization (tax advisor)",
        "Fairness opinion"
      ],
      "questions": [],
      "assumptions": "Locked box preferred, single closing, EUR purchase price",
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
      "id": "wp-5-1-signing",
      "title": "Signing Preparation & Execution",
      "description": "Preparation and execution of signing from seller's perspective",
      "bucket_id": "phase-signing-conditions",
      "phase_id": "phase-signing-conditions",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Final document review and signing checklist",
        "Obtain shareholder resolutions approving the sale",
        "Coordinate notarization appointment (notary for GmbH shares, Section 15 GmbHG)",
        "Exclude or obtain waiver of pre-emption rights",
        "Prepare signature pages and powers of attorney",
        "Signing protocol and document distribution",
        "Coordinate supervisory board / advisory board approval",
        "Obtain Vinkulierung consent (for restricted shares)",
        "Coordinate drag-along / tag-along execution",
        "Coordinate employee communication plan",
        "Signing logistics for ancillary agreements"
      ],
      "out_of_scope": [
        "Multi-jurisdictional signing",
        "Apostille / legalization",
        "Contested shareholder resolution"
      ],
      "questions": [],
      "assumptions": "Notarization before German notary (Section 15 GmbHG), 1 signing event, consensual shareholder resolution",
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
      "id": "wp-5-2-regulatory",
      "title": "Regulatory Approvals (Sell-Side Cooperation)",
      "description": "Supporting the buyer with merger control and regulatory proceedings",
      "bucket_id": "phase-signing-conditions",
      "phase_id": "phase-signing-conditions",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Provide sell-side information for merger filing",
        "Supply antitrust-relevant market data",
        "Regulatory authority correspondence (sell-side obligations)",
        "Support FDI / foreign investment review (if required)",
        "Monitor regulatory deadlines",
        "Sector-specific regulatory notifications (BaFin, BNetzA, healthcare, etc.)",
        "EU Foreign Subsidies Regulation (FSR) screening support",
        "Seller's own regulatory filing obligations",
        "Cooperation obligations (data provision, market shares, customer/supplier information)"
      ],
      "out_of_scope": [
        "Submit merger filing (buyer responsibility)",
        "Phase II proceedings and remedy negotiation",
        "FDI filing (buyer responsibility)"
      ],
      "questions": [],
      "assumptions": "Buyer leads regulatory proceedings, seller cooperates. Optional.",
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
      "id": "wp-5-3-pre-closing",
      "title": "Pre-Closing Covenants & Interim Management",
      "description": "Compliance with interim obligations from seller's perspective",
      "bucket_id": "phase-signing-conditions",
      "phase_id": "phase-signing-conditions",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Advise on ordinary course of business covenant compliance",
        "Review consent requirements for material business transactions",
        "Monitor own closing conditions (sell-side CPs)",
        "Prepare sell-side closing deliverables",
        "Coordinate management compliance with interim covenants",
        "Key employee retention during interim period",
        "Customer / supplier communication strategy",
        "Insurance coverage maintenance",
        "Compliance monitoring during interim"
      ],
      "out_of_scope": [
        "Operational management during interim period",
        "Third-party consent negotiation",
        "MAC defense against buyer withdrawal attempt"
      ],
      "questions": [],
      "assumptions": "Interim period 4-8 weeks, standard business operations",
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
      "id": "wp-5-4-consents",
      "title": "Consent & Third-Party Approvals (Sell-Side)",
      "description": "Obtaining change-of-control consents and third-party approvals required for closing",
      "bucket_id": "phase-signing-conditions",
      "phase_id": "phase-signing-conditions",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Prepare CoC consent matrix (from VDD and contract inventory)",
        "Coordinate bank consents (credit agreements with CoC clauses)",
        "Landlord notifications (if CoC in commercial leases)",
        "Regulatory consents / notifications (sector-specific)",
        "License / permit transfer requirements review",
        "Monitor consent progress",
        "Advise on refused consents (sell-side risk)"
      ],
      "out_of_scope": [
        "Renegotiation of commercial terms",
        "Regulatory applications (buyer-side)",
        "Credit agreement refinancing"
      ],
      "questions": [],
      "assumptions": "10-30 CoC-relevant contracts, seller actively supports",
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
      "id": "wp-6-1-closing",
      "title": "Closing Mechanics (Sell-Side)",
      "description": "Execution of share transfer and purchase price receipt",
      "bucket_id": "phase-closing-post",
      "phase_id": "phase-closing-post",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Prepare / review closing agenda (sell-side)",
        "Verify fulfillment of closing conditions",
        "Prepare and execute share transfer (assignment, Section 15 GmbHG notarization)",
        "Coordinate purchase price receipt (funds flow sell-side)",
        "Deliver sell-side closing deliverables",
        "Coordinate managing director / authorized signatory resignation",
        "Prepare commercial register filings",
        "Compile closing binder / bible",
        "Real estate transfer tax review (Section 1(2a)/(3)/(3a) GrEStG for real-estate-heavy targets)",
        "Tax clearance certificate (if real estate in target)",
        "Employee communication on closing day",
        "Release of shareholder loans (if applicable)",
        "Coordinate notarial certification of share transfer"
      ],
      "out_of_scope": [
        "Escrow setup (covered in ancillary agreements)",
        "Multi-jurisdictional closing",
        "Purchase price allocation among multiple sellers"
      ],
      "questions": [],
      "assumptions": "Simultaneous closing, 1 jurisdiction",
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
      "title": "Post-Closing Purchase Price Adjustment (Sell-Side)",
      "description": "Defense of seller's position in working capital disputes",
      "bucket_id": "phase-closing-post",
      "phase_id": "phase-closing-post",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Prepare completion statement (if sell-side obligation)",
        "Review buyer's completion statement",
        "Defend seller's position on working capital differences",
        "Coordinate with auditors",
        "Support expert determination proceedings (sell-side)",
        "Locked box leakage claim defense (if locked box mechanism used)"
      ],
      "out_of_scope": [
        "Arbitration proceedings on purchase price adjustments",
        "Earn-out calculation and defense",
        "Accounting advisory"
      ],
      "questions": [],
      "assumptions": "Completion accounts mechanism, 60 days. Optional for locked box.",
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
      "title": "Escrow / Holdback Release",
      "description": "Monitoring of escrow deadlines and release coordination",
      "bucket_id": "phase-closing-post",
      "phase_id": "phase-closing-post",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Monitor escrow / holdback deadlines",
        "Review and defend against buyer claims on escrow",
        "Coordinate escrow release with escrow agent",
        "Advise on disputed claims",
        "Enforce release upon deadline expiry"
      ],
      "out_of_scope": [
        "Judicial enforcement of escrow release",
        "Arbitration proceedings on escrow claims",
        "W&I insurer negotiation (buyer-side)"
      ],
      "questions": [],
      "assumptions": "Escrow 10-15% of purchase price, 12-18 months. Optional.",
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
      "title": "Warranty Defense (Share Deal)",
      "description": "Defense against buyer's warranty claims",
      "bucket_id": "phase-closing-post",
      "phase_id": "phase-closing-post",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Monitor warranty periods and limitation periods",
        "Review and defend against buyer claims",
        "Analyze disclosure schedule coverage",
        "Defend indemnification claims",
        "Coordinate with D&O insurance (if relevant)",
        "Environmental warranty / indemnity claim defense",
        "Tax indemnity claim defense",
        "Pension-related claim defense",
        "GDPR-related claim defense",
        "Compliance-related claim defense"
      ],
      "out_of_scope": [
        "Judicial defense",
        "Arbitration / mediation",
        "Settlement negotiations on major claims",
        "Unwinding scenario advisory"
      ],
      "questions": [],
      "assumptions": "Warranty period 18-24 months. Optional, retainer recommended.",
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
      "id": "wp-6-5-gdpr-separation",
      "title": "Post-Closing GDPR & Data Separation",
      "description": "GDPR-compliant data transfer and separation between seller and target post-closing",
      "bucket_id": "phase-closing-post",
      "phase_id": "phase-closing-post",
      "position": 4,
      "status": "open",
      "in_scope": [
        "Prepare data transfer plan under GDPR",
        "Deletion of transferred data from seller systems",
        "Data subject notification (if required under Art. 13/14 GDPR)",
        "Update records of processing activities",
        "DPA compliance verification",
        "Data breach protocol for transition period"
      ],
      "out_of_scope": [
        "IT migration (technical)",
        "Data cleansing and quality management",
        "New data infrastructure (buyer)",
        "Cross-border data transfer mechanisms (SCCs, adequacy decisions)"
      ],
      "questions": [],
      "assumptions": "GDPR applicable, no cross-border data transfers requiring SCCs",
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
      "id": "wp-6-6-md-transition",
      "title": "Post-Closing MD Transition & Corporate Housekeeping",
      "description": "Managing director transition and corporate clean-up after closing",
      "bucket_id": "phase-closing-post",
      "phase_id": "phase-closing-post",
      "position": 5,
      "status": "open",
      "in_scope": [
        "Prepare and coordinate managing director resignation / removal",
        "Discharge of outgoing managing director (buyer shareholder resolution)",
        "Commercial register filings (MD change, articles of association amendments if any)",
        "Transfer / amend bank account signatory authorities",
        "Transfer insurance policies (ensure D&O run-off for outgoing MD)",
        "Fulfill outstanding shareholder obligations (capital contributions, additional payments)",
        "Ongoing managing director duties until effective departure (compliance, accounting)",
        "Handover protocol and knowledge transfer"
      ],
      "out_of_scope": [
        "Ongoing management after closing (buyer)",
        "Buyer's restructuring measures",
        "Post-merger integration"
      ],
      "questions": [],
      "assumptions": "1 GmbH, 1 jurisdiction, cooperative transition",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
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

export const MA_SELLSIDE_SHARE_DEAL_META = {
  name: "M&A Sell-Side Share Deal (Standard)",
  description: "Standard process model for M&A mandates on the seller side in share deal transactions. 6 phases, 29 work packages with VDD, data room management, bidding process, SPA review, purchase price mechanism design, and warranty defense.",
  mandate_type: "ma" as const
};
