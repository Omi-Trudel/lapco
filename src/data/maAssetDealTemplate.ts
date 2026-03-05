/**
 * M&A Buy-Side Asset Deal – Standard Template Seed Data
 * 
 * Asset Deal differs fundamentally from Share Deal:
 * - Buyer acquires individual assets/liabilities, not shares
 * - No automatic transfer of contracts, employees, or liabilities
 * - §613a BGB (Transfer of Undertakings) governs employee transfer
 * - Each asset requires individual transfer (singular succession)
 * - Broader consent requirements (contract assignments, permits, licenses)
 * - Purchase Price Allocation (PPA) for tax purposes
 * - No notarization for share transfer, but potentially for real estate
 * - VAT/Real Estate Transfer Tax implications
 * 
 * Compatible with: matter_templates.phases JSONB, WorkPackageService, TemplateWorkflowBoard
 */

import { TemplateData, StandardBucket, StandardWorkPackage } from '@/types/workpackage';

const buckets: StandardBucket[] = [
  { id: "phase-pre-transaction", title: "Pre-Transaction", position: 0, color: "bg-slate-100 border-slate-300" },
  { id: "phase-loi-term-sheet", title: "LOI / Term Sheet", position: 1, color: "bg-emerald-100 border-emerald-300" },
  { id: "phase-due-diligence", title: "Due Diligence", position: 2, color: "bg-amber-100 border-amber-300" },
  { id: "phase-apa-negotiation", title: "APA Negotiation", position: 3, color: "bg-purple-100 border-purple-300" },
  { id: "phase-signing-conditions", title: "Signing & Conditions", position: 4, color: "bg-yellow-100 border-yellow-300" },
  { id: "phase-closing-post", title: "Closing & Post-Closing", position: 5, color: "bg-teal-100 border-teal-300" }
];

const wpDefaults = {
  status: "open" as const,
  owner_id: null,
  deadline: null,
  activities: [],
  questions: [],
  currency: "EUR",
};

const pricingEmpty = (type: "festpreis" | "cap" | "aufwand") => ({
  pricing_type: type,
  fee_model: (type === "festpreis" ? "Festpreis" : type === "cap" ? "Cap" : "Aufwand") as "Festpreis" | "Cap" | "Aufwand",
  pricing: (type === "festpreis" ? "Festpreis" : type === "cap" ? "Cap" : "Aufwand") as "Festpreis" | "Cap" | "Aufwand",
  pricing_details: { currency: "EUR", hourly_rates: {}, total_amount: null, cap_amount: null },
});

