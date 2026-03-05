/**
 * M&A Sell-Side Share Deal - Standard Template Seed Data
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
        "Coordination with M&A advisor / investment bank (if mandated)"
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
        "Tax-optimized exit planning (capital gains, holding privilege, Sec. 8b CIT Act)",
        "Review of corporate law approval requirements (shareholder resolution, pre-emption rights)",
        "Review of existing shareholders' agreements for transfer restrictions",
        "Analyze tag-along / drag-along clauses",
        "Identify regulatory approval requirements",
        "Preliminary transaction timeline"
      ],
      "out_of_scope": [
        "Detailed tax opinions and tax modelling",
        "Pre-sale restructuring measures (transformation law)",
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
        "Standstill clauses (if desired)",
        "Non-solicitation clauses (employees/customers)"
      ],
      "out_of_scope": [
        "Individual NDA negotiation with each bidder",
        "Multi-jurisdictional NDAs",
        "Separate data room usage agreements"
      ],
      "questions": [],
      "assumptions": "Standard NDA, German law, 5–10 potential bidders",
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
        "Employment law review (employment contracts, pensions, MD agreements)",
        "IP/IT review (trademarks, patents, licenses, GDPR)",
        "Review of pending/threatened litigation",
        "Prepare vendor legal due diligence report"
      ],
      "out_of_scope": [
        "Financial vendor DD (by auditing firm)",
        "Tax vendor DD (by tax advisor)",
        "Commercial / market DD",
        "Proactive remediation of identified risks (pre-sale clean-up)",
        "Reliance letter for buyer"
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
        "Define data room structure (create index)",
        "Coordinate document procurement with client",
        "Quality review and redaction of sensitive data",
        "Legal completeness review",
        "Access management and authorization concept (tiered by bidding round)",
        "Ongoing updates during the process"
      ],
      "out_of_scope": [
        "Technical setup of VDR provider (Intralinks, Datasite, etc.)",
        "Compile financial and tax documents",
        "Prepare operational documents and KPIs"
      ],
      "questions": [],
      "assumptions": "1 virtual data room, 500–2,000 documents",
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
        "Legal review of CIM for liability risks (prospectus liability analogy)",
        "Review of disclaimers and limitation of liability",
        "Ensure consistency with VDD findings",
        "Advise on competition-sensitive information (antitrust)",
        "Review compatibility with existing confidentiality obligations"
      ],
      "out_of_scope": [
        "CIM preparation (by M&A advisor)",
        "Financial model and valuation documents",
        "Teaser preparation",
        "Market and competition analysis"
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
        "Q&A process and expert session rules"
      ],
      "out_of_scope": [
        "Buyer outreach and long list management (by M&A advisor)",
        "Prepare bidder presentation",
        "Financial evaluation of incoming offers"
      ],
      "questions": [],
      "assumptions": "Structured bidding process, 3–8 bidders. Reduced scope for bilateral deals.",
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
        "Comparison matrix of offers (legal terms)",
        "Evaluate purchase price mechanics and payment terms",
        "Analyze proposed conditions precedent",
        "Assess certainty of funds",
        "Shortlist / bidder selection recommendation"
      ],
      "out_of_scope": [
        "Financial evaluation of offers (by M&A advisor)",
        "Strategic evaluation of buyers (strategic fit)",
        "LOI negotiation with individual bidders",
        "Reference checks of bidders"
      ],
      "questions": [],
      "assumptions": "3–8 LOIs in indicative round, 2–3 in final round",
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
        "Coordinate buyer DD process (sell-side DD management)",
        "Q&A management: review and approve responses to buyer questions",
        "Protect confidential information (need-to-know basis)",
        "Coordinate with internal management for DD responses",
        "Monitor data room activities (who sees what)",
        "Escalation of critical information requests"
      ],
      "out_of_scope": [
        "Subject-matter DD responses (by management/CFO)",
        "Financial and tax DD support",
        "Conduct operational expert sessions",
        "Prepare additional DD materials"
      ],
      "questions": [],
      "assumptions": "2–3 bidders in final round, 4–8 weeks DD phase",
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
        "Coach management on legal do's and don'ts",
        "Attend presentation meetings",
        "Review presentation-related materials for legal risks",
        "Record legally relevant statements"
      ],
      "out_of_scope": [
        "Prepare presentation itself (by management/M&A advisor)",
        "Financial Q&A and model discussion",
        "Organize site visits"
      ],
      "questions": [],
      "assumptions": "2–4 management presentations",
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
        "Evaluate warranty and indemnification offerings",
        "Analyze proposed closing mechanics",
        "Assess bidders' W&I insurance readiness",
        "Buyer selection recommendation (legal perspective)",
        "Develop negotiation strategy (sell-side positioning)"
      ],
      "out_of_scope": [
        "Financial evaluation and ranking (by M&A advisor)",
        "Negotiation with bidders' financing banks",
        "Strategic buyer selection (board decision)"
      ],
      "questions": [],
      "assumptions": "2–3 binding offers",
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
        "Review and limit indemnification catalog claims",
        "Optimize purchase price mechanics from seller's perspective",
        "Narrowly define conditions precedent (minimal CPs)",
        "Limit or exclude MAC clause"
      ],
      "out_of_scope": [
        "Prepare sell-side SPA draft (in seller-led processes)",
        "Earn-out structuring and negotiation",
        "Escrow agreement and escrow account setup",
        "Tax indemnity negotiation (by tax advisor)"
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
        "Negotiate warranties (limit scope/duration/amount)",
        "Negotiate liability limitations (caps, time limits)",
        "Enforce seller's knowledge qualifier",
        "Negotiate purchase price mechanics (locked box preferred)",
        "Negotiate non-compete / non-solicitation (minimize duration and scope)",
        "Maintain issues list and escalation management",
        "Negotiate closing conditions and interim covenants"
      ],
      "out_of_scope": [
        "Negotiation rounds beyond round 5",
        "Mediation or arbitration clause negotiation",
        "Parallel negotiation with multiple buyers (after exclusivity)",
        "Negotiation in foreign jurisdiction / language"
      ],
      "questions": [],
      "assumptions": "Max. 5 negotiation rounds, bilateral after exclusivity granted",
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
        "Review consistency with SPA warranties"
      ],
      "out_of_scope": [
        "Supplemental review (updated disclosures prior to closing)",
        "Financial disclosures (by CFO/tax advisor)",
        "Prepare data room indices as reference"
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
        "Transitional services agreement (seller as service provider)",
        "Managing director continuation or severance arrangements",
        "Prepare shareholder resolutions for share transfer",
        "Notarization preparation (GmbH shares)",
        "Escrow / holdback agreement (minimize amount and duration)"
      ],
      "out_of_scope": [
        "Management participation programs for buyer (MIP/ESOP)",
        "Shareholders' agreement (in partial sales / rollover)",
        "Rollover / reinvestment agreement",
        "Long-term consulting agreements for departing shareholders"
      ],
      "questions": [],
      "assumptions": "Up to 5 ancillary documents, clean exit focus",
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
      "title": "W&I Insurance (Sell-Side / Seller Flip)",
      "description": "W&I insurance support from seller's perspective",
      "bucket_id": "phase-spa-negotiation",
      "phase_id": "phase-spa-negotiation",
      "position": 4,
      "status": "open",
      "in_scope": [
        "Coordination with buyer's W&I broker",
        "Ensure consistency of SPA warranties with W&I policy",
        "Review W&I-driven SPA adjustments (seller flip)",
        "Advise on liability reduction through W&I (liability cap reduction)",
        "Review seller-specific exceptions and carve-outs"
      ],
      "out_of_scope": [
        "Selection and appointment of W&I broker (buyer-side)",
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
      "id": "wp-5-1-signing",
      "title": "Signing Preparation & Execution",
      "description": "Preparation and execution of signing from seller's perspective",
      "bucket_id": "phase-signing-conditions",
      "phase_id": "phase-signing-conditions",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Final document review and signing checklist",
        "Obtain shareholder resolutions to approve the sale",
        "Coordinate notarization appointment (notary for GmbH shares)",
        "Exclude or obtain waiver of pre-emption rights",
        "Prepare signature pages and powers of attorney",
        "Signing protocol and document distribution"
      ],
      "out_of_scope": [
        "Multi-jurisdictional signing",
        "Apostille and legalization procedures",
        "Shareholder meeting with contested resolution"
      ],
      "questions": [],
      "assumptions": "Notarization before German notary, 1 signing event, consensual shareholder resolution",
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
      "title": "Regulatory Approvals (Sell-Side Support)",
      "description": "Supporting the buyer with merger control and regulatory proceedings",
      "bucket_id": "phase-signing-conditions",
      "phase_id": "phase-signing-conditions",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Contribute to merger filing documents (sell-side information)",
        "Provide antitrust-relevant market data",
        "Correspondence with antitrust authority (sell-side obligations)",
        "Support FDI / foreign investment review (if required)",
        "Monitor regulatory deadlines"
      ],
      "out_of_scope": [
        "Submit merger filing (buyer responsibility)",
        "Phase II proceedings and remedy negotiation",
        "FDI filing (buyer responsibility)"
      ],
      "questions": [],
      "assumptions": "Buyer leads regulatory proceedings, seller supports. Optional.",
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
        "Advise on compliance with ordinary course of business covenants",
        "Review consent requirements for material business transactions",
        "Monitor own closing conditions (sell-side CPs)",
        "Prepare closing deliverables (sell-side)",
        "Coordinate with management on compliance with interim covenants"
      ],
      "out_of_scope": [
        "Operational management during interim period",
        "Negotiation of third-party consents",
        "MAC defense against buyer withdrawal attempt"
      ],
      "questions": [],
      "assumptions": "Interim period 4–8 weeks, standard business operations",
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
        "Prepare and execute share transfer (assignment)",
        "Coordinate purchase price receipt (funds flow sell-side)",
        "Provide closing deliverables (sell-side)",
        "Coordinate resignation of managing directors / authorized signatories",
        "Prepare commercial register filings",
        "Compile closing binder / bible"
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
        "Support expert determination proceedings (sell-side)"
      ],
      "out_of_scope": [
        "Arbitration proceedings on purchase price adjustments",
        "Earn-out calculation and defense",
        "Accounting advisory"
      ],
      "questions": [],
      "assumptions": "Closing accounts mechanism, 60 days. Optional for locked box.",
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
        "Review buyer claims against the escrow",
        "Coordinate escrow release with escrow agent",
        "Advise on disputed claims against holdback",
        "Enforce release upon deadline expiry"
      ],
      "out_of_scope": [
        "Judicial enforcement of escrow release",
        "Arbitration proceedings on escrow claims",
        "Negotiation with W&I insurer (buyer-side)"
      ],
      "questions": [],
      "assumptions": "Escrow 10–15% of purchase price, duration 12–18 months. Optional.",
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
      "title": "Warranty Defense",
      "description": "Defense against buyer's warranty claims",
      "bucket_id": "phase-closing-post",
      "phase_id": "phase-closing-post",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Monitor warranty periods and limitation periods",
        "Review and defend against buyer claims",
        "Analyze disclosure schedule coverage",
        "Defend against indemnification claims",
        "Coordinate with D&O insurance (if relevant)"
      ],
      "out_of_scope": [
        "Judicial defense against warranty claims",
        "Arbitration / mediation",
        "Settlement negotiations on major claims",
        "Unwinding scenario advisory"
      ],
      "questions": [],
      "assumptions": "Warranty period 18–24 months. Optional, retainer recommended.",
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

export const MA_SELLSIDE_SHARE_DEAL_META = {
  name: "M&A Sell-Side Share Deal (Standard)",
  description: "Standard process model for M&A mandates on the seller side in share deal transactions. 6 phases, 23 work packages with VDD, data room management, bidding process, SPA review, and warranty defense.",
  mandate_type: "ma" as const
};
