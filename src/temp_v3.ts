import { TemplateData } from '@/types/workpackage';

export const FP_SEA_MASTER_TRANSACTION_TEMPLATE: TemplateData = {
  "buckets": [
    {
      "id": "phase-1-pre-launch-internal-readiness",
      "title": "Phase 1 — Pre-Launch & Internal Readiness",
      "position": 0,
      "color": "bg-slate-100 border-slate-300"
    },
    {
      "id": "phase-2-information-preparation-data-room",
      "title": "Phase 2 — Information Preparation & Data Room",
      "position": 1,
      "color": "bg-sky-100 border-sky-300"
    },
    {
      "id": "phase-3-buyer-process-marketing",
      "title": "Phase 3 — Buyer Process & Marketing",
      "position": 2,
      "color": "bg-violet-100 border-violet-300"
    },
    {
      "id": "phase-4-transaction-documentation",
      "title": "Phase 4 — Transaction Documentation",
      "position": 3,
      "color": "bg-emerald-100 border-emerald-300"
    },
    {
      "id": "phase-5-regulatory-competition-foreign-investment",
      "title": "Phase 5 — Regulatory, Competition & Foreign Investment",
      "position": 4,
      "color": "bg-amber-100 border-amber-300"
    },
    {
      "id": "phase-6-employment-workforce-labour",
      "title": "Phase 6 — Employment, Workforce & Labour",
      "position": 5,
      "color": "bg-purple-100 border-purple-300"
    },
    {
      "id": "phase-7-signing-closing-conditions-precedent",
      "title": "Phase 7 — Signing, Closing & Conditions Precedent",
      "position": 6,
      "color": "bg-blue-100 border-blue-300"
    },
    {
      "id": "phase-8-post-closing-transition",
      "title": "Phase 8 — Post-Closing & Transition",
      "position": 7,
      "color": "bg-green-100 border-green-300"
    }
  ],
  "workPackages": [
    {
      "id": "wp-1-1-transaction-structure-perimeter",
      "title": "WP-1.1: Transaction Structure & Perimeter Definition",
      "description": "Confirm share deal structure and define the transaction perimeter. Map all legal entities within the 6 active SPA jurisdictions (Singapore, Malaysia, Philippines, Cambodia, Laos, Myanmar). Identify carve-out requirements, shared-service dependencies, and intercompany positions requiring pre-closing settlement. Confirm Thailand exclusion (operational exit May 2025) and Taiwan exclusion (sold to Uber, completed March 2025).",
      "bucket_id": "phase-1-pre-launch-internal-readiness",
      "phase_id": "phase-1-pre-launch-internal-readiness",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Transaction structure memo (share deal rationale, alternatives considered)",
        "Entity mapping across 6 SPA jurisdictions",
        "Carve-out scoping (shared services, technology, brand, IP)",
        "Intercompany position summary and pre-closing settlement plan",
        "Perimeter matrix with entity-level inclusion/exclusion rationale"
      ],
      "out_of_scope": [
        "Tax structuring (tax advisor mandate)",
        "Financial modelling and valuation (financial advisor mandate)"
      ],
      "questions": [],
      "assumptions": "6-market SPA perimeter confirmed: SG, MY, PH, KH, LA, MM. Thailand excluded (operational exit May 2025). Taiwan excluded (sold to Uber, completed March 2025). Share deal structure — not asset deal.",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-1-2-internal-governance-authorizations",
      "title": "WP-1.2: Internal Governance & Authorizations",
      "description": "Secure all internal corporate authorizations required before the transaction can be launched. Prior Aufsichtsrat (Supervisory Board) authorization was buyer-specific (Grab) and lapsed upon deal termination in February 2025. Fresh Aufsichtsrat authorization is required for any new transaction. Prepare Vorstand (Management Board) resolutions, assess shareholder considerations (Aspex Management has publicly demanded asset disposals as of March 2026), and map the complete corporate authority chain from DH SE holding level through to subsidiary level.",
      "bucket_id": "phase-1-pre-launch-internal-readiness",
      "phase_id": "phase-1-pre-launch-internal-readiness",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Aufsichtsrat authorization package (new transaction mandate)",
        "Vorstand resolution drafts",
        "Corporate authority chain analysis (DH SE to subsidiary level)",
        "Shareholder considerations memo (Aspex demands, minority rights)",
        "Authority matrix for signing and closing"
      ],
      "out_of_scope": [
        "Shareholder activism strategy (board-level decision)",
        "Investor relations communications (IR team responsibility)"
      ],
      "questions": [],
      "assumptions": "Prior Grab-specific Aufsichtsrat authorization lapsed February 2025. Fresh authorization required before any SPA signing. Aspex Management (second-largest shareholder) publicly demanding asset disposals as of March 2026.",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-1-3-seller-legal-housekeeping",
      "title": "WP-1.3: Seller's Legal Housekeeping",
      "description": "Pre-transaction corporate cleanup across all 6 SPA jurisdictions. Resolve outstanding corporate maintenance issues, dormant entity dissolution, intercompany loan cleanup, expired licenses, unregistered charges, and any legacy issues that would create VDD red flags. Includes Thailand entity dissolution oversight (6 Thai legal entities in dissolution following operational exit).",
      "bucket_id": "phase-1-pre-launch-internal-readiness",
      "phase_id": "phase-1-pre-launch-internal-readiness",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Corporate housekeeping action list per jurisdiction",
        "Dormant entity dissolution management (including 6 Thai entities)",
        "Intercompany loan and receivables cleanup",
        "License and permit renewal tracker",
        "Legacy issue remediation plan"
      ],
      "out_of_scope": [
        "Tax restructuring (tax advisor mandate)",
        "Operational restructuring (business decision)"
      ],
      "questions": [],
      "assumptions": "6 Thai legal entities currently in dissolution (Thailand operational exit May 2025). Myanmar entities subject to separate sanctions screening — housekeeping conditional on perimeter decision.",
      "pricing_type": "cap",
      "fee_model": "Cap",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-1-4-advisor-selection-mandate-structuring",
      "title": "WP-1.4: Advisor Selection & Mandate Structuring",
      "description": "Design and execute the external advisor selection process. This is the meta-WP — it governs how all other work packages get externally mandated. Prepare RFP packages for lead transaction counsel, VDD firm, local counsel panel (6 jurisdictions), competition specialist, and employment specialist. Negotiate engagement letters, manage conflict checks, establish information barriers where required.",
      "bucket_id": "phase-1-pre-launch-internal-readiness",
      "phase_id": "phase-1-pre-launch-internal-readiness",
      "position": 3,
      "status": "open",
      "in_scope": [
        "RFP design and distribution for all external mandates",
        "Engagement letter negotiation and execution",
        "Conflict check coordination across all appointed firms",
        "Fee structure alignment (Festpreis/Cap/T&M per WP)",
        "Local counsel selection for 6 SPA jurisdictions"
      ],
      "out_of_scope": [
        "Financial advisor selection (CFO/treasury responsibility)",
        "Tax advisor selection (tax department responsibility)"
      ],
      "questions": [],
      "assumptions": "This board serves as the RFP instrument — each WP defines a priceable scope unit. Lead transaction counsel expected to cover Phases 3-4 and 7-8. Specialist mandates for competition (Phase 5), employment (Phase 6), and VDD (Board 2).",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-2-1-virtual-data-room-setup-management",
      "title": "WP-2.1: Virtual Data Room Setup & Management",
      "description": "Select VDR platform, design index structure aligned with VDD workstreams, establish access protocols (tiered access for different buyer stages), and manage ongoing population. Data room must support multi-jurisdictional document sets across 6 SPA markets and serve both VDD process (Board 2) and buyer due diligence in Phase 3.",
      "bucket_id": "phase-2-information-preparation-data-room",
      "phase_id": "phase-2-information-preparation-data-room",
      "position": 0,
      "status": "open",
      "in_scope": [
        "VDR platform selection and setup",
        "Index structure aligned with VDD workstreams and buyer DD expectations",
        "Tiered access protocol (Phase 1 buyers vs. shortlisted bidders)",
        "Document population plan and tracking",
        "Ongoing data room management through closing"
      ],
      "out_of_scope": [
        "VDR platform licensing costs (procurement)",
        "Document translation (separate engagement if required)"
      ],
      "questions": [],
      "assumptions": "VDR index must accommodate both seller-side VDD population (Board 2) and buyer-side DD access (Phase 3). Multi-language document sets expected (English primary, local languages as filed).",
      "pricing_type": "cap",
      "fee_model": "Cap",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-2-2-vendor-due-diligence-coordination",
      "title": "WP-2.2: Vendor Due Diligence Coordination",
      "description": "Interface workpackage between the Master Transaction Board and VDD Board (Board 2). Define VDD scope and materiality thresholds, select VDD firm, manage timeline alignment with buyer process, conduct quality gate review of VDD outputs before data room release. The actual VDD execution is governed by Board 2 — this WP manages the coordination and quality assurance layer.",
      "bucket_id": "phase-2-information-preparation-data-room",
      "phase_id": "phase-2-information-preparation-data-room",
      "position": 1,
      "status": "open",
      "in_scope": [
        "VDD scope definition document",
        "VDD firm selection (separate from lead transaction counsel)",
        "Timeline alignment with buyer process milestones",
        "Quality gate reviews of VDD report drafts",
        "VDD report finalization and data room integration"
      ],
      "out_of_scope": [
        "VDD execution (governed by VDD Board — Board 2)",
        "VDD firm fees (Board 2 scope)"
      ],
      "questions": [],
      "assumptions": "VDD firm selected on cost-efficiency basis — distinct from lead transaction counsel. VDD must be substantially complete before buyer process launch in Phase 3. VDD Board (Board 2) is the companion board governing VDD execution.",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-2-3-information-memorandum-legal-sections",
      "title": "WP-2.3: Information Memorandum — Legal Sections",
      "description": "Draft legal contributions to the Information Memorandum / Confidential Information Memorandum (CIM). Covers transaction structure overview, regulatory landscape summary, employment and workforce overview, key legal risk factors, and known material issues. Coordinate with financial advisor on IM structure and timeline.",
      "bucket_id": "phase-2-information-preparation-data-room",
      "phase_id": "phase-2-information-preparation-data-room",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Legal sections of IM/CIM",
        "Transaction structure summary for buyers",
        "Regulatory landscape overview (6 jurisdictions)",
        "Key legal risk factors and mitigants",
        "Legal fact book (standalone reference document)"
      ],
      "out_of_scope": [
        "Financial sections of IM (financial advisor)",
        "Business/operational sections (management team)",
        "IM design and production (financial advisor)"
      ],
      "questions": [],
      "assumptions": "Financial advisor leads IM production. Legal team contributes defined sections. Legal fact book serves as standalone supplement for legally sophisticated buyers.",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-2-4-seller-disclosure-preparation",
      "title": "WP-2.4: Seller's Disclosure Preparation",
      "description": "Develop the seller's disclosure strategy and framework ahead of SPA drafting. Build the known issues register from VDD findings (Board 2), pre-empt buyer DD questions, prepare disclosure letter framework, and define the risk allocation strategy that will inform warranty and indemnity negotiation in Phase 4.",
      "bucket_id": "phase-2-information-preparation-data-room",
      "phase_id": "phase-2-information-preparation-data-room",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Known issues register (populated from VDD red flags)",
        "Disclosure letter framework and template",
        "Pre-emptive disclosure strategy memo",
        "Risk allocation strategy (informs SPA warranty/indemnity negotiation)",
        "Disclosure schedule structure"
      ],
      "out_of_scope": [
        "Final disclosure letter population (Phase 4 — WP-4.2, requires buyer-specific SPA context)",
        "W&I insurance underwriting (Phase 4 — WP-4.4)"
      ],
      "questions": [],
      "assumptions": "Disclosure framework developed in parallel with VDD. Known issues register updated iteratively as VDD progresses. Risk allocation strategy informs SPA drafting in Phase 4.",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-3-1-buyer-universe-outreach-strategy",
      "title": "WP-3.1: Buyer Universe & Outreach Strategy",
      "description": "Map the buyer universe across four archetypes: (A) SEA food delivery/platform competitors, (B) adjacent technology platforms with no direct food delivery overlap, (C) financial/PE buyers with no operational overlap, (D) global food delivery/tech companies with partial overlap. For each potential buyer, assess regulatory pre-screening (competition risk, sanctions, foreign investment), deliverability, and strategic fit. Inform approach strategy and process design.",
      "bucket_id": "phase-3-buyer-process-marketing",
      "phase_id": "phase-3-buyer-process-marketing",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Buyer archetype matrix with named candidates",
        "Regulatory pre-screening per candidate (competition, sanctions, FDI)",
        "Deliverability assessment per candidate",
        "Approach strategy recommendation",
        "Process design (auction vs. bilateral vs. hybrid)"
      ],
      "out_of_scope": [
        "Buyer financial analysis and valuation benchmarking (financial advisor)",
        "Board-level buyer preference decisions"
      ],
      "questions": [],
      "assumptions": "Buyer identity unknown. Previous Grab transaction terminated February 2025. Buyer universe must be assessed without assumptions about any preferred buyer. Regulatory pre-screening feeds into Phase 5 competition workstream.",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-3-2-nda-process-documentation",
      "title": "WP-3.2: NDA Negotiation & Process Documentation",
      "description": "Draft and negotiate confidentiality agreements with all prospective buyers. Prepare all buyer process documentation: process letter with bid instructions, management presentation legal framework, clean team/information barrier protocols where required for competitor buyers. Establish the legal rails for the buyer engagement process.",
      "bucket_id": "phase-3-buyer-process-marketing",
      "phase_id": "phase-3-buyer-process-marketing",
      "position": 1,
      "status": "open",
      "in_scope": [
        "NDA template (seller-friendly, multi-jurisdictional)",
        "NDA negotiation with each prospective buyer",
        "Process letter and bid instructions",
        "Management presentation legal framework",
        "Clean team / information barrier protocols for competitor buyers"
      ],
      "out_of_scope": [
        "Process letter commercial terms (financial advisor)",
        "Management presentation content preparation (management team)"
      ],
      "questions": [],
      "assumptions": "Competitor buyers (archetype A) will require clean team arrangements. Process letter coordinated with financial advisor. NDA must cover all 6 SPA jurisdictions and DH SE parent level.",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-3-3-indicative-offer-evaluation-shortlisting",
      "title": "WP-3.3: Indicative Offer Evaluation & Shortlisting",
      "description": "Legal review and analysis of non-binding/indicative offers received. Assess conditionality (regulatory conditions, financing conditions, DD conditions), deliverability risk, SPA mark-up implications, and timeline feasibility. Produce legal comparison matrix and contribute to shortlisting recommendation alongside financial advisor.",
      "bucket_id": "phase-3-buyer-process-marketing",
      "phase_id": "phase-3-buyer-process-marketing",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Legal review of all indicative offers",
        "Conditionality analysis and comparison matrix",
        "Deliverability risk assessment per bidder",
        "Timeline feasibility assessment (regulatory, approvals)",
        "Shortlisting recommendation (legal perspective)"
      ],
      "out_of_scope": [
        "Valuation analysis of offers (financial advisor)",
        "Board-level shortlisting decision"
      ],
      "questions": [],
      "assumptions": "Multiple indicative offers expected. Legal evaluation criteria weighted toward deliverability and conditionality, not price. Regulatory risk assessment per bidder informs Phase 5 activation.",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-3-4-buyer-due-diligence-management",
      "title": "WP-3.4: Buyer Due Diligence Management",
      "description": "Manage the buyer-side due diligence process. Control data room access (tiered per process stage), manage Q&A process, coordinate expert sessions and management presentations, handle supplementary information requests, and maintain DD defense posture throughout. This is an ongoing management workpackage that runs until binding offers are submitted.",
      "bucket_id": "phase-3-buyer-process-marketing",
      "phase_id": "phase-3-buyer-process-marketing",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Buyer DD access management (tiered permissions)",
        "Q&A process management and response coordination",
        "Expert session and management presentation coordination",
        "Supplementary information request handling",
        "DD completion tracking and process reporting"
      ],
      "out_of_scope": [
        "Substantive responses to buyer DD questions (assigned to relevant WP owners)",
        "Financial DD coordination (financial advisor)"
      ],
      "questions": [],
      "assumptions": "Multiple buyers conducting DD in parallel. Clean team protocols apply to competitor buyers per WP-3.2. Q&A responses coordinated across legal, finance, tax, and business teams.",
      "pricing_type": "cap",
      "fee_model": "Cap",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-4-1-spa-drafting-sellers-first-draft",
      "title": "WP-4.1: SPA Drafting — Seller's First Draft",
      "description": "Draft the complete Share Purchase Agreement as a seller's first draft. Multi-jurisdictional share deal covering transfer of shares in foodpanda entities across 6 SPA jurisdictions. Includes purchase price mechanics, representations and warranties (seller-friendly baseline), indemnities, conditions precedent framework, pre-closing covenants, and closing mechanics. SPA must accommodate the two-layer structure: signing with regulatory CPs, and mechanics for jurisdictions with no merger control (Cambodia, Laos, Myanmar).",
      "bucket_id": "phase-4-transaction-documentation",
      "phase_id": "phase-4-transaction-documentation",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Complete SPA (seller's first draft)",
        "Purchase price mechanics (locked box or completion accounts)",
        "Representations and warranties suite (seller-friendly)",
        "Indemnity regime and liability caps",
        "Conditions precedent framework (regulatory, corporate approvals)",
        "Pre-closing covenants and material adverse change provisions",
        "Closing mechanics (multi-jurisdictional simultaneous or sequential)"
      ],
      "out_of_scope": [
        "Tax provisions drafting (tax advisor input required)",
        "Purchase price determination (financial advisor / commercial decision)"
      ],
      "questions": [],
      "assumptions": "Seller's first draft gives maximum negotiation leverage. SPA must work across 6 jurisdictions with different legal systems. Locked box preferred by seller (to be confirmed). Governing law and dispute resolution TBD (likely English law / Singapore arbitration).",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-4-2-disclosure-letter-schedules",
      "title": "WP-4.2: Disclosure Letter & Schedules",
      "description": "Populate the disclosure letter against SPA warranties using the disclosure framework developed in WP-2.4 and VDD findings from Board 2. Draft all SPA schedules. Cross-reference data room documents. This is a high-volume, detail-intensive workpackage that requires coordination across all 6 jurisdictions and input from local counsel.",
      "bucket_id": "phase-4-transaction-documentation",
      "phase_id": "phase-4-transaction-documentation",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Disclosure letter (complete, against all SPA warranties)",
        "All SPA schedules (entity list, property schedule, IP schedule, etc.)",
        "Data room cross-references",
        "Jurisdiction-specific disclosures (6 markets)",
        "Disclosure verification process"
      ],
      "out_of_scope": [
        "Tax disclosures (tax advisor responsibility)",
        "Financial statements disclosures (CFO / auditor responsibility)"
      ],
      "questions": [],
      "assumptions": "Disclosure letter builds on WP-2.4 framework and VDD findings (Board 2). Local counsel input required for jurisdiction-specific disclosures. Disclosure must be W&I insurance underwriter-approved (coordination with WP-4.4).",
      "pricing_type": "cap",
      "fee_model": "Cap",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-4-3-ancillary-agreements",
      "title": "WP-4.3: Ancillary Agreements",
      "description": "Draft all ancillary agreements required for the transaction. Transitional Services Agreement (TSA) is the most complex — DH SE will provide technology, brand, payment infrastructure, and operational support services for a transition period post-closing. Also includes IP/brand license-back, non-compete and non-solicitation undertakings, intercompany settlement agreements, and any other transaction-related agreements.",
      "bucket_id": "phase-4-transaction-documentation",
      "phase_id": "phase-4-transaction-documentation",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Transitional Services Agreement (TSA) — technology, brand, operations",
        "IP and brand license-back agreement",
        "Non-compete and non-solicitation undertakings",
        "Intercompany settlement and release agreements",
        "Other ancillary agreements as identified during negotiation"
      ],
      "out_of_scope": [
        "TSA commercial terms (pricing, duration — commercial decision)",
        "Technology migration plan (CTO responsibility)"
      ],
      "questions": [],
      "assumptions": "TSA expected to be substantial given DH SE shared technology platform. Brand transition (foodpanda brand) subject to commercial negotiation. Non-compete scope limited to SEA food delivery for defined period.",
      "pricing_type": "cap",
      "fee_model": "Cap",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-4-4-wi-insurance-coordination",
      "title": "WP-4.4: W&I Insurance Coordination",
      "description": "Coordinate Warranty & Indemnity (W&I) insurance process. Engage W&I broker, manage underwriting process, align policy coverage with SPA warranties, negotiate policy terms, and ensure disclosure letter meets underwriter requirements. W&I insurance is a key commercial lever — it allows seller to limit liability under the SPA while providing buyer with recourse against the insurer.",
      "bucket_id": "phase-4-transaction-documentation",
      "phase_id": "phase-4-transaction-documentation",
      "position": 3,
      "status": "open",
      "in_scope": [
        "W&I broker engagement and market sounding",
        "Underwriting process management",
        "Policy coverage alignment with SPA warranties",
        "Policy negotiation and placement",
        "Coverage matrix (insured vs. uninsured warranties)"
      ],
      "out_of_scope": [
        "W&I premium costs (commercial decision)",
        "Buyer-side W&I policy (buyer's responsibility)"
      ],
      "questions": [],
      "assumptions": "Seller-side W&I policy expected. Multi-jurisdictional coverage required. Underwriters will require access to VDD report and disclosure letter. W&I insurance market availability assumed normal for SEA food delivery transactions.",
      "pricing_type": "cap",
      "fee_model": "Cap",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-4-5-spa-negotiation-execution-support",
      "title": "WP-4.5: SPA Negotiation & Execution Support",
      "description": "Support SPA negotiation from seller's first draft through to agreed final form. Manage mark-up rounds, maintain issues lists, provide real-time negotiation support, and drive toward binding offer / SPA execution. This WP covers the iterative negotiation process which is inherently variable in duration and intensity depending on buyer sophistication and deal complexity.",
      "bucket_id": "phase-4-transaction-documentation",
      "phase_id": "phase-4-transaction-documentation",
      "position": 4,
      "status": "open",
      "in_scope": [
        "SPA mark-up analysis and response (multiple rounds)",
        "Issues list management and tracking",
        "Real-time negotiation support (calls, sessions, drafting)",
        "Binding offer review and analysis",
        "Final SPA agreed form and execution version"
      ],
      "out_of_scope": [
        "Commercial negotiation strategy (board / management decision)",
        "Price negotiation (financial advisor / commercial)"
      ],
      "questions": [],
      "assumptions": "Multiple mark-up rounds expected. Negotiation intensity depends on buyer type — PE buyers typically more SPA-intensive than strategic buyers. Parallel negotiations with multiple shortlisted bidders possible before exclusivity.",
      "pricing_type": "cap",
      "fee_model": "Cap",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-5-1-merger-control-mapping-scenario-planning",
      "title": "WP-5.1: Merger Control Mapping & Scenario Planning",
      "description": "Buyer-agnostic foundation work. Map all 6 SPA jurisdictions for merger control regime existence, filing thresholds, and notification triggers. Confirm: Singapore (CCCS), Malaysia (MyCC), Philippines (PCC) have functioning regimes. Cambodia, Laos, Myanmar have no functioning merger control. Model competition risk across buyer archetypes (from WP-3.1) and identify critical path jurisdiction per archetype. Produce filing threshold decision matrix deployable within 48 hours of buyer confirmation.",
      "bucket_id": "phase-5-regulatory-competition-foreign-investment",
      "phase_id": "phase-5-regulatory-competition-foreign-investment",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Merger control regime mapping (6 jurisdictions)",
        "Filing threshold analysis and trigger matrix (SG, MY, PH)",
        "Buyer-archetype competition risk decision tree",
        "Critical path jurisdiction analysis per archetype",
        "foodpanda market position data package (seller-side, all 6 markets)"
      ],
      "out_of_scope": [
        "Buyer-specific competition analysis (buyer not yet identified)",
        "Antitrust filings outside SEA perimeter"
      ],
      "questions": [],
      "assumptions": "Buyer-agnostic — can proceed immediately. 3 active merger control regimes (CCCS, MyCC, PCC). No functioning merger control in KH, LA, MM. foodpanda currently #3 in SEA GMV. No combined market share assumptions without confirmed buyer.",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-5-2-competition-filings-clearance",
      "title": "WP-5.2: Competition Filings & Clearance Management",
      "description": "Upon buyer confirmation, apply the decision tree and trigger matrix from WP-5.1 to the confirmed buyer. Produce rapid competition risk assessment, determine filing obligations per jurisdiction, prepare and submit filings (CCCS Singapore, MyCC Malaysia, PCC Philippines as applicable), and manage regulatory process through clearance. Scope scales dramatically with buyer type — minimal for PE buyer, potentially 6-8 months for food delivery competitor.",
      "bucket_id": "phase-5-regulatory-competition-foreign-investment",
      "phase_id": "phase-5-regulatory-competition-foreign-investment",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Buyer-specific competition risk assessment memo",
        "Filing obligation confirmation per jurisdiction",
        "CCCS notification and filing (Form M1/M2 if required)",
        "MyCC voluntary notification or defensive memo",
        "PCC compulsory notification if thresholds met",
        "Regulatory correspondence and process management through clearance"
      ],
      "out_of_scope": [
        "Buyer's own competition analysis (buyer's counsel responsibility)",
        "Filing fees (pass-through costs)"
      ],
      "questions": [],
      "assumptions": "TRIGGER CONDITION: Activates upon buyer confirmation. Scope determined by buyer identity. For PE buyer: likely no substantive filings. For food delivery competitor: CCCS Singapore critical path (potential 6-8 months). Taiwan/Uber precedent (completed March 2025) available as regulatory reference.",
      "pricing_type": "cap",
      "fee_model": "Cap",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-5-3-remedies-strategy-negotiation",
      "title": "WP-5.3: Remedies Strategy & Negotiation",
      "description": "If any competition authority raises substantive concerns following filing, design and negotiate remedies package. Includes behavioural remedies (pricing commitments, interoperability, access), structural remedies (divestiture of specific assets or operations), and monitoring trustee framework. Remedies likelihood entirely dependent on buyer identity — near-zero for PE buyer, material for food delivery competitor in Singapore.",
      "bucket_id": "phase-5-regulatory-competition-foreign-investment",
      "phase_id": "phase-5-regulatory-competition-foreign-investment",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Remedies options paper",
        "Behavioural commitments proposal",
        "Structural remedy analysis and design",
        "Remedies negotiation with competition authorities",
        "Monitoring trustee framework (if structural remedies)"
      ],
      "out_of_scope": [
        "Implementation of remedies post-clearance (post-closing matter)",
        "Economic modelling of remedy effectiveness (economic expert engagement)"
      ],
      "questions": [],
      "assumptions": "TRIGGER CONDITION: Activates only if competition authority raises concerns following WP-5.2 filing. Conditional activation — may not be required at all depending on buyer identity.",
      "pricing_type": "cap",
      "fee_model": "Cap",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-5-4-foreign-investment-regulatory-approvals",
      "title": "WP-5.4: Foreign Investment & Regulatory Approvals",
      "description": "Manage foreign investment change-of-control approvals in jurisdictions without merger control regimes: Cambodia (CIB/CDC), Laos (Investment Promotion Law), Myanmar (DICA). Prepare and submit notifications, coordinate with local counsel, and obtain approvals. Myanmar approval conditional on SPA perimeter decision (sanctions screening in WP-5.5).",
      "bucket_id": "phase-5-regulatory-competition-foreign-investment",
      "phase_id": "phase-5-regulatory-competition-foreign-investment",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Foreign investment regulatory assessment (KH, LA, MM)",
        "Approval requirements matrix and timeline",
        "Notification document preparation and submission",
        "Local counsel coordination (3 jurisdictions)",
        "Approval confirmations and CP satisfaction"
      ],
      "out_of_scope": [
        "Government relations / political facilitation",
        "Merger control filings (not applicable in KH, LA, MM)"
      ],
      "questions": [],
      "assumptions": "No functioning merger control regimes in Cambodia, Laos, Myanmar. Foreign investment approval required for change-of-control. Myanmar filings conditional on perimeter decision from WP-5.5 sanctions screening. Local counsel engaged for in-country filings.",
      "pricing_type": "cap",
      "fee_model": "Cap",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-5-5-sanctions-export-control-screening",
      "title": "WP-5.5: Sanctions & Export Control Screening",
      "description": "Comprehensive sanctions screening with focus on Myanmar operations. Assess EU, US (OFAC), and UK sanctions exposure for foodpanda Myanmar operations, the buyer (once identified), and the transaction itself. Determine whether Myanmar can remain in the SPA perimeter or must be excluded/carved out. Also screen all potential buyers for sanctions risk as part of WP-3.1 buyer assessment.",
      "bucket_id": "phase-5-regulatory-competition-foreign-investment",
      "phase_id": "phase-5-regulatory-competition-foreign-investment",
      "position": 4,
      "status": "open",
      "in_scope": [
        "Myanmar sanctions assessment (EU/US/UK regimes)",
        "SPA perimeter recommendation (Myanmar inclusion/exclusion)",
        "Buyer sanctions screening (all shortlisted candidates)",
        "Export control analysis (technology transfer implications)",
        "Sanctions risk mitigation recommendations"
      ],
      "out_of_scope": [
        "Political risk assessment (separate advisory)",
        "Myanmar government engagement"
      ],
      "questions": [],
      "assumptions": "Myanmar sanctions landscape complex and evolving. SPA perimeter decision on Myanmar depends on sanctions screening outcome. Buyer sanctions screening feeds into WP-3.1 buyer assessment. Technology transfer (DH platform) may trigger export control considerations.",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-6-1-employment-law-mapping-transfer-mechanics",
      "title": "WP-6.1: Employment Law Mapping & Transfer Mechanics",
      "description": "Map employment law across all 6 SPA jurisdictions. Analyse share deal transfer implications — in a share deal, employees transfer automatically with the entity, but change-of-control may trigger notification requirements, consent obligations, or enhanced termination protections depending on jurisdiction. Identify deal-specific employment risks and build the employment law matrix that informs SPA warranties and disclosure.",
      "bucket_id": "phase-6-employment-workforce-labour",
      "phase_id": "phase-6-employment-workforce-labour",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Employment law overview matrix (6 jurisdictions)",
        "Share deal transfer mechanics per jurisdiction",
        "Change-of-control notification and consent requirements",
        "Termination protection analysis (enhanced protections on CoC)",
        "Employment-related SPA warranty and indemnity recommendations"
      ],
      "out_of_scope": [
        "Individual employment contract review (VDD Board scope)",
        "HR integration planning (buyer's responsibility post-closing)"
      ],
      "questions": [],
      "assumptions": "Share deal — employees transfer with entities. No TUPE-equivalent transfer complications. Change-of-control triggers vary by jurisdiction. Employment law matrix feeds into SPA drafting (Phase 4) and VDD (Board 2).",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-6-2-rider-contractor-classification",
      "title": "WP-6.2: Rider & Contractor Classification Risk Assessment",
      "description": "Assess rider/delivery partner classification risk across all 6 SPA jurisdictions. foodpanda operates with independent contractor delivery riders — classification risk (misclassification as employees) is the single largest employment-related contingent liability in food delivery transactions. Analyse regulatory trends, pending legislation, active proceedings, and quantify worst-case liability exposure per jurisdiction.",
      "bucket_id": "phase-6-employment-workforce-labour",
      "phase_id": "phase-6-employment-workforce-labour",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Rider classification analysis per jurisdiction (6 markets)",
        "Regulatory trend assessment (gig economy legislation pipeline)",
        "Active proceedings and litigation risk",
        "Worst-case liability quantification per jurisdiction",
        "SPA risk allocation recommendation (indemnity vs. warranty vs. exclusion)"
      ],
      "out_of_scope": [
        "Rider operational model redesign (business decision)",
        "Rider contract renegotiation (operational scope)"
      ],
      "questions": [],
      "assumptions": "Rider classification is the highest-value employment risk in the transaction. Regulatory landscape evolving rapidly across SEA. Liability quantification requires rider headcount and compensation data from business team.",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-6-3-consultation-notification-requirements",
      "title": "WP-6.3: Employee Consultation & Notification Requirements",
      "description": "Map mandatory employee consultation and notification obligations triggered by the transaction across all 6 SPA jurisdictions. Identify timing constraints (pre-signing vs. pre-closing), works council or union requirements, and any government notification obligations. Build consultation timeline that feeds into transaction timetable in Phase 7.",
      "bucket_id": "phase-6-employment-workforce-labour",
      "phase_id": "phase-6-employment-workforce-labour",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Consultation requirements matrix (6 jurisdictions)",
        "Timing analysis (pre-signing vs. pre-closing obligations)",
        "Works council / union engagement requirements",
        "Government notification obligations",
        "Consultation timeline aligned with transaction timetable"
      ],
      "out_of_scope": [
        "Employee communications strategy (HR / comms team)",
        "Union negotiation (operational management)"
      ],
      "questions": [],
      "assumptions": "Share deal may reduce consultation obligations compared to asset deal in some jurisdictions. Timing constraints may affect transaction timetable. Consultation requirements vary significantly across the 6 markets.",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-6-4-key-employee-retention-incentives",
      "title": "WP-6.4: Key Employee Retention & Management Incentives",
      "description": "Analyse existing management incentive plans, equity/LTIP arrangements, and change-of-control provisions across the foodpanda SEA management team. Design retention framework for key employees through closing and transition period. Assess golden parachute and accelerated vesting exposure. This is a deal-critical workpackage — management continuity through closing is essential for transaction value.",
      "bucket_id": "phase-6-employment-workforce-labour",
      "phase_id": "phase-6-employment-workforce-labour",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Management incentive plan analysis (equity, LTIP, bonus)",
        "Change-of-control provision review",
        "Retention arrangement design and documentation",
        "Golden parachute and accelerated vesting liability assessment",
        "Key employee list and retention priority matrix"
      ],
      "out_of_scope": [
        "Retention package commercial terms (board / HR decision)",
        "New buyer-side incentive plans (buyer's responsibility)"
      ],
      "questions": [],
      "assumptions": "Key employee retention is transaction-critical. Existing DH SE equity plans may have change-of-control triggers requiring pre-closing action. Retention arrangements must be legally enforceable across relevant jurisdictions.",
      "pricing_type": "cap",
      "fee_model": "Cap",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-7-1-signing-mechanics-execution",
      "title": "WP-7.1: Signing Mechanics & Execution",
      "description": "Design and execute signing mechanics for the multi-jurisdictional share deal. Signing protocol covering execution formalities across 6 jurisdictions (plus DH SE at parent level in Germany), escrow arrangements, simultaneous vs. sequential signing analysis, and all corporate resolutions required at signing. Coordinate with Phase 1 governance (WP-1.2) for Aufsichtsrat and Vorstand execution requirements.",
      "bucket_id": "phase-7-signing-closing-conditions-precedent",
      "phase_id": "phase-7-signing-closing-conditions-precedent",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Signing protocol (multi-jurisdictional execution formalities)",
        "Corporate resolutions for signing (all entities)",
        "Escrow arrangements (if split signing/closing)",
        "Signing checklist and execution mechanics",
        "Simultaneous vs. sequential signing analysis"
      ],
      "out_of_scope": [
        "Aufsichtsrat authorization (Phase 1 — WP-1.2, must be complete before signing)",
        "Press release and public announcement (comms / IR team)"
      ],
      "questions": [],
      "assumptions": "Split signing and closing expected (regulatory CPs create gap). Aufsichtsrat authorization must be in place before signing. Multi-jurisdictional execution requires coordination across time zones and local formalities.",
      "pricing_type": "festpreis",
      "fee_model": "Festpreis",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-7-2-conditions-precedent-tracking",
      "title": "WP-7.2: Conditions Precedent Tracking & Management",
      "description": "Manage all conditions precedent between signing and closing. Maintain live CP tracker, coordinate regulatory clearance status (Phase 5), monitor long-stop date, manage waiver requests, and produce regular status reports for deal governance. Signing-to-closing gap depends entirely on buyer type: days/weeks for PE buyer, 6-8+ months for food delivery competitor requiring CCCS clearance.",
      "bucket_id": "phase-7-signing-closing-conditions-precedent",
      "phase_id": "phase-7-signing-closing-conditions-precedent",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Live CP tracker (regulatory, corporate, third-party consents)",
        "CP satisfaction monitoring and reporting",
        "Regulatory clearance coordination with Phase 5 workstreams",
        "Long-stop date management and extension mechanics",
        "Waiver analysis and recommendations"
      ],
      "out_of_scope": [
        "Substantive regulatory clearance work (Phase 5 workstreams)",
        "Commercial CP satisfaction (business team)"
      ],
      "questions": [],
      "assumptions": "Signing-to-closing gap buyer-dependent. CP tracker must be updated weekly minimum. Regulatory CPs (competition clearance, foreign investment approvals) are typically the longest-lead items.",
      "pricing_type": "aufwand",
      "fee_model": "Aufwand",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-7-3-closing-deliverables-funds-flow",
      "title": "WP-7.3: Closing Deliverables & Funds Flow",
      "description": "Prepare all closing deliverables: share transfer documents per jurisdiction, corporate resolutions, officer certificates, compliance certificates, third-party consents, and funds flow memorandum. Coordinate multi-jurisdictional closing mechanics (simultaneous or sequential closings across 6 markets). Compile closing bible post-completion.",
      "bucket_id": "phase-7-signing-closing-conditions-precedent",
      "phase_id": "phase-7-signing-closing-conditions-precedent",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Share transfer documents (6 jurisdictions)",
        "Closing corporate resolutions (all entities)",
        "Officer and compliance certificates",
        "Funds flow memorandum",
        "Closing checklist and mechanics coordination",
        "Closing bible compilation"
      ],
      "out_of_scope": [
        "Funds flow execution (treasury / banking)",
        "Tax clearance certificates (tax advisor)"
      ],
      "questions": [],
      "assumptions": "Multi-jurisdictional closing requires coordination of local formalities. Share transfer mechanics vary by jurisdiction (notarization, stamp duty, registration). Funds flow coordinated with financial advisor and banks.",
      "pricing_type": "cap",
      "fee_model": "Cap",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-8-1-tsa-execution-de-integration",
      "title": "WP-8.1: TSA Execution & De-Integration Support",
      "description": "Support TSA implementation post-closing. Monitor service level compliance, manage disputes, coordinate de-integration milestones, and oversee brand transition. TSA is expected to be substantial given DH SE's shared technology platform, payment infrastructure, and brand assets. Legal support required until full operational separation is achieved.",
      "bucket_id": "phase-8-post-closing-transition",
      "phase_id": "phase-8-post-closing-transition",
      "position": 0,
      "status": "open",
      "in_scope": [
        "TSA implementation oversight and SLA monitoring",
        "TSA dispute management",
        "De-integration legal milestone tracking",
        "Brand transition management (foodpanda brand)",
        "Technology separation legal support"
      ],
      "out_of_scope": [
        "Technology migration execution (CTO / engineering teams)",
        "Operational de-integration project management (business teams)"
      ],
      "questions": [],
      "assumptions": "TSA duration depends on commercial negotiation and technology complexity. Brand transition timeline subject to separate agreement. De-integration complexity highest in technology and payment infrastructure.",
      "pricing_type": "aufwand",
      "fee_model": "Aufwand",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    },
    {
      "id": "wp-8-2-post-closing-obligations-warranty-management",
      "title": "WP-8.2: Post-Closing Obligations & Warranty Management",
      "description": "Manage all post-closing legal obligations: purchase price adjustments (if completion accounts), earn-out monitoring (if applicable), warranty claim management (defend against buyer claims, coordinate with W&I insurer), indemnity administration, and any post-closing covenants. This workpackage runs until all post-closing obligations are extinguished or time-barred.",
      "bucket_id": "phase-8-post-closing-transition",
      "phase_id": "phase-8-post-closing-transition",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Post-closing purchase price adjustment (if completion accounts)",
        "Earn-out monitoring and dispute resolution (if applicable)",
        "Warranty claim defense and management",
        "W&I insurer coordination on claims",
        "Post-closing covenant compliance monitoring",
        "Post-closing obligations tracker"
      ],
      "out_of_scope": [
        "Litigation arising from warranty claims (separate engagement if escalated)",
        "Tax post-closing adjustments (tax advisor)"
      ],
      "questions": [],
      "assumptions": "Post-closing obligations period defined in SPA (typically 12-24 months for general warranties, longer for specific indemnities). W&I insurance provides primary recourse layer. Earn-out applicability depends on deal structure.",
      "pricing_type": "aufwand",
      "fee_model": "Aufwand",
      "currency": "EUR",
      "pricing_details": { "currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null }
    }
  ]
};

export const FP_SEA_MASTER_TRANSACTION_META = {
  name: "Foodpanda SEA — Master Transaction Board (Sell-Side Share Deal)",
  description: "Master project structure plan for the Delivery Hero SE sell-side divestiture of foodpanda Southeast Asia operations. Covers the complete transaction lifecycle from internal readiness through post-closing. 6 SPA jurisdictions (SG, MY, PH, KH, LA, MM). Buyer-agnostic architecture — buyer-contingent workstreams activate upon buyer confirmation. Serves dual purpose: (1) RFP instrument for external legal services, (2) project management tool for in-house transaction lead. Companion board: VDD Board (Board 2).",
  mandate_type: "ma" as const
};
