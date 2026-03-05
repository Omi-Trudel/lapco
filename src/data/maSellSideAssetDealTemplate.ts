/**
 * M&A Sell-Side Asset Deal - Standard Template Seed Data
 * 
 * Combines Sell-Side perspective with Asset Deal mechanics:
 * - VDD with asset perimeter analysis and consent overview
 * - Data room with asset-deal-specific structure
 * - APA review (not drafting) from seller perspective
 * - Disclosure Schedules + APA Schedules preparation
 * - Section 613a management from seller side
 * - Consent support (seller assists, buyer leads)
 * - Warranty DEFENSE + Successor Liability defense
 * - Escrow Release management
 * 
 * Compatible with: matter_templates.phases JSONB, WorkPackageService, TemplateWorkflowBoard
 */

import { TemplateData } from '@/types/workpackage';

export const MA_SELLSIDE_ASSET_DEAL_TEMPLATE: TemplateData = {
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
      "id": "phase-apa-negotiation",
      "title": "APA Negotiation (Sell-Side)",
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
      "description": "Mandate acceptance on the seller side",
      "bucket_id": "phase-pre-transaction",
      "phase_id": "phase-pre-transaction",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Prepare engagement letter / mandate agreement",
        "Conflict-of-interest check (firm-internal)",
        "KYC / anti-money laundering review of the client",
        "Initial meeting and capture of exit objectives",
        "Establish internal deal team",
        "Coordination with M&A advisor / investment bank"
      ],
      "out_of_scope": [
        "Search and selection of M&A advisor",
        "Company valuation",
        "Buyer screening and long list",
        "Financial modelling"
      ],
      "questions": [],
      "assumptions": "1 seller, 1 jurisdiction",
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
      "title": "Exit Structuring (Asset Deal Sell-Side)",
      "description": "Asset perimeter definition, tax-optimized exit planning, and sale preparation",
      "bucket_id": "phase-pre-transaction",
      "phase_id": "phase-pre-transaction",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Analysis and confirmation of asset deal structure (sell-side)",
        "Definition of asset perimeter (which assets are being sold)",
        "Tax-optimized exit planning (VAT implications, RETT, depreciation values)",
        "Review of corporate law approval requirements",
        "Review of existing shareholders' agreements for transfer restrictions",
        "Identification of change-of-control clauses in material contracts",
        "Preliminary consent inventory",
        "Prepare transaction timeline"
      ],
      "out_of_scope": [
        "Detailed tax opinions and tax modelling",
        "Pre-sale restructuring / carve-out measures",
        "Financing advisory for buyer",
        "Company valuation",
        "Alternative exit options (share deal, IPO, MBO)",
        "Incorporation of a special purpose vehicle"
      ],
      "questions": [],
      "assumptions": "Asset deal sell-side, 1 business operation, German jurisdiction",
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
        "Standstill clauses",
        "Non-solicitation (employees/customers)",
        "Asset-deal-specific confidentiality provisions (customer lists, supplier relationships)"
      ],
      "out_of_scope": [
        "Individual NDA negotiation per bidder",
        "Multi-jurisdictional NDAs",
        "Separate data room usage agreements"
      ],
      "questions": [],
      "assumptions": "Standard NDA, German law, 5–10 bidders",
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
      "title": "Vendor Legal DD (Asset-Deal-Specific)",
      "description": "Sell-side DD focusing on transferability, consents, and Section 613a",
      "bucket_id": "phase-preparation",
      "phase_id": "phase-preparation",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Conduct vendor legal due diligence",
        "Corporate law review (ownership, authority to dispose)",
        "Asset perimeter review: ownership and encumbrances",
        "Contract law review with initial consent analysis",
        "Employment law review incl. Section 613a preliminary analysis",
        "IP/IT review: ownership and transferability",
        "Permits and licenses: review transferability",
        "Litigation and liability risks (successor liability)",
        "Prepare vendor legal DD report with consent overview"
      ],
      "out_of_scope": [
        "Financial vendor DD",
        "Tax vendor DD",
        "Commercial DD",
        "Proactive remediation of identified risks (pre-sale clean-up)",
        "Reliance letter for buyer"
      ],
      "questions": [],
      "assumptions": "1 business operation, no foreign assets, standard complexity",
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
      "title": "Data Room Setup & Management (Asset Deal Structure)",
      "description": "Data room with asset-deal-specific structure: contracts, permits, employee lists",
      "bucket_id": "phase-preparation",
      "phase_id": "phase-preparation",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Define data room structure/index (asset-deal-specific)",
        "Coordinate document procurement",
        "Upload asset inventory and fixed asset registers",
        "Categorize contracts by transferability",
        "Structure permits and licenses separately",
        "Prepare employee lists and employment contracts",
        "Quality review and redaction of sensitive data",
        "Access management (tiered by bidding round)",
        "Ongoing updates"
      ],
      "out_of_scope": [
        "VDR provider setup (technical)",
        "Compile financial and tax documents",
        "Prepare operational documents and KPIs"
      ],
      "questions": [],
      "assumptions": "500–2,500 documents (more than share deal due to asset inventory)",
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
      "description": "Review of CIM with focus on asset perimeter presentation",
      "bucket_id": "phase-preparation",
      "phase_id": "phase-preparation",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Review CIM for liability risks (prospectus liability analogy)",
        "Review accuracy of asset perimeter presentation",
        "Disclaimers and limitation of liability",
        "Consistency with VDD findings",
        "Antitrust sensitivity",
        "Review Section 613a presentation in CIM"
      ],
      "out_of_scope": [
        "CIM preparation (M&A advisor)",
        "Financial model",
        "Teaser preparation",
        "Market analysis"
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
      "description": "Preparation of the process letter with asset-deal-specific provisions",
      "bucket_id": "phase-preparation",
      "phase_id": "phase-preparation",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Prepare process letter with timeline",
        "Define bidding rounds (indicative, binding)",
        "Award criteria (incl. bidder consent risk assessment)",
        "Exclusivity and binding provisions",
        "Asset perimeter provisions and reservation of changes",
        "Management presentation and Q&A rules",
        "Requirements for bidder APA markup"
      ],
      "out_of_scope": [
        "Buyer outreach and long list (M&A advisor)",
        "Prepare bidder presentation",
        "Financial evaluation of offers"
      ],
      "questions": [],
      "assumptions": "Structured bidding process, 3–8 bidders",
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
      "description": "Legal analysis of LOIs with focus on asset perimeter and liability assumption",
      "bucket_id": "phase-bidding-dd",
      "phase_id": "phase-bidding-dd",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Legal analysis of LOIs / term sheets",
        "Comparison matrix (legal terms)",
        "Evaluate bidders' asset perimeter proposals",
        "Analyze proposed liability assumption (assumed vs. excluded)",
        "Evaluate proposed Section 613a arrangements",
        "Assess certainty of funds",
        "Evaluate bidders' consent risk appetite",
        "Shortlist recommendation (legal perspective)"
      ],
      "out_of_scope": [
        "Financial evaluation (M&A advisor)",
        "Strategic fit (board decision)",
        "LOI negotiation with individual bidders",
        "Reference checks"
      ],
      "questions": [],
      "assumptions": "3–8 LOIs, shortlist of 2–3 bidders",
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
      "description": "Managing buyer DD with asset-deal-specific Q&A",
      "bucket_id": "phase-bidding-dd",
      "phase_id": "phase-bidding-dd",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Manage buyer DD process (sell-side DD management)",
        "Q&A management: review and approve responses",
        "Protect confidential information (need-to-know basis)",
        "Coordinate with management for DD responses",
        "Coordinate asset perimeter questions",
        "Manage consent-related questions",
        "Manage Section 613a information requests",
        "Data room monitoring",
        "Escalation of critical inquiries"
      ],
      "out_of_scope": [
        "Subject-matter DD responses (management/CFO)",
        "Financial and tax DD support",
        "Operational expert sessions",
        "Prepare additional DD materials"
      ],
      "questions": [],
      "assumptions": "2–3 bidders in final round, 4–10 weeks DD (longer than share deal)",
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
      "description": "Preparation with focus on asset perimeter and transition planning",
      "bucket_id": "phase-bidding-dd",
      "phase_id": "phase-bidding-dd",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Legal preparation of management presentations",
        "Coaching on do's and don'ts (esp. Section 613a, consents)",
        "Attend presentation meetings",
        "Review presentation-related materials",
        "Record legally relevant statements"
      ],
      "out_of_scope": [
        "Prepare presentation (management/M&A advisor)",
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
      "description": "Analysis of binding offers with asset deal focus",
      "bucket_id": "phase-bidding-dd",
      "phase_id": "phase-bidding-dd",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Legal analysis of binding offers",
        "Compare bidder APA markup positions",
        "Evaluate asset perimeter proposals (purchased vs. excluded assets)",
        "Compare assumed vs. excluded liabilities",
        "Evaluate and compare warranty offerings",
        "Compare Section 613a arrangements and employee transfer proposals",
        "Evaluate consent risk allocation",
        "Assess W&I insurance readiness",
        "Buyer selection recommendation (legal)",
        "Develop negotiation strategy (sell-side)"
      ],
      "out_of_scope": [
        "Financial ranking (M&A advisor)",
        "Financing bank negotiation",
        "Strategic buyer selection (board)"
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
      "id": "wp-4-1-apa-review",
      "title": "APA Review & Commentary (Sell-Side)",
      "description": "Review of buyer's APA draft from seller's perspective",
      "bucket_id": "phase-apa-negotiation",
      "phase_id": "phase-apa-negotiation",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Review buyer's APA draft (first draft review)",
        "Prepare sell-side markup",
        "Review and optimize asset perimeter (seller's perspective)",
        "Maximize excluded liabilities (seller protection)",
        "Minimize warranty catalog (scope, duration, amount)",
        "Maximize liability limitations (caps, de minimis, baskets)",
        "Limit indemnification claims",
        "Enforce seller's knowledge qualifier",
        "Optimize purchase price allocation from seller's perspective",
        "Review Section 613a clauses (seller risk allocation)",
        "Narrowly define conditions precedent",
        "Limit or exclude MAC clause"
      ],
      "out_of_scope": [
        "Prepare sell-side APA draft (in seller-led processes)",
        "Earn-out structuring",
        "Escrow setup",
        "Tax indemnity (tax advisor)",
        "Tax PPA optimization"
      ],
      "questions": [],
      "assumptions": "Buyer provides first draft, sell-side reviews",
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
      "id": "wp-4-2-apa-negotiation",
      "title": "APA Negotiation (Markup Rounds)",
      "description": "Sell-side negotiation: minimize liability, secure clean exit",
      "bucket_id": "phase-apa-negotiation",
      "phase_id": "phase-apa-negotiation",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Lead negotiations from sell-side perspective",
        "Negotiate asset perimeter (minimize excluded assets)",
        "Enforce excluded liabilities",
        "Limit warranties (scope and duration)",
        "Maximize liability limitations",
        "Negotiate purchase price allocation",
        "Negotiate Section 613a risk allocation",
        "Consent risk allocation (who bears risk of refusal)",
        "Minimize non-compete / non-solicitation",
        "Maintain issues list and escalation",
        "Negotiate closing conditions"
      ],
      "out_of_scope": [
        "More than 5 negotiation rounds",
        "Arbitration clause negotiation",
        "Parallel negotiation after exclusivity",
        "Foreign language negotiation"
      ],
      "questions": [],
      "assumptions": "Max. 5 rounds, bilateral after exclusivity",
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
      "id": "wp-4-3-schedules",
      "title": "APA Schedules & Disclosure Schedules Preparation",
      "description": "Preparation of comprehensive APA schedules from seller's perspective",
      "bucket_id": "phase-apa-negotiation",
      "phase_id": "phase-apa-negotiation",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Contribute to purchased assets schedule (seller provides basis)",
        "Define excluded assets schedule (seller's interest)",
        "Narrowly define assumed liabilities",
        "Maximize excluded liabilities",
        "Assigned contracts schedule (transferring contracts)",
        "Employee schedule (transferring employees)",
        "Prepare disclosure schedules (sell-side core task)",
        "Maximize disclosure scope (seller protection)",
        "Reconcile with VDD and DD Q&A records",
        "Update consent matrix"
      ],
      "out_of_scope": [
        "Updated schedules prior to closing",
        "Financial disclosures (CFO)",
        "Inventory valuation (accounting)"
      ],
      "questions": [],
      "assumptions": "Seller prepares key schedules (reverse of buy-side)",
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
      "title": "Ancillary Agreements (Sell-Side Asset Deal)",
      "description": "TSA, non-compete, IP assignment, Section 613a notices from seller's perspective",
      "bucket_id": "phase-apa-negotiation",
      "phase_id": "phase-apa-negotiation",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Transitional services agreement (seller as service provider – minimize scope)",
        "Non-compete / non-solicitation (minimize duration and scope)",
        "IP assignment agreements (only for purchased assets)",
        "Coordinate landlord consent for lease agreements",
        "Section 613a notification letter (draft from sell-side perspective)",
        "Handover protocol for physical assets",
        "Escrow / holdback agreement (minimize amount and duration)"
      ],
      "out_of_scope": [
        "Shareholders' agreement (in partial sales)",
        "Management participation programs (buyer)",
        "IT migration agreement",
        "Long-term supply agreements with buyer",
        "Consulting agreements for departing shareholders"
      ],
      "questions": [],
      "assumptions": "Up to 8 ancillary documents (more extensive than share deal sell-side)",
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
      "title": "W&I Insurance (Sell-Side Asset Deal)",
      "description": "W&I support from seller's perspective in asset deal",
      "bucket_id": "phase-apa-negotiation",
      "phase_id": "phase-apa-negotiation",
      "position": 4,
      "status": "open",
      "in_scope": [
        "Coordination with buyer's W&I broker",
        "Align APA warranties with W&I policy",
        "Review seller-flip adjustments",
        "Liability reduction through W&I",
        "Clarify asset-deal-specific coverage questions",
        "Review seller carve-outs (esp. successor liability)"
      ],
      "out_of_scope": [
        "W&I broker selection (buyer-side)",
        "Premium negotiation",
        "Seller-side W&I policy",
        "Tax opinion letters"
      ],
      "questions": [],
      "assumptions": "Buyer arranges W&I. Optional.",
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
      "title": "Signing & Section 613a Notification (Sell-Side)",
      "description": "Signing preparation and Section 613a notification from seller's perspective",
      "bucket_id": "phase-signing-conditions",
      "phase_id": "phase-signing-conditions",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Final document review and signing checklist",
        "Shareholder resolutions to approve asset sale",
        "Notarization (only if real estate is within asset perimeter)",
        "Prepare signature pages and powers of attorney",
        "Signing protocol and document distribution",
        "Finalize Section 613a notification letter and coordinate dispatch",
        "Set up condition precedent tracking"
      ],
      "out_of_scope": [
        "Multi-jurisdictional signing",
        "Apostille / legalization",
        "Conduct employee information events",
        "Contested shareholder resolution"
      ],
      "questions": [],
      "assumptions": "1 signing event, notary only for real estate, consensual resolution",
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
      "id": "wp-5-2-consent-support",
      "title": "Consent Support (Sell-Side)",
      "description": "Participation in consent procurement from seller's perspective",
      "bucket_id": "phase-signing-conditions",
      "phase_id": "phase-signing-conditions",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Coordinate consent matrix with buyer",
        "Seller-side consent requests to contractual counterparties",
        "Coordinate with own contractual partners",
        "Coordinate landlord consent for lease agreements",
        "Monitor consent progress",
        "Advise on refused consents (sell-side risk)"
      ],
      "out_of_scope": [
        "Buyer-side consent procurement",
        "Renegotiation of commercial terms",
        "Application for public-law permits (buyer)"
      ],
      "questions": [],
      "assumptions": "Seller actively supports, buyer leads. 20–40 consents.",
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
      "id": "wp-5-3-regulatory",
      "title": "Regulatory Support (Sell-Side)",
      "description": "Support for merger control and regulatory proceedings",
      "bucket_id": "phase-signing-conditions",
      "phase_id": "phase-signing-conditions",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Provide sell-side information for merger filing",
        "Supply antitrust market data",
        "Regulatory authority correspondence (sell-side obligations)",
        "FDI/foreign investment review support (if required)",
        "Monitor regulatory deadlines"
      ],
      "out_of_scope": [
        "Submit merger filing (buyer)",
        "Phase II proceedings",
        "FDI filing (buyer)"
      ],
      "questions": [],
      "assumptions": "Buyer leads regulatory proceedings. Optional.",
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
      "id": "wp-5-4-pre-closing",
      "title": "Pre-Closing Compliance & Handover Preparation (Sell-Side)",
      "description": "Compliance with interim obligations and preparation of asset handover",
      "bucket_id": "phase-signing-conditions",
      "phase_id": "phase-signing-conditions",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Comply with ordinary course of business covenants",
        "Review consent requirements for business transactions",
        "Fulfill own closing conditions (sell-side CPs)",
        "Monitor Section 613a objection period (1 month)",
        "Prepare sell-side closing deliverables",
        "Physically prepare asset handover",
        "Coordinate management compliance with interim covenants"
      ],
      "out_of_scope": [
        "Operational management during interim period",
        "MAC defense against buyer withdrawal attempt",
        "IT migration planning and execution"
      ],
      "questions": [],
      "assumptions": "4–10 weeks interim (longer than share deal due to consents and Section 613a)",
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
      "title": "Closing & Asset Handover (Sell-Side)",
      "description": "Execution of individual asset transfers and purchase price receipt",
      "bucket_id": "phase-closing-post",
      "phase_id": "phase-closing-post",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Prepare/review closing agenda (sell-side)",
        "Verify fulfillment of closing conditions",
        "Execute individual asset transfers (sell-side participation)",
        "Assist with land registry transfers (for real estate)",
        "Assist with trademark/patent transfers at DPMA/EPO",
        "Coordinate purchase price receipt (funds flow sell-side)",
        "Deliver sell-side closing deliverables",
        "Prepare/sign handover protocol for physical assets",
        "Assist with commercial register filings (for business name transfer)",
        "Compile closing binder / bible"
      ],
      "out_of_scope": [
        "Escrow setup (covered in ancillary agreements)",
        "Multi-jurisdictional closing",
        "Physical inventory at closing date",
        "IT system handover and data migration"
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
      "description": "Defense in working capital and inventory disputes",
      "bucket_id": "phase-closing-post",
      "phase_id": "phase-closing-post",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Prepare completion statement (if sell-side obligation)",
        "Review buyer's completion statement",
        "Defend seller's position on working capital differences",
        "Advise on inventory valuation disputes",
        "Coordinate with auditors",
        "Support expert determination proceedings (sell-side)"
      ],
      "out_of_scope": [
        "Arbitration proceedings on purchase price adjustments",
        "Earn-out calculation and defense",
        "Tax PPA renegotiation",
        "Accounting advisory"
      ],
      "questions": [],
      "assumptions": "Closing accounts, 60–90 days. Optional for locked box.",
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
        "Enforce release upon deadline expiry",
        "Review subsequently discovered excluded liabilities (sell-side defense)"
      ],
      "out_of_scope": [
        "Judicial enforcement of escrow release",
        "Arbitration proceedings on escrow claims",
        "W&I negotiation (buyer-side)"
      ],
      "questions": [],
      "assumptions": "Escrow 10–15% of purchase price, 12–18 months. Optional.",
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
      "title": "Warranty Defense (Asset Deal)",
      "description": "Defense against buyer claims focusing on successor liability and excluded liabilities",
      "bucket_id": "phase-closing-post",
      "phase_id": "phase-closing-post",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Monitor warranty periods and limitation periods",
        "Review and defend against buyer claims",
        "Analyze disclosure schedule coverage",
        "Defend indemnification claims",
        "Defend successor liability claims (asset-deal-specific)",
        "Review whether claims fall under excluded liabilities",
        "Coordinate with D&O insurance"
      ],
      "out_of_scope": [
        "Judicial defense",
        "Arbitration / mediation",
        "Settlement negotiations on major claims",
        "Unwinding scenario advisory",
        "Product liability claims"
      ],
      "questions": [],
      "assumptions": "18–24 months. Optional, retainer recommended.",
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

export const MA_SELLSIDE_ASSET_DEAL_META = {
  name: "M&A Sell-Side Asset Deal (Standard)",
  description: "Standard process model for M&A mandates on the seller side in asset deal transactions. 6 phases, 24 work packages.",
  mandate_type: "ma" as const
};
