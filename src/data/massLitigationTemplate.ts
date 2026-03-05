/**
 * Mass Litigation & Collective Redress - Standard Template
 *
 * End-to-end process model for mass litigation covering:
 * - Litigation governance and legal project management
 * - Claims aggregation, categorization, and test case selection
 * - E-discovery (EDRM model): data mapping, TAR, privilege review, production
 * - Multi-jurisdictional coordination and parallel proceedings management
 * - Trial preparation, execution, and post-trial strategy
 * - Settlement at scale: negotiation, claims administration, court approval
 * - Post-resolution: appeals, compliance monitoring, knowledge management
 *
 * Applicable frameworks: EU Representative Actions Directive (2020/1828),
 * national class action / GLO mechanisms, EDRM model, PMP methodology
 *
 * Reference: Delivery Hero/Glovo rider litigation
 * - Spain: EUR 450m+ social security claims, EUR 200m+ fines, criminal prosecution of CEO
 * - Italy: EUR 253m provisions, judicial supervision, regularisation orders
 * - EU: EUR 329m cartel fine (no-poach), follow-on damages risk
 *
 * Compatible with: matter_templates.phases JSONB, WorkPackageService, TemplateWorkflowBoard
 */

import { TemplateData } from '@/types/workpackage';

export const MASS_LITIGATION_TEMPLATE: TemplateData = {
  "buckets": [
    {
      "id": "phase-intake-governance",
      "title": "Intake, Assessment & Governance",
      "position": 0,
      "color": "bg-slate-100 border-slate-300"
    },
    {
      "id": "phase-claims-aggregation",
      "title": "Claims Aggregation & Case Building",
      "position": 1,
      "color": "bg-emerald-100 border-emerald-300"
    },
    {
      "id": "phase-ediscovery",
      "title": "E-Discovery & Document Management",
      "position": 2,
      "color": "bg-amber-100 border-amber-300"
    },
    {
      "id": "phase-pleadings",
      "title": "Pleadings & Pre-Trial",
      "position": 3,
      "color": "bg-purple-100 border-purple-300"
    },
    {
      "id": "phase-multi-jurisdictional",
      "title": "Multi-Jurisdictional Coordination",
      "position": 4,
      "color": "bg-blue-100 border-blue-300"
    },
    {
      "id": "phase-trial",
      "title": "Trial & Hearing",
      "position": 5,
      "color": "bg-orange-100 border-orange-300"
    },
    {
      "id": "phase-settlement",
      "title": "Settlement & Resolution",
      "position": 6,
      "color": "bg-teal-100 border-teal-300"
    },
    {
      "id": "phase-post-resolution",
      "title": "Post-Resolution & Knowledge Management",
      "position": 7,
      "color": "bg-gray-100 border-gray-300"
    }
  ],
  "workPackages": [
    {
      "id": "wp-1-1-engagement",
      "title": "Engagement & Conflict Screening",
      "description": "Mandate acceptance with mass litigation-specific conflict screening across all parties and jurisdictions",
      "bucket_id": "phase-intake-governance",
      "phase_id": "phase-intake-governance",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Engagement letter / mandate agreement (mass litigation scope and fee structure)",
        "Extended conflict-of-interest check across all known claimants, defendants, and related parties",
        "KYC / AML screening",
        "Identification of all potential parties (claimants, defendants, co-defendants, third parties)",
        "Assembly of core litigation team (lead counsel, workstream leads, legal project manager)",
        "Privilege and communication protocol (attorney-client, work product, common interest)",
        "Litigation funding assessment (self-funded, ATE insurance, third-party funding, legal aid)",
        "Initial jurisdiction and forum analysis"
      ],
      "out_of_scope": [
        "Representation of defendants in the same matter",
        "Criminal defense for individual officers (separate mandate)",
        "PR and crisis communications strategy",
        "Lobbying and legislative engagement",
        "Insurance coverage advisory (separate specialist)"
      ],
      "questions": [],
      "assumptions": "1 defendant or coordinated claimant group, mass claims (100+ claimants), 1-3 jurisdictions",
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
      "id": "wp-1-2-case-assessment",
      "title": "Case Assessment & Risk Analysis",
      "description": "Comprehensive assessment of the merits, exposure, and strategic options",
      "bucket_id": "phase-intake-governance",
      "phase_id": "phase-intake-governance",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Preliminary merits assessment (liability analysis for each cause of action)",
        "Quantum exposure estimation (per claimant and aggregate)",
        "Identification of all causes of action and legal theories",
        "Assessment of limitation periods and jurisdictional issues",
        "Analysis of available defenses and counterclaims",
        "Review of applicable procedural frameworks (representative action, class action, GLO, MDL)",
        "Comparative analysis of procedural options per jurisdiction",
        "Assessment of defendant financial capacity and insurance coverage",
        "Strategic options paper for board / management (fight, settle, hybrid)",
        "Preliminary litigation budget estimate"
      ],
      "out_of_scope": [
        "Detailed damages quantification (economic expert)",
        "Insurance policy review and coverage opinion",
        "Criminal liability assessment for individuals",
        "Regulatory exposure analysis (separate template)",
        "Market impact and reputational damage assessment"
      ],
      "questions": [],
      "assumptions": "100-50,000 potential claimants, 1-3 causes of action, preliminary assessment stage",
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
      "id": "wp-1-3-governance",
      "title": "Litigation Governance & Project Management Setup",
      "description": "Establishment of formal governance structure, project management framework, and reporting",
      "bucket_id": "phase-intake-governance",
      "phase_id": "phase-intake-governance",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Design of litigation governance structure (Steering Committee, Lead Counsel, Workstream Leads)",
        "Appointment and onboarding of Legal Project Manager (LPM)",
        "Creation of litigation project plan (phases, milestones, dependencies, critical path)",
        "Budget framework with stage-gate controls and contingency",
        "Establishment of reporting cadence (weekly ops, monthly steering, quarterly board)",
        "Design of KPI dashboard (case progress, budget burn, deadline compliance, risk register)",
        "Document management and naming convention protocol",
        "Communication matrix (who reports to whom, escalation paths)",
        "Risk register creation and maintenance protocol",
        "Quality assurance and peer review framework"
      ],
      "out_of_scope": [
        "Selection and procurement of legal technology platforms",
        "IT infrastructure setup",
        "Recruitment of additional team members",
        "External project management consultancy",
        "Insurance and funding arrangement negotiation"
      ],
      "questions": [],
      "assumptions": "Formal governance for matters with 500+ claimants or 5+ jurisdictions or EUR 10m+ exposure",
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
      "id": "wp-1-4-litigation-hold",
      "title": "Litigation Hold & Data Preservation",
      "description": "Immediate preservation of all potentially relevant documents and data",
      "bucket_id": "phase-intake-governance",
      "phase_id": "phase-intake-governance",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Litigation hold notice drafting and distribution",
        "Identification of custodians and data sources (email, messaging, databases, cloud, paper)",
        "Data mapping across all relevant systems and repositories",
        "Suspension of routine document deletion and retention policies",
        "Custodian acknowledgment tracking and follow-up",
        "Coordination with IT department on technical preservation measures",
        "Preservation of social media, collaboration tools (Slack, Teams), and mobile data",
        "Documentation of preservation actions for defensibility",
        "Periodic litigation hold reminder and compliance monitoring",
        "Legal hold release protocol design (for post-resolution)"
      ],
      "out_of_scope": [
        "Forensic data imaging and collection (IT forensics specialist)",
        "Physical document preservation at multiple sites",
        "Preservation of data in foreign jurisdictions (local data protection compliance)",
        "Third-party data preservation (cloud providers, SaaS vendors)",
        "Employee device collection and forensic imaging"
      ],
      "questions": [],
      "assumptions": "5-30 custodians, standard corporate IT environment, digital records primarily",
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
      "id": "wp-1-5-funding-budget",
      "title": "Litigation Funding & Budget Management",
      "description": "Arrangement of litigation funding and establishment of budget management framework",
      "bucket_id": "phase-intake-governance",
      "phase_id": "phase-intake-governance",
      "position": 4,
      "status": "open",
      "in_scope": [
        "Assessment of funding options (self-funded, ATE insurance, third-party litigation funding, contingency)",
        "Preparation of funding proposal / investment memorandum for litigation funders",
        "Negotiation of litigation funding agreement terms",
        "Design of detailed litigation budget (phased, by workstream, with contingency)",
        "Budget tracking and variance reporting framework",
        "Fee arrangement design (hourly, capped, contingency, hybrid, success fee)",
        "Disbursement and cost management protocol",
        "Periodic budget review and reforecasting",
        "Waterfall analysis for settlement proceeds distribution",
        "Financial reporting to funders (if third-party funded)"
      ],
      "out_of_scope": [
        "Litigation funding market analysis and funder selection",
        "ATE insurance procurement",
        "Tax advisory on litigation funding arrangements",
        "Insolvency risk assessment of defendant",
        "Investment committee presentations for funders"
      ],
      "questions": [],
      "assumptions": "Third-party funded or self-funded with formal budget governance. Budget EUR 1-20m+.",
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
      "id": "wp-2-1-claimant-intake",
      "title": "Claimant Intake & Registration",
      "description": "Systematic intake and registration of claimants for mass proceedings",
      "bucket_id": "phase-claims-aggregation",
      "phase_id": "phase-claims-aggregation",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Design of claimant intake process and data collection requirements",
        "Development of claimant registration forms (digital portal or paper-based)",
        "Claimant identity verification and standing confirmation",
        "Collection of individual claim data (dates, amounts, circumstances, evidence)",
        "Conflict check for each new claimant",
        "Database design for claimant management (demographics, claim details, status, communications)",
        "Opt-in / opt-out management (per applicable procedural framework)",
        "Claimant communication protocol (welcome pack, FAQs, status updates)",
        "Data protection compliance for claimant personal data (GDPR consent, privacy notice)",
        "Claimant engagement agreement / retainer letter"
      ],
      "out_of_scope": [
        "Claimant marketing and outreach campaigns",
        "Website and portal development",
        "Call center operations for claimant inquiries",
        "Translation services for multi-language claimant communications",
        "Social media management for claimant engagement"
      ],
      "questions": [],
      "assumptions": "500-50,000 claimants, digital intake, opt-in mechanism",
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
      "id": "wp-2-2-claims-categorization",
      "title": "Claims Categorization & Tiering",
      "description": "Systematic categorization of claims by type, strength, and damages quantum",
      "bucket_id": "phase-claims-aggregation",
      "phase_id": "phase-claims-aggregation",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Development of claims categorization taxonomy (claim type, cause of action, jurisdiction)",
        "Claims tiering methodology (Tier 1: strong / Tier 2: medium / Tier 3: weak)",
        "Individual claim assessment against categorization criteria",
        "Identification of common issues across all claims (commonality analysis)",
        "Identification of individual issues requiring case-specific treatment",
        "Damages quantification methodology per claim category",
        "Statistical sampling for large claim populations",
        "Claims database analytics and reporting (dashboard)",
        "Regular recategorization as case develops",
        "Identification of outlier claims requiring special treatment"
      ],
      "out_of_scope": [
        "Individual merits assessment for each claimant",
        "Actuarial damages modelling",
        "Statistical expert engagement for sampling methodology",
        "Economic expert engagement for damages quantification",
        "AI-powered claims categorization (model development)"
      ],
      "questions": [],
      "assumptions": "500+ claims requiring categorization, 3-5 claim categories",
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
      "id": "wp-2-3-test-cases",
      "title": "Test Case / Bellwether Selection",
      "description": "Strategic selection of representative test cases for initial adjudication",
      "bucket_id": "phase-claims-aggregation",
      "phase_id": "phase-claims-aggregation",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Development of test case selection criteria (representative of common issues, strong facts)",
        "Analysis of candidate test cases against criteria",
        "Strategic assessment of test case outcomes on remaining claims",
        "Preparation of test case recommendation for court / tribunal",
        "Negotiation with opposing party on test case selection (if cooperative)",
        "Preparation of test case briefing for steering committee",
        "Assessment of binding / persuasive effect of test case outcomes",
        "Contingency planning for adverse test case results",
        "Test case timeline and resource allocation",
        "Coordination of test case preparation with full case strategy"
      ],
      "out_of_scope": [
        "Full trial preparation for test cases (separate workstream in Phase 6)",
        "Expert witness engagement for test cases",
        "Fact witness preparation for test cases",
        "Jury research and mock trial (US-style proceedings)",
        "Mediation of test case selection disputes"
      ],
      "questions": [],
      "assumptions": "3-10 test cases from a pool of 500+ claims",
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
      "id": "wp-2-4-evidence",
      "title": "Evidence Collection & Fact Investigation",
      "description": "Systematic collection and organization of evidence supporting the claims",
      "bucket_id": "phase-claims-aggregation",
      "phase_id": "phase-claims-aggregation",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Identification of all categories of evidence required",
        "Fact investigation and witness identification",
        "Collection of documentary evidence from claimants",
        "Collection of publicly available evidence (regulatory decisions, media, corporate filings)",
        "Third-party evidence identification and collection strategy",
        "Chronological fact reconstruction and timeline creation",
        "Evidence gap analysis and remediation plan",
        "Evidence database creation and organization",
        "Chain of custody documentation",
        "Coordination with e-discovery team on defendant-side document collection"
      ],
      "out_of_scope": [
        "Private investigation services",
        "Forensic accounting",
        "Expert evidence commissioning (separate WP)",
        "Foreign evidence collection (letters rogatory, Hague Convention)",
        "Whistleblower evidence management"
      ],
      "questions": [],
      "assumptions": "Evidence collection for 500+ claimants, documentary and testimonial",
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
      "id": "wp-2-5-experts",
      "title": "Expert Engagement & Management",
      "description": "Identification, engagement, and management of expert witnesses",
      "bucket_id": "phase-claims-aggregation",
      "phase_id": "phase-claims-aggregation",
      "position": 4,
      "status": "open",
      "in_scope": [
        "Identification of required expert disciplines (economics, industry, forensic accounting, technical)",
        "Expert search and selection (qualifications, availability, conflicts)",
        "Expert engagement and terms of reference",
        "Expert briefing and provision of materials",
        "Coordination of expert work program and timeline",
        "Review of draft expert reports",
        "Assessment of opposing expert reports and rebuttal strategy",
        "Expert conferencing and joint statement preparation",
        "Expert testimony preparation",
        "Expert cost management and budget tracking"
      ],
      "out_of_scope": [
        "Expert witness fees and disbursements",
        "Academic expert opinions",
        "Industry expert panels",
        "Shadow expert / consulting expert engagement",
        "Expert determination proceedings (non-litigation)"
      ],
      "questions": [],
      "assumptions": "2-5 expert disciplines, coordinated expert program",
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
      "id": "wp-3-1-data-mapping",
      "title": "Data Mapping & Collection Strategy",
      "description": "Identification and mapping of all relevant data sources and collection methodology",
      "bucket_id": "phase-ediscovery",
      "phase_id": "phase-ediscovery",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Data source identification across all parties and custodians",
        "Data mapping (type, location, volume, format, retention policy)",
        "Custodian interview program for data source identification",
        "Collection protocol design (forensic vs. self-collection, scope, keywords)",
        "ESI protocol negotiation with opposing parties",
        "Proportionality analysis (cost of collection vs. relevance)",
        "Data protection and privacy compliance for cross-border collection (GDPR, local laws)",
        "Collection vendor selection and engagement",
        "Quality assurance for collection completeness",
        "Documentation of collection methodology for defensibility"
      ],
      "out_of_scope": [
        "Forensic data collection execution (IT forensics vendor)",
        "Physical document collection and scanning",
        "Mobile device forensics",
        "Cloud data collection (O365, Google Workspace, SaaS platforms)",
        "Social media and web scraping collection"
      ],
      "questions": [],
      "assumptions": "10-50 custodians, 500,000-5,000,000 documents estimated, multi-source",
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
      "id": "wp-3-2-processing-review",
      "title": "Document Processing & Review (TAR)",
      "description": "Processing, de-duplication, and technology-assisted review of collected documents",
      "bucket_id": "phase-ediscovery",
      "phase_id": "phase-ediscovery",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Processing workflow design (de-duplication, de-NISTing, metadata extraction, OCR)",
        "Technology-Assisted Review (TAR / predictive coding) protocol design",
        "Search term development and validation",
        "TAR training and seed set preparation",
        "First-pass relevance review management",
        "Quality control and sampling protocol for review accuracy",
        "Privilege review workflow and privilege log preparation",
        "Review team management (staffing, training, quality metrics)",
        "Review progress tracking and cost monitoring",
        "Iterative refinement of TAR model based on review results"
      ],
      "out_of_scope": [
        "Contract reviewer staffing and management",
        "E-discovery platform licensing (Relativity, Nuix, etc.)",
        "Foreign language document review and translation",
        "Audio/video evidence review and transcription",
        "AI-powered document summarization and clustering"
      ],
      "questions": [],
      "assumptions": "500,000-5,000,000 documents for review, TAR-assisted, privilege review required",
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
      "id": "wp-3-3-production",
      "title": "Document Production & Exchange",
      "description": "Preparation and exchange of document productions with opposing parties",
      "bucket_id": "phase-ediscovery",
      "phase_id": "phase-ediscovery",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Production protocol negotiation (format, metadata, redaction, Bates numbering)",
        "Production preparation (formatting, redaction, quality check)",
        "Privilege log finalization and production",
        "Confidentiality designations and protective order compliance",
        "Production delivery and confirmation",
        "Receipt and organization of opposing party productions",
        "Opposing production completeness assessment",
        "Production deficiency identification and dispute resolution",
        "Supplemental production management",
        "Production database maintenance and indexing"
      ],
      "out_of_scope": [
        "Bulk scanning and imaging services",
        "Specialized production formats (database productions, native files)",
        "Translation of produced documents",
        "Production hosting and platform management",
        "Third-party subpoena production management"
      ],
      "questions": [],
      "assumptions": "2-5 production rounds, 100,000-1,000,000 documents produced",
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
      "id": "wp-3-4-analytics",
      "title": "Litigation Analytics & AI-Powered Insights",
      "description": "Advanced analytics on document corpus and case data for strategic insights",
      "bucket_id": "phase-ediscovery",
      "phase_id": "phase-ediscovery",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Concept clustering and topic modelling across document corpus",
        "Key document identification and prioritization",
        "Communication pattern analysis (who communicated with whom, when, about what)",
        "Timeline generation from document metadata and content",
        "Sentiment analysis and hot document flagging",
        "Near-duplicate and email threading analysis",
        "Gap analysis (identifying missing documents or communications)",
        "Predictive analytics for case outcome modelling",
        "Dashboard creation for litigation team (key metrics, progress, risks)",
        "Data visualization for expert reports and trial presentation"
      ],
      "out_of_scope": [
        "Custom AI model development for case-specific analysis",
        "Blockchain analysis (for crypto-related claims)",
        "Statistical analysis for class certification",
        "Economic modelling for damages quantification",
        "Social network analysis for corporate relationships"
      ],
      "questions": [],
      "assumptions": "Large document corpus (1m+ documents), AI/ML tools available",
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
      "id": "wp-4-1-claim-filing",
      "title": "Claim Drafting & Filing",
      "description": "Preparation and filing of mass litigation claims across jurisdictions",
      "bucket_id": "phase-pleadings",
      "phase_id": "phase-pleadings",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Claim drafting (statement of claim / particulars of claim / complaint)",
        "Cause of action analysis and pleading strategy",
        "Common issues formulation for group/class certification",
        "Individual schedules or annexes per claimant (where required)",
        "Court fee assessment and funding",
        "Filing in appropriate courts / tribunals across jurisdictions",
        "Service of proceedings on defendants",
        "Class certification / group litigation order application (where applicable)",
        "Representative action filing under RAD / national transposition",
        "Deadline and limitation period management across all claims"
      ],
      "out_of_scope": [
        "Filing in more than 5 jurisdictions simultaneously",
        "Amicus curiae briefs",
        "Intervention applications in related proceedings",
        "Emergency injunctive relief applications",
        "Public interest litigation strategy"
      ],
      "questions": [],
      "assumptions": "1-3 jurisdictions, coordinated filing, representative action or GLO or mass individual claims",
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
      "id": "wp-4-2-defense-analysis",
      "title": "Defense & Counterclaim Analysis",
      "description": "Analysis of defendant response and development of reply strategy",
      "bucket_id": "phase-pleadings",
      "phase_id": "phase-pleadings",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Analysis of defense statement / statement of defense",
        "Identification of key factual and legal disputes",
        "Assessment of defendant's affirmative defenses",
        "Counterclaim analysis and response strategy",
        "Identification of areas of agreement / disagreement for case management",
        "Reply / rejoinder preparation",
        "Interlocutory application strategy based on defense positions",
        "Assessment of impact on test case selection",
        "Update of merits assessment and risk register",
        "Briefing to steering committee on defense strategy implications"
      ],
      "out_of_scope": [
        "Detailed forensic analysis of defendant financial position",
        "Investigation of defendant's other litigation and regulatory exposure",
        "Analysis of defendant group structure for enforcement purposes",
        "Assessment of D&O insurance coverage",
        "Judgment enforcement strategy development"
      ],
      "questions": [],
      "assumptions": "1-3 defendants, standard defense filed, reply stage",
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
      "id": "wp-4-3-interlocutory",
      "title": "Interlocutory Applications & Case Management",
      "description": "Management of all interlocutory and pre-trial applications",
      "bucket_id": "phase-pleadings",
      "phase_id": "phase-pleadings",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Class certification / group litigation order applications and hearings",
        "Disclosure and discovery applications",
        "Summary judgment applications (offensive and defensive)",
        "Strike-out / dismissal applications",
        "Security for costs applications (defense and response)",
        "Protective order and confidentiality order applications",
        "Joinder and consolidation applications",
        "Stay applications (pending parallel proceedings)",
        "Case management conference preparation and attendance",
        "Procedural timetable negotiation and compliance"
      ],
      "out_of_scope": [
        "Anti-suit injunctions",
        "Forum non conveniens applications",
        "Preliminary injunction / interim relief",
        "Third-party proceedings",
        "Judicial review of procedural decisions"
      ],
      "questions": [],
      "assumptions": "5-15 interlocutory applications over pre-trial phase, 1-2 jurisdictions",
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
      "id": "wp-4-4-cmc",
      "title": "Case Management & Procedural Compliance",
      "description": "Ongoing case management, deadline tracking, and procedural compliance",
      "bucket_id": "phase-pleadings",
      "phase_id": "phase-pleadings",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Master case calendar and deadline management across all proceedings",
        "Court order compliance tracking and implementation",
        "Procedural timetable management and extension applications",
        "Case management conference preparation and attendance",
        "Court communication and correspondence management",
        "Docketing and court filing management",
        "Service of documents and proof of service",
        "Compliance with local procedural rules per jurisdiction",
        "Coordination of parallel proceedings timetables",
        "Regular procedural status reporting to steering committee"
      ],
      "out_of_scope": [
        "Court reporting and transcript management",
        "Interpreter and translation services for court proceedings",
        "Physical court attendance logistics (travel, accommodation)",
        "Jury selection consultancy (US proceedings)",
        "ADR / mediation scheduling and logistics"
      ],
      "questions": [],
      "assumptions": "Ongoing throughout litigation, 1-3 jurisdictions, multiple parallel proceedings",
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
      "id": "wp-5-1-cross-border",
      "title": "Cross-Border Strategy & Local Counsel Network",
      "description": "Coordination of litigation strategy across multiple jurisdictions",
      "bucket_id": "phase-multi-jurisdictional",
      "phase_id": "phase-multi-jurisdictional",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Development of unified cross-border litigation strategy",
        "Local counsel identification, selection, and engagement in each jurisdiction",
        "Coordination protocol between lead counsel and local counsel",
        "Consistency check of legal positions across jurisdictions",
        "Centralized case tracking and deadline monitoring across all jurisdictions",
        "Cross-jurisdictional evidence sharing and mutual legal assistance",
        "Choice of law analysis per jurisdiction and claim type",
        "Recognition and enforcement of judgments strategy",
        "Information sharing protocols between legal teams",
        "Consolidated reporting to client across all jurisdictions"
      ],
      "out_of_scope": [
        "Direct representation before foreign courts (local counsel required)",
        "Coordination with non-EU jurisdictions (US, UK, Asia)",
        "Treaty-based evidence gathering (Hague Evidence Convention)",
        "International arbitration coordination",
        "Regulatory cooperation with foreign authorities"
      ],
      "questions": [],
      "assumptions": "3-5 EU jurisdictions with active proceedings, 1 lead counsel coordinating",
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
      "id": "wp-5-2-parallel-proceedings",
      "title": "Parallel Regulatory & Criminal Proceedings",
      "description": "Management of intersection between civil mass litigation and parallel regulatory/criminal proceedings",
      "bucket_id": "phase-multi-jurisdictional",
      "phase_id": "phase-multi-jurisdictional",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Monitoring of parallel regulatory proceedings (labour, antitrust, data protection)",
        "Assessment of regulatory decision impact on civil claims (binding effect)",
        "Coordination of position consistency between civil and regulatory proceedings",
        "Criminal proceedings monitoring and impact assessment",
        "Stay applications pending regulatory outcomes",
        "Use of regulatory findings as evidence in civil proceedings",
        "Information barrier protocols between regulatory and civil teams",
        "Assessment of self-incrimination risks in civil discovery",
        "Coordination with regulatory counsel on disclosure strategy",
        "Timing optimization across civil, regulatory, and criminal tracks"
      ],
      "out_of_scope": [
        "Direct representation in regulatory proceedings (separate template)",
        "Criminal defense (separate mandate)",
        "Regulatory settlement negotiation (separate template)",
        "Whistleblower representation",
        "Parliamentary / legislative proceedings"
      ],
      "questions": [],
      "assumptions": "Parallel civil + regulatory proceedings, potential criminal exposure. Reference: Glovo - simultaneous labour fines, EU antitrust, and criminal prosecution.",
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
      "id": "wp-5-3-information-barriers",
      "title": "Information Barriers & Privilege Management",
      "description": "Management of information barriers, privilege, and confidentiality across proceedings",
      "bucket_id": "phase-multi-jurisdictional",
      "phase_id": "phase-multi-jurisdictional",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Design of information barrier (Chinese wall) protocols between proceedings",
        "Common interest privilege agreements between co-defendants or aligned parties",
        "Joint defense agreements and coordination protocol",
        "Privilege log management across jurisdictions (different privilege rules)",
        "Waiver risk assessment for cross-jurisdictional disclosure",
        "Confidentiality ring and data room protocols for sensitive information",
        "Legal professional privilege protection in each jurisdiction",
        "Without prejudice communications management",
        "Litigation privilege vs. legal advice privilege analysis",
        "Annual privilege audit and compliance review"
      ],
      "out_of_scope": [
        "Privilege litigation before courts",
        "Cross-border privilege disputes (different national rules)",
        "Data protection impact assessment for information sharing",
        "Secure communication infrastructure setup",
        "Privilege training for non-legal staff"
      ],
      "questions": [],
      "assumptions": "Multi-jurisdictional proceedings, information barriers required between 2+ tracks",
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
      "id": "wp-6-1-trial-prep",
      "title": "Trial Preparation & War Room",
      "description": "Comprehensive trial preparation including war room setup and trial plan",
      "bucket_id": "phase-trial",
      "phase_id": "phase-trial",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Trial strategy development and trial plan",
        "Trial bundle preparation and organization",
        "Witness statement finalization and filing",
        "Opening statement / submissions drafting",
        "Closing argument outline and preparation",
        "Demonstrative exhibit and visual aid preparation",
        "Trial technology setup (e-trial, electronic bundle, presentation software)",
        "War room setup (physical and virtual) with real-time document access",
        "Trial team briefing and role assignment",
        "Pre-trial conference preparation and attendance",
        "Moot court and rehearsal sessions"
      ],
      "out_of_scope": [
        "Jury consultant engagement (US proceedings)",
        "Mock trial execution",
        "Trial graphics and animation production",
        "Courtroom technology vendor engagement",
        "Travel and accommodation logistics for trial team"
      ],
      "questions": [],
      "assumptions": "Trial or hearing of 5-20 days, test case or lead case trial",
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
      "id": "wp-6-2-witnesses",
      "title": "Witness & Expert Management at Trial",
      "description": "Preparation and management of all witnesses during trial proceedings",
      "bucket_id": "phase-trial",
      "phase_id": "phase-trial",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Fact witness preparation sessions (direct and cross-examination)",
        "Expert witness preparation for testimony",
        "Witness scheduling and logistics coordination",
        "Real-time assessment of witness testimony effectiveness",
        "Cross-examination preparation for opposing witnesses",
        "Cross-examination preparation for opposing experts",
        "Witness statement and deposition transcript analysis",
        "Rebuttal witness identification and preparation",
        "Witness expenses and availability management",
        "Post-testimony debrief and strategy adjustment"
      ],
      "out_of_scope": [
        "Witness relocation or protection",
        "Interpreter services for non-English speaking witnesses",
        "Video testimony and remote witness technology",
        "Expert hot-tubbing / concurrent evidence preparation",
        "Witness credibility investigation"
      ],
      "questions": [],
      "assumptions": "5-15 fact witnesses, 2-5 expert witnesses, trial setting",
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
      "id": "wp-6-3-trial-execution",
      "title": "Trial Execution & Daily Management",
      "description": "Day-to-day trial management including submissions, evidence, and real-time strategy",
      "bucket_id": "phase-trial",
      "phase_id": "phase-trial",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Daily trial management and strategy sessions (morning and evening)",
        "Opening statement / submissions delivery",
        "Examination-in-chief of own witnesses",
        "Cross-examination of opposing witnesses",
        "Real-time document management and retrieval during trial",
        "Objection preparation and response",
        "Daily trial transcript review and annotation",
        "Evidence admission and objection management",
        "Liaison with court staff and registry",
        "Daily progress reporting to steering committee and client",
        "Real-time trial analytics and outcome assessment"
      ],
      "out_of_scope": [
        "Appellate court observation during trial",
        "Media monitoring and public communications during trial",
        "Settlement negotiations during trial",
        "Contempt proceedings",
        "Costs submissions during trial"
      ],
      "questions": [],
      "assumptions": "Test case trial, 5-20 hearing days, 1 jurisdiction",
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
      "id": "wp-6-4-post-trial",
      "title": "Post-Trial Motions & Judgment Analysis",
      "description": "Management of post-trial phase including judgment analysis and next steps",
      "bucket_id": "phase-trial",
      "phase_id": "phase-trial",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Post-trial brief / written closing submissions",
        "Costs submissions and assessment",
        "Judgment receipt and detailed analysis",
        "Assessment of judgment impact on remaining claims (binding, persuasive, or limited effect)",
        "Briefing to steering committee on judgment implications and strategic options",
        "Assessment of appeal prospects and cost-benefit analysis",
        "Enforcement strategy development (if favorable judgment)",
        "Update of case strategy for remaining claims based on judgment",
        "Communication to claimants on judgment outcome",
        "Update of risk register and exposure estimates"
      ],
      "out_of_scope": [
        "Immediate appeal filing (separate WP in Phase 8)",
        "Judgment enforcement proceedings",
        "Media and public communications on judgment",
        "Regulatory notification of judgment outcome",
        "Settlement negotiations based on judgment outcome (Phase 7)"
      ],
      "questions": [],
      "assumptions": "Post-trial phase for test case, judgment analysis, strategic reassessment",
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
      "id": "wp-7-1-settlement-strategy",
      "title": "Settlement Strategy & Valuation",
      "description": "Development of settlement strategy and valuation framework for mass resolution",
      "bucket_id": "phase-settlement",
      "phase_id": "phase-settlement",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Settlement strategy development (timing, approach, deal structure)",
        "Claims valuation methodology for settlement purposes",
        "Per-claim and aggregate settlement value modelling (best/worst/base case)",
        "Assessment of defendant settlement capacity and willingness",
        "Litigation funder / insurer approval requirements for settlement",
        "Settlement authority matrix (who can approve what amount)",
        "Mediation assessment and mediator selection",
        "Settlement communication strategy (what to disclose, when)",
        "Opt-out and objector impact modelling",
        "Tax implications of settlement proceeds"
      ],
      "out_of_scope": [
        "Economic expert damages modelling for settlement",
        "Defendant financial capacity investigation",
        "Insurance coverage analysis for settlement",
        "Tax advisory on settlement structure",
        "Litigation funder financial modelling"
      ],
      "questions": [],
      "assumptions": "Mass settlement of 500+ claims, formal settlement strategy required",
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
      "id": "wp-7-2-negotiation",
      "title": "Settlement Negotiation & Mediation",
      "description": "Conduct of settlement negotiations and mediation proceedings",
      "bucket_id": "phase-settlement",
      "phase_id": "phase-settlement",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Direct settlement negotiations with defendant(s)",
        "Mediation preparation and participation",
        "Multi-party negotiation coordination (multiple defendant groups)",
        "Term sheet / heads of terms drafting",
        "Settlement agreement drafting and negotiation",
        "Schedule of individual claim allocations",
        "Escrow and payment mechanism design",
        "Release and waiver drafting (scope, carve-outs)",
        "Non-admission and confidentiality provisions",
        "Coordination of settlement terms across jurisdictions"
      ],
      "out_of_scope": [
        "Parallel settlements with multiple defendant groups",
        "Regulatory approval of settlement (where required)",
        "Cross-border settlement enforcement mechanisms",
        "Settlement of related regulatory proceedings",
        "Media management during settlement negotiations"
      ],
      "questions": [],
      "assumptions": "Bilateral or mediated settlement, 1-3 defendant groups",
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
      "id": "wp-7-3-claims-admin",
      "title": "Claims Administration & Distribution",
      "description": "Establishment and management of claims administration process for settlement distribution",
      "bucket_id": "phase-settlement",
      "phase_id": "phase-settlement",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Claims administration framework design (verification, calculation, distribution)",
        "Claims administrator selection and engagement",
        "Individual claim verification against eligibility criteria",
        "Individual settlement allocation calculation per categorization methodology",
        "Claimant notification of settlement terms and allocation",
        "Objection and dispute resolution process for individual allocations",
        "Settlement fund account establishment and management",
        "Distribution waterfall design (legal fees, funding costs, claimant payments)",
        "Residual fund and cy pres distribution (if applicable)",
        "Tax withholding and reporting obligations for settlement payments"
      ],
      "out_of_scope": [
        "Claims administration technology platform development",
        "Call center for claimant settlement queries",
        "Individual claimant financial advisory",
        "Escrow agent and trustee engagement",
        "Settlement fund investment management"
      ],
      "questions": [],
      "assumptions": "500+ claimants in settlement, formal claims administration, distribution waterfall",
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
      "id": "wp-7-4-court-approval",
      "title": "Court Approval & Finalization",
      "description": "Court approval of mass settlement and final resolution",
      "bucket_id": "phase-settlement",
      "phase_id": "phase-settlement",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Court approval application preparation (fairness, reasonableness, adequacy)",
        "Settlement notice program design and execution (publication, individual notice)",
        "Fairness hearing preparation and attendance",
        "Response to objectors and opt-outs",
        "Fee petition preparation (legal fees from settlement fund)",
        "Court order drafting and finalization",
        "Settlement implementation and compliance monitoring",
        "Final distribution and accounting",
        "File closure and document retention",
        "Reporting to litigation funders on final outcome"
      ],
      "out_of_scope": [
        "Appellate proceedings on settlement approval",
        "Contested fee petitions",
        "Cy pres recipient selection and distribution",
        "Long-term settlement monitoring (injunctive relief compliance)",
        "Regulatory reporting on settlement"
      ],
      "questions": [],
      "assumptions": "Court-approved settlement, 1 jurisdiction, fairness hearing required",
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
      "id": "wp-8-1-appeals",
      "title": "Appeal Management",
      "description": "Management of appeals against judgments or settlement approval",
      "bucket_id": "phase-post-resolution",
      "phase_id": "phase-post-resolution",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Appeal prospects assessment and cost-benefit analysis",
        "Notice of appeal filing and procedural compliance",
        "Appeal brief / grounds of appeal preparation",
        "Respondent brief preparation (if defending favorable judgment)",
        "Appeal hearing preparation and attendance",
        "Cross-appeal strategy assessment",
        "Stay of execution / enforcement pending appeal",
        "Appeal outcome analysis and strategic implications",
        "Enforcement of appellate judgment",
        "Communication to claimants on appeal outcome"
      ],
      "out_of_scope": [
        "Appeals to supreme court / constitutional court",
        "CJEU preliminary reference in appeal proceedings",
        "Cross-jurisdictional appeal coordination",
        "Emergency stay applications",
        "Amicus curiae briefs in appeal"
      ],
      "questions": [],
      "assumptions": "Appeal of test case judgment or settlement approval, 1 appellate court",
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
      "id": "wp-8-2-compliance-monitoring",
      "title": "Post-Settlement Compliance & Monitoring",
      "description": "Monitoring of defendant compliance with settlement terms and injunctive relief",
      "bucket_id": "phase-post-resolution",
      "phase_id": "phase-post-resolution",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Settlement compliance monitoring framework",
        "Injunctive relief compliance verification (behavioral remedies)",
        "Payment schedule monitoring and enforcement",
        "Defendant reporting obligation verification",
        "Breach of settlement identification and remedies",
        "Annual compliance report preparation",
        "Residual claims and late-filed claims management",
        "Ongoing claimant communication and query handling",
        "Settlement fund audit and accounting",
        "Relationship management with claims administrator"
      ],
      "out_of_scope": [
        "Contempt proceedings for settlement breaches",
        "Long-term behavioral monitoring (5+ years)",
        "Independent monitor / trustee oversight",
        "Regulatory reporting on compliance",
        "Renegotiation of settlement terms"
      ],
      "questions": [],
      "assumptions": "12-36 months post-settlement monitoring, payment schedule, behavioral remedies",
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
      "id": "wp-8-3-knowledge-management",
      "title": "Lessons Learned & Knowledge Management",
      "description": "Systematic capture of lessons learned, technology decommissioning, and matter closure",
      "bucket_id": "phase-post-resolution",
      "phase_id": "phase-post-resolution",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Post-matter review and lessons learned workshop",
        "Litigation playbook update with case-specific insights",
        "Precedent bank update with key judgments and orders",
        "Template update (pleadings, applications, agreements)",
        "Technology decommissioning (e-discovery platform, review database, claims portal)",
        "Data retention and destruction protocol implementation",
        "Litigation hold release and documentation",
        "Final matter report for steering committee and board",
        "Financial close-out (final billing, funder reporting, cost recovery)",
        "Team debrief and performance review"
      ],
      "out_of_scope": [
        "Academic publication of case insights",
        "Conference presentation and thought leadership",
        "Client relationship development for future matters",
        "Technology vendor relationship management",
        "Industry benchmarking report"
      ],
      "questions": [],
      "assumptions": "Matter closure, formal lessons learned, technology and data wind-down",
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

export const MASS_LITIGATION_META = {
  name: "Mass Litigation & Collective Redress",
  description: "End-to-end process model for mass litigation. 8 phases, 32 work packages.",
  mandate_type: "litigation" as const
};