const workPackages: StandardWorkPackage[] = [

  // ═══ PHASE 1: PRE-TRANSACTION ═══
  {
    ...wpDefaults, id: "wp-1-1-engagement", title: "Engagement & Conflict Check",
    description: "Mandate acceptance, conflict-of-interest review, and client KYC",
    bucket_id: "phase-pre-transaction", phase_id: "phase-pre-transaction", position: 0,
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
    assumptions: "1 target company, 1 jurisdiction, no intra-group conflicts",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-1-2-structuring", title: "Transaction Structuring (Asset Deal)",
    description: "Structural analysis of singular succession, asset perimeter definition, and tax optimization",
    bucket_id: "phase-pre-transaction", phase_id: "phase-pre-transaction", position: 1,
    in_scope: [
      "Analysis and confirmation of asset deal structure",
      "Definition of asset perimeter (assets to include/exclude)",
      "Tax structuring considerations (VAT, RETT, depreciation step-up, PPA)",
      "Assessment of need for buyer entity (NewCo/SPV)",
      "Identification of regulatory approval requirements",
      "Preparation of preliminary transaction timeline",
      "Initial assessment of consent requirements (contracts, permits, licenses)"
    ],
    out_of_scope: [
      "Detailed tax opinions and tax modelling",
      "Alternative structures (share deal, merger, demerger)",
      "Financing structuring and credit agreement negotiation",
      "Antitrust pre-assessment (merger filing analysis)",
      "Incorporation of buyer entity (NewCo/SPV)",
      "Foreign Direct Investment (FDI) screening analysis"
    ],
    assumptions: "Asset deal, 1 business operation, German jurisdiction, no corporate transformation",
    ...pricingEmpty("cap"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-1-3-nda", title: "NDA / Confidentiality Agreement",
    description: "Review, negotiation, or drafting of the confidentiality agreement",
    bucket_id: "phase-pre-transaction", phase_id: "phase-pre-transaction", position: 2,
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
      "NDAs for multiple jurisdictions"
    ],
    assumptions: "Bilateral NDA, German law, standard complexity",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },

  // ═══ PHASE 2: LOI / TERM SHEET ═══
  {
    ...wpDefaults, id: "wp-2-1-loi", title: "LOI / Term Sheet Drafting (Asset Deal)",
    description: "LOI with asset perimeter definition, selective liability assumption, and Purchase Price Allocation",
    bucket_id: "phase-loi-term-sheet", phase_id: "phase-loi-term-sheet", position: 0,
    in_scope: [
      "Drafting or review of Letter of Intent / Term Sheet",
      "Definition of asset perimeter (assets, liabilities, contracts, employees)",
      "Purchase price mechanics and Purchase Price Allocation (PPA) principles",
      "Provisions for selective liability assumption (Assumed Liabilities)",
      "Negotiate exclusivity clause (period, break fee)",
      "Provisions for transfer of undertakings under §613a BGB (employee transfer)",
      "Define milestones and DD period"
    ],
    out_of_scope: [
      "Detailed Purchase Price Allocation (tax optimization)",
      "Earn-out structuring and negotiation",
      "W&I insurance initiation",
      "Consortium agreement between co-investors",
      "Financing commitments / commitment letter review"
    ],
    assumptions: "1 business operation, bilateral negotiation, no auction structure",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-2-2-auction", title: "Process Letter / Auction Process",
    description: "Advisory in structured auction processes (only for auction procedures)",
    bucket_id: "phase-loi-term-sheet", phase_id: "phase-loi-term-sheet", position: 1,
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
    assumptions: "Only for auction processes. Out of scope by default.",
    ...pricingEmpty("cap"), currency: "EUR",
  },

  // ═══ PHASE 3: DUE DILIGENCE ═══
  {
    ...wpDefaults, id: "wp-3-1-dd-planning", title: "DD Planning & Coordination",
    description: "Project management of the due diligence phase with focus on asset perimeter",
    bucket_id: "phase-due-diligence", phase_id: "phase-due-diligence", position: 0,
    in_scope: [
      "Preparation of due diligence request list (asset-deal-specific)",
      "Setup and management of data room access",
      "Coordination of DD workstreams (legal, tax, financial)",
      "Regular status reports and issue tracking",
      "Management presentation / expert session preparation",
      "Preparation of preliminary asset/liability list for APA schedules"
    ],
    out_of_scope: [
      "Financial due diligence (by auditing firm)",
      "Tax due diligence (by tax advisors)",
      "Commercial / market due diligence",
      "Technical / IT / operational due diligence",
      "ESG / sustainability due diligence"
    ],
    assumptions: "1 data room, 1 jurisdiction, coordination with up to 3 advisors",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-3-2-asset-perimeter-dd", title: "Asset Perimeter & Ownership Analysis",
    description: "Review of legal ownership, encumbrances, and transferability of all assets to be acquired",
    bucket_id: "phase-due-diligence", phase_id: "phase-due-diligence", position: 1,
    in_scope: [
      "Identification and categorization of all material assets",
      "Review of legal ownership (title, possession, usage rights)",
      "Encumbrances and security interests (pledges, security assignments)",
      "Review of third-party retention of title",
      "Leasing agreements and hire-purchase arrangements",
      "Inventory and fixed asset register reconciliation",
      "Assessment of transferability of individual assets"
    ],
    out_of_scope: [
      "Technical valuation / appraisals of individual assets",
      "Valuation of intangible assets (brand valuation)",
      "Review of foreign assets",
      "Physical stocktaking / on-site inventory"
    ],
    assumptions: "1 business operation, German law, no foreign assets",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-3-3-contract-dd", title: "Contract DD & Consent Analysis",
    description: "Review of material contracts with focus on assignability, consent requirements, and novation",
    bucket_id: "phase-due-diligence", phase_id: "phase-due-diligence", position: 2,
    in_scope: [
      "Review of material customer and supplier contracts (top 20 each)",
      "Analysis of assignability and consent requirements",
      "Identification of non-assignable contracts (novation required)",
      "Review of non-compete and exclusivity clauses",
      "Termination rights and term provisions upon change of ownership",
      "Preparation of consent matrix (contract, consent obligor, status)",
      "Summary in contract review report"
    ],
    out_of_scope: [
      "Full review of all contracts below the materiality threshold",
      "Contract review in other jurisdictions / languages",
      "Obtaining third-party consents (occurs in closing phase)",
      "Renegotiation of existing contracts",
      "IT license contract audit and software transferability"
    ],
    assumptions: "Up to 120 material contracts, threshold EUR 25,000 p.a. (lower than share deal due to individual transfer)",
    ...pricingEmpty("cap"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-3-4-employment-dd", title: "Employment DD & §613a Analysis",
    description: "Review of employment relationships with focus on transfer of undertakings under §613a BGB",
    bucket_id: "phase-due-diligence", phase_id: "phase-due-diligence", position: 3,
    in_scope: [
      "Review of applicability of §613a BGB (transfer of undertakings)",
      "Identification of all affected employment relationships",
      "Review of employment contracts (template + individual key employees)",
      "Analysis of notification obligations under §613a(5) BGB",
      "Assessment of employees' right of objection (§613a(6) BGB)",
      "Occupational pension schemes and pension provisions",
      "Bonus programs, profit-sharing, and variable compensation",
      "Managing director / executive service contracts (not covered by §613a)"
    ],
    out_of_scope: [
      "Works council negotiations and reconciliation of interests / social plan",
      "Collective bargaining agreement analysis",
      "Drafting of §613a notification letters (occurs in signing phase)",
      "Workforce reduction planning and restructuring advisory",
      "Management equity programs (ESOP / VSOP / MIP)",
      "Expat / secondment agreements and immigration"
    ],
    assumptions: "Transfer of undertakings under §613a BGB applies, 50–200 employees, no works council",
    ...pricingEmpty("cap"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-3-5-ip-it-dd", title: "IP / IT Due Diligence & Transferability",
    description: "Review of IP ownership and transferability of intangible assets",
    bucket_id: "phase-due-diligence", phase_id: "phase-due-diligence", position: 4,
    in_scope: [
      "Review of trademark, patent, and domain registrations",
      "Analysis of IP ownership and transferability (assignment)",
      "License agreements and their assignability",
      "Data protection compliance (GDPR) and data transfer",
      "Review of material IT contracts and SaaS licenses for transferability",
      "Open-source software compliance (basic review)",
      "Domain names and social media accounts"
    ],
    out_of_scope: [
      "Freedom-to-operate opinions (patent)",
      "Comprehensive cybersecurity due diligence",
      "Software code audit / technical DD",
      "Data migration planning",
      "AI compliance review (EU AI Act)"
    ],
    assumptions: "Standard IP portfolio, all IP held by seller (not by third parties)",
    ...pricingEmpty("cap"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-3-6-permits-licenses-dd", title: "Permits, Licenses & Public Law",
    description: "Review of transferability of public law permits and licenses",
    bucket_id: "phase-due-diligence", phase_id: "phase-due-diligence", position: 5,
    in_scope: [
      "Inventory of all permits, licenses, and authorizations",
      "Review of transferability (personal vs. site-specific)",
      "Identification of permits requiring new applications",
      "Trade law requirements for the buyer",
      "Industry-specific regulation (e.g., emissions control, trade regulations)",
      "Timeline for new applications and transitional arrangements"
    ],
    out_of_scope: [
      "Filing of new permit applications for the buyer",
      "Detailed environmental law opinions",
      "Regulatory lobbying advisory",
      "Antitrust clearance review (separate work package)"
    ],
    assumptions: "German law, no highly regulated industry (pharma, banking)",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-3-7-real-estate-dd", title: "Real Estate Due Diligence",
    description: "Review of real estate to be transferred (real estate transfer tax relevant in asset deals)",
    bucket_id: "phase-due-diligence", phase_id: "phase-due-diligence", position: 6,
    in_scope: [
      "Review of land register extracts and encumbrances",
      "Analysis of lease and tenancy agreements (assumption vs. new agreement)",
      "Real estate transfer tax analysis (RETT on property transfer)",
      "Public law restrictions and building regulations",
      "Initial assessment of contamination and environmental liabilities",
      "Notarization requirements for real estate transfer"
    ],
    out_of_scope: [
      "Technical building valuation / market value appraisals",
      "Environmental reports (Phase I / Phase II Environmental Site Assessment)",
      "Assessment of hereditary building rights",
      "Negotiation of new lease agreements"
    ],
    assumptions: "Up to 3 properties, RETT-liable transfer. Optional activation.",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-3-8-litigation-compliance-dd", title: "Litigation & Compliance DD",
    description: "Review of liability risks that may transfer despite the asset deal structure",
    bucket_id: "phase-due-diligence", phase_id: "phase-due-diligence", position: 7,
    in_scope: [
      "Review of pending and threatened litigation",
      "Analysis of product liability risks (successor liability)",
      "Environmental liability and contamination risks upon site transfer",
      "Compliance management system basic review",
      "Anti-corruption and sanctions screening",
      "Review of existing insurance policies and their transferability"
    ],
    out_of_scope: [
      "Forensic investigations / internal investigations",
      "Antitrust compliance audits",
      "Detailed environmental reports and soil remediation",
      "Tax liability analysis (by tax advisors)",
      "Anti-money laundering / AML audit"
    ],
    assumptions: "No active court proceedings, standard compliance level",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-3-9-dd-report", title: "DD Report & Red Flag Report",
    description: "Preparation of legal DD report with asset-deal-specific risks and consent matrix",
    bucket_id: "phase-due-diligence", phase_id: "phase-due-diligence", position: 8,
    in_scope: [
      "Red flag report (executive summary of material risks)",
      "Full legal due diligence report",
      "Consent matrix (all consent requirements with status)",
      "Risk classification (high / medium / low)",
      "Asset perimeter recommendation (assets to include/exclude)",
      "Recommendations for APA protective clauses",
      "§613a risk analysis and recommendations"
    ],
    out_of_scope: [
      "Vendor due diligence report",
      "Integrated DD reports (legal + financial + tax)",
      "Ongoing DD monitoring after report issuance",
      "Investment committee presentations"
    ],
    assumptions: "Standard format, executive summary + detailed report + consent matrix",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },

  // ═══ PHASE 4: APA NEGOTIATION ═══
  {
    ...wpDefaults, id: "wp-4-1-apa-draft", title: "APA Drafting (First Draft)",
    description: "Preparation of the Asset Purchase Agreement first draft on buyer side",
    bucket_id: "phase-apa-negotiation", phase_id: "phase-apa-negotiation", position: 0,
    in_scope: [
      "Drafting of the Asset Purchase Agreement (first draft, buyer side)",
      "Definition of purchased assets and excluded assets",
      "Definition of assumed liabilities and excluded liabilities",
      "Purchase price determination and Purchase Price Allocation (PPA)",
      "Representations & warranties catalogue – asset-deal-specific",
      "Indemnification catalogue for identified DD risks",
      "Liability provisions (caps, baskets, de minimis, time limits)",
      "§613a provisions and employee transfer clauses",
      "Conditions precedent",
      "Schedules: asset list, liability list, consent matrix, employee list"
    ],
    out_of_scope: [
      "Earn-out mechanics and performance-based purchase price components",
      "W&I insurance-compliant APA adjustments",
      "Escrow agreement and escrow account setup",
      "Debt/equity commitment letters",
      "Tax PPA optimization (by tax advisors)"
    ],
    assumptions: "Asset deal, German law, 1 business operation, no earn-out structure",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-4-2-apa-negotiation", title: "APA Negotiation (Markup Rounds)",
    description: "Review of seller markups, negotiation of representations, liability, and asset perimeter",
    bucket_id: "phase-apa-negotiation", phase_id: "phase-apa-negotiation", position: 1,
    in_scope: [
      "Review and commentary on seller markups",
      "Negotiation of asset perimeter and liability delineation",
      "Negotiation of representations and indemnifications",
      "Purchase Price Allocation negotiation",
      "Negotiation of liability limitations",
      "§613a clauses and employee transition provisions",
      "Maintain issues list and escalation management",
      "Closing conditions and pre-closing covenants"
    ],
    out_of_scope: [
      "Negotiation rounds beyond the 5th round",
      "Mediation or arbitration clause negotiation",
      "Parallel negotiation with multiple sellers",
      "Negotiation in a foreign jurisdiction / language"
    ],
    assumptions: "Max. 5 negotiation rounds, bilateral negotiation",
    ...pricingEmpty("cap"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-4-3-schedules", title: "APA Schedules & Asset/Liability Lists",
    description: "Preparation and coordination of comprehensive APA schedules",
    bucket_id: "phase-apa-negotiation", phase_id: "phase-apa-negotiation", position: 2,
    in_scope: [
      "Purchased assets schedule (detailed asset inventory)",
      "Excluded assets schedule",
      "Assumed liabilities schedule",
      "Excluded liabilities schedule",
      "Assigned contracts schedule (contracts to be transferred)",
      "Employee schedule (transferring employees with terms)",
      "Disclosure schedules / warranty annexes"
    ],
    out_of_scope: [
      "Preparation of disclosure schedules for the seller",
      "Inventory valuation and accounting reconciliation",
      "Updated schedules review (updated schedules before closing)"
    ],
    assumptions: "Seller provides initial drafts, buyer reviews and comments",
    ...pricingEmpty("cap"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-4-4-ancillary", title: "Ancillary Documents",
    description: "TSA, non-compete, IP assignments, lease entry, and handover agreements",
    bucket_id: "phase-apa-negotiation", phase_id: "phase-apa-negotiation", position: 3,
    in_scope: [
      "Transitional Services Agreement (TSA) – typically more extensive than in share deals",
      "Non-compete agreement",
      "IP assignment agreements (trademarks, patents, domains)",
      "Lease assumption or new lease agreement (landlord consent)",
      "Employee notification letter under §613a(5) BGB (draft)",
      "Handover protocol for physical assets"
    ],
    out_of_scope: [
      "Shareholders' agreement for new ownership structure",
      "Management participation programs (MIP / ESOP / VSOP)",
      "Long-term supply agreements with the seller",
      "IT migration agreements and data migration planning",
      "Long-term advisory agreements for former shareholders"
    ],
    assumptions: "Up to 7 ancillary documents (more than share deal due to individual transfer)",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-4-5-wi-insurance", title: "W&I Insurance (RWI)",
    description: "Coordination with broker/underwriter and alignment of W&I policy with APA",
    bucket_id: "phase-apa-negotiation", phase_id: "phase-apa-negotiation", position: 4,
    in_scope: [
      "Coordination with W&I broker and underwriter",
      "Alignment of APA warranty catalogue with W&I policy",
      "Review and negotiation of W&I policy",
      "De-briefing with underwriter",
      "Clarify asset-deal-specific coverage requirements"
    ],
    out_of_scope: [
      "Broker selection and beauty contest",
      "Negotiation of excess / top-up policies",
      "Tax opinion letters for tax warranties"
    ],
    assumptions: "Transaction volume exceeding EUR 20m. Out of scope by default.",
    ...pricingEmpty("cap"), currency: "EUR",
  },

  // ═══ PHASE 5: SIGNING & CONDITIONS ═══
  {
    ...wpDefaults, id: "wp-5-1-signing", title: "Signing Preparation & Execution",
    description: "Document review, signing execution, notarization for real estate if applicable",
    bucket_id: "phase-signing-conditions", phase_id: "phase-signing-conditions", position: 0,
    in_scope: [
      "Final document review and signing checklist",
      "Notarization (only for real estate or GmbH share transfer within asset package)",
      "Prepare signature pages and powers of attorney",
      "Signing protocol and document distribution",
      "Set up condition precedent tracking",
      "Finalize §613a notification letters and coordinate dispatch"
    ],
    out_of_scope: [
      "Signing in multiple jurisdictions",
      "Apostille and legalization procedures",
      "Conduct employee information events"
    ],
    assumptions: "1 signing date, notary only if real estate is within asset perimeter",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-5-2-consent-management", title: "Consent Management & Third-Party Approvals",
    description: "Systematic obtaining of all required third-party consents",
    bucket_id: "phase-signing-conditions", phase_id: "phase-signing-conditions", position: 1,
    in_scope: [
      "Update and prioritize consent matrix",
      "Draft consent request letters to contract counterparties",
      "Coordinate consent collection with seller",
      "Track and escalate outstanding consents",
      "Advise on alternative solutions for refused consents",
      "Landlord consents for lease assumption"
    ],
    out_of_scope: [
      "Direct negotiation with third parties on behalf of seller",
      "Renegotiation of commercial terms of existing contracts",
      "Filing of public law permit applications"
    ],
    assumptions: "20–40 consent requests, seller cooperates actively",
    ...pricingEmpty("cap"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-5-3-merger-control", title: "Antitrust Merger Control",
    description: "Merger filing preparation and submission to the competition authority",
    bucket_id: "phase-signing-conditions", phase_id: "phase-signing-conditions", position: 2,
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
    assumptions: "Phase I clearance by national competition authority. Out of scope by default.",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-5-4-pre-closing", title: "Pre-Closing Covenants Monitoring",
    description: "Monitoring of interim obligations and preparation of asset handover",
    bucket_id: "phase-signing-conditions", phase_id: "phase-signing-conditions", position: 3,
    in_scope: [
      "Monitoring of ordinary course of business covenants",
      "Monitoring of closing conditions including consent status",
      "Review of §613a objection period (1 month after notification)",
      "Advisory on material business events during interim period",
      "Preparation of asset handover planning"
    ],
    out_of_scope: [
      "Operational interim management of the business",
      "MAC analysis and withdrawal advisory",
      "IT migration planning and execution"
    ],
    assumptions: "Interim period 4–10 weeks (longer than share deal due to consents)",
    ...pricingEmpty("aufwand"), currency: "EUR",
  },

  // ═══ PHASE 6: CLOSING & POST-CLOSING ═══
  {
    ...wpDefaults, id: "wp-6-1-closing", title: "Closing Mechanics & Asset Transfer",
    description: "Execution of individual transfers, purchase price payment, and handover protocol",
    bucket_id: "phase-closing-post", phase_id: "phase-closing-post", position: 0,
    in_scope: [
      "Preparation of closing agenda and closing checklist",
      "Review of closing conditions satisfaction (CP satisfaction)",
      "Coordination of purchase price payment / funds flow",
      "Execution of individual asset transfers",
      "Land register transfer (for real estate)",
      "Trademark / patent transfer at IP offices",
      "Exchange of closing deliverables",
      "Handover protocol for physical assets",
      "Commercial register filings (if business name is transferred)",
      "Compilation of closing binder / bible"
    ],
    out_of_scope: [
      "Escrow setup and escrow administration",
      "Multi-jurisdictional closing",
      "Physical inventory and stocktaking on closing day",
      "IT system migration and data handover"
    ],
    assumptions: "Simultaneous closing, 1 jurisdiction, physical handover coordinated separately",
    ...pricingEmpty("festpreis"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-6-2-ppa", title: "Post-Closing Purchase Price Adjustment & PPA",
    description: "Completion statement, working capital true-up, and final Purchase Price Allocation",
    bucket_id: "phase-closing-post", phase_id: "phase-closing-post", position: 1,
    in_scope: [
      "Review of completion statement / closing accounts",
      "Working capital true-up calculation and reconciliation",
      "Advisory on disputes regarding inventory valuation",
      "Coordination with auditors in case of disputes",
      "Accompany expert determination proceedings"
    ],
    out_of_scope: [
      "Arbitration proceedings on purchase price adjustments",
      "Earn-out calculation and disputes",
      "Tax PPA optimization and depreciation planning",
      "Accounting advisory on completion statement"
    ],
    assumptions: "Closing accounts mechanism, 60–90 days. Out of scope by default.",
    ...pricingEmpty("cap"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-6-3-post-closing-integration", title: "Post-Closing Legal Integration",
    description: "Corporate integration, contract transitions, and authority registrations",
    bucket_id: "phase-closing-post", phase_id: "phase-closing-post", position: 2,
    in_scope: [
      "Trade registration and re-registration for the buyer",
      "Application for new permits and licenses",
      "Transfer of insurance policies",
      "Process outstanding consents",
      "Update company name and business designation"
    ],
    out_of_scope: [
      "Operational integration planning (PMI)",
      "IT system integration and data migration",
      "HR integration and organizational setup",
      "Restructuring and workforce reduction",
      "Regulatory approvals in other jurisdictions"
    ],
    assumptions: "Basic legal integration. Out of scope by default.",
    ...pricingEmpty("aufwand"), currency: "EUR",
  },
  {
    ...wpDefaults, id: "wp-6-4-warranty", title: "Warranty Management",
    description: "Monitoring of warranty periods and enforcement of claims",
    bucket_id: "phase-closing-post", phase_id: "phase-closing-post", position: 3,
    in_scope: [
      "Monitoring of warranty periods and limitation periods",
      "Advisory on warranty breaches and claims",
      "Assert indemnification claims (in particular successor liability)",
      "Coordination with W&I insurer (if applicable)",
      "Review of subsequently discovered liabilities (excluded liabilities)"
    ],
    out_of_scope: [
      "Judicial enforcement of warranty claims",
      "Arbitration / mediation proceedings",
      "Post-closing disputes and litigation",
      "Product liability claims against buyer as legal successor"
    ],
    assumptions: "Warranty period 18–24 months. Out of scope by default, retainer recommended.",
    ...pricingEmpty("aufwand"), currency: "EUR",
  },
];

export const MA_ASSET_DEAL_TEMPLATE: TemplateData = { buckets, workPackages };

export const MA_ASSET_DEAL_META = {
  name: "M&A Buy-Side Asset Deal (Standard)",
  description: "Standard process model for M&A mandates on the buy-side in asset deal transactions. 6 phases, 28 work packages covering asset perimeter, §613a analysis, consent management, and singular succession mechanics.",
  mandate_type: "ma" as const
};
