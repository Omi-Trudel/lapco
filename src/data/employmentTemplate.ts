/**
 * Employment Law: Worker Classification & Platform Compliance
 * Standard Template Seed Data
 * 
 * Covers the full lifecycle of platform worker classification disputes:
 * - Worker classification analysis (employee vs. independent contractor)
 * - Labour inspectorate investigation response
 * - Social security and tax authority defense
 * - Administrative and labour court proceedings
 * - Algorithmic transparency and AI Act compliance
 * - EU Platform Work Directive transposition preparation
 * - Worker reclassification transition execution
 * - Collective bargaining and works council setup
 * 
 * Reference: Glovo rider case (Spain 2020-2025)
 * - Supreme Court misclassification ruling (2020)
 * - Rider Law / Ley de Riders (2021)
 * - Administrative fines EUR 79m (2022) + EUR 56.7m (2023)
 * - Social security back-contributions (hundreds of millions)
 * - EU Platform Work Directive (2024, transposition 2026-2027)
 * 
 * Compatible with: matter_templates.phases JSONB, WorkPackageService, TemplateWorkflowBoard
 */

import { TemplateData } from '@/types/workpackage';

export const EMPLOYMENT_TEMPLATE: TemplateData = {
  "buckets": [
    {
      "id": "phase-intake-classification",
      "title": "Intake & Classification Analysis",
      "position": 0,
      "color": "bg-slate-100 border-slate-300"
    },
    {
      "id": "phase-investigation-defense",
      "title": "Regulatory Investigation & Defense",
      "position": 1,
      "color": "bg-red-100 border-red-300"
    },
    {
      "id": "phase-legal-strategy",
      "title": "Legal Analysis & Strategy",
      "position": 2,
      "color": "bg-amber-100 border-amber-300"
    },
    {
      "id": "phase-proceedings",
      "title": "Administrative & Court Proceedings",
      "position": 3,
      "color": "bg-purple-100 border-purple-300"
    },
    {
      "id": "phase-settlement-compliance",
      "title": "Settlement & Compliance Design",
      "position": 4,
      "color": "bg-blue-100 border-blue-300"
    },
    {
      "id": "phase-transition",
      "title": "Transition & Ongoing Compliance",
      "position": 5,
      "color": "bg-teal-100 border-teal-300"
    }
  ],
  "workPackages": [
    {
      "id": "wp-1-1-engagement",
      "title": "Engagement & Conflict Check",
      "description": "Mandate acceptance with employment-law-specific conflict screening",
      "bucket_id": "phase-intake-classification",
      "phase_id": "phase-intake-classification",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Engagement letter / mandate agreement",
        "Conflict-of-interest check (representation of workers vs. platform)",
        "KYC / AML screening of the client",
        "Initial fact-finding meeting and documentation of the business model",
        "Identification of internal team (employment, regulatory, data protection, litigation)",
        "Privilege strategy and communication protocol",
        "Identification of relevant regulators and enforcement bodies"
      ],
      "out_of_scope": [
        "Representation of individual workers or works councils (opposite side)",
        "Criminal defense for personal liability of directors",
        "PR and crisis communications advisory",
        "Lobbying and government affairs"
      ],
      "questions": [],
      "assumptions": "1 platform company, 1 primary jurisdiction, no multi-party representation",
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
      "id": "wp-1-2-classification-assessment",
      "title": "Worker Classification Assessment",
      "description": "Comprehensive analysis of whether workers qualify as employees or independent contractors",
      "bucket_id": "phase-intake-classification",
      "phase_id": "phase-intake-classification",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Analysis of the business model and worker engagement structure",
        "Application of the relevant classification test (control, integration, economic dependence)",
        "Review of contractual arrangements (service agreements, T&Cs, app terms)",
        "Assessment of factual working conditions vs. contractual terms",
        "Analysis of platform control indicators (pricing, scheduling, sanctions, ratings, deactivation)",
        "Review of relevant national case law (Supreme Court rulings, labour court precedents)",
        "Assessment of EU Platform Work Directive applicability and transposition status",
        "Preliminary classification opinion (employee vs. independent contractor)"
      ],
      "out_of_scope": [
        "Comparative multi-country classification analysis (more than 2 jurisdictions)",
        "Economic analysis of worker dependence and income patterns",
        "Statistical analysis of worker behaviour data",
        "Survey or interview-based evidence gathering from workers",
        "Analysis of non-EU jurisdictions (US ABC test, UK worker status)"
      ],
      "questions": [],
      "assumptions": "1 worker category (e.g. riders), 1 primary jurisdiction, standard platform model",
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
      "id": "wp-1-3-jurisdictional-mapping",
      "title": "Jurisdictional Exposure Mapping",
      "description": "Identification of all jurisdictions with classification risk and regulatory exposure",
      "bucket_id": "phase-intake-classification",
      "phase_id": "phase-intake-classification",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Mapping of all jurisdictions where the platform operates with the worker category",
        "Identification of pending or completed regulatory investigations per jurisdiction",
        "Analysis of national legislation status (Rider Law equivalents, Directive transposition)",
        "Assessment of enforcement intensity and inspectorate activity per jurisdiction",
        "Priority ranking of jurisdictions by risk level (High / Medium / Low)",
        "Timeline of upcoming legislative changes and transposition deadlines",
        "Identification of local counsel requirements per jurisdiction"
      ],
      "out_of_scope": [
        "Detailed legal analysis per jurisdiction (separate work packages)",
        "Coordination with local counsel in more than 3 jurisdictions",
        "Analysis of non-EU jurisdictions",
        "Regulatory lobbying strategy per jurisdiction"
      ],
      "questions": [],
      "assumptions": "EU operations, 3-10 member states, 1 worker category",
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
      "id": "wp-1-4-risk-quantification",
      "title": "Initial Risk Quantification",
      "description": "Preliminary quantification of financial exposure across all risk categories",
      "bucket_id": "phase-intake-classification",
      "phase_id": "phase-intake-classification",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Estimation of administrative fine exposure (per worker, per jurisdiction)",
        "Estimation of social security back-contribution exposure (employer + employee share)",
        "Estimation of payroll tax and withholding exposure",
        "Estimation of individual worker claims exposure (back-pay, holiday, sick leave, severance)",
        "Aggregation into total financial exposure (best/worst/base case scenarios)",
        "Cash flow timeline of potential liabilities",
        "Identification of insurance coverage (EPLI, D&O)",
        "Executive summary risk report for board / management"
      ],
      "out_of_scope": [
        "Actuarial calculation of pension and social security liabilities",
        "Detailed tax modelling of reclassification impact",
        "Financial impact assessment on company valuation",
        "Analysis of impact on pending or planned M&A transactions",
        "Insurance coverage litigation"
      ],
      "questions": [],
      "assumptions": "1 jurisdiction primary exposure, 500-50,000 affected workers",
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
      "id": "wp-2-1-inspectorate-response",
      "title": "Labour Inspectorate Response",
      "description": "Immediate response to labour inspectorate investigations and site inspections",
      "bucket_id": "phase-investigation-defense",
      "phase_id": "phase-investigation-defense",
      "position": 0,
      "status": "open",
      "in_scope": [
        "24/7 readiness for inspectorate visits and dawn-raid-style inspections",
        "On-site accompaniment during labour inspectorate inspections",
        "Review of inspection warrants, scope, and legal authority",
        "Assertion of legal professional privilege and data protection rights",
        "Documentation of all information requested and provided",
        "Guidance to management and workers during inspections",
        "Preparation of formal written responses to inspectorate queries",
        "Objection to excessive or unauthorized investigative measures",
        "Post-inspection debrief and protocol"
      ],
      "out_of_scope": [
        "Accompaniment of parallel inspections at multiple locations simultaneously",
        "On-site support in foreign jurisdictions (local counsel required)",
        "Criminal defense if directors face personal charges",
        "IT forensics and data preservation (separate specialist)",
        "Media handling during inspections"
      ],
      "questions": [],
      "assumptions": "1 location, 1 labour inspectorate, standard inspection scope",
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
      "id": "wp-2-2-evidence-management",
      "title": "Evidence Management & Document Production",
      "description": "Systematic management of evidence for regulatory proceedings",
      "bucket_id": "phase-investigation-defense",
      "phase_id": "phase-investigation-defense",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Document preservation notice / litigation hold for employment records",
        "Collection and organization of relevant documents (contracts, policies, app data)",
        "Privilege review of all documents before production",
        "Preparation of document bundles for regulatory submissions",
        "Analysis of platform data and algorithm documentation for relevance",
        "Coordination with IT and product teams for data extraction",
        "Management of data room for regulatory access (if required)",
        "Chain of custody documentation"
      ],
      "out_of_scope": [
        "Forensic data recovery and IT forensics",
        "E-discovery platform setup and technology-assisted review",
        "Statistical analysis of platform data (working hours, earnings, deactivations)",
        "Expert reports on algorithm functionality",
        "Data protection impact assessment for document production"
      ],
      "questions": [],
      "assumptions": "1 jurisdiction, standard document volume, digital records primarily",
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
      "id": "wp-2-3-social-security-defense",
      "title": "Social Security & Tax Authority Defense",
      "description": "Defense against social security back-contribution claims and tax authority proceedings",
      "bucket_id": "phase-investigation-defense",
      "phase_id": "phase-investigation-defense",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Analysis of social security authority claims and assessment notices",
        "Review of contribution calculations (employer share, employee share, interest, penalties)",
        "Identification of calculation errors and excessive assessments",
        "Preparation of formal objections to assessment notices",
        "Defense strategy for social security proceedings",
        "Coordination between labour law and tax law teams",
        "Analysis of payroll tax and withholding obligations",
        "Preparation of voluntary disclosure or correction filings (if strategically advisable)",
        "Negotiation of payment plans or deferrals"
      ],
      "out_of_scope": [
        "Detailed actuarial recalculation of contributions",
        "Tax litigation before fiscal courts",
        "Insolvency law advice if contributions threaten solvency",
        "Criminal tax defense for directors",
        "Cross-border social security coordination (EU Regulation 883/2004)"
      ],
      "questions": [],
      "assumptions": "1 jurisdiction, 1 social security authority, assessment period 3-5 years",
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
      "id": "wp-2-4-regulatory-engagement",
      "title": "Proactive Regulatory Engagement",
      "description": "Strategic engagement with regulators to shape investigation scope and timeline",
      "bucket_id": "phase-investigation-defense",
      "phase_id": "phase-investigation-defense",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Development of regulatory engagement strategy",
        "Proactive communication with labour inspectorate (voluntary information sharing)",
        "Presentation of compliance efforts and transition plans to regulators",
        "Negotiation of investigation scope and timelines",
        "Monitoring of regulatory statements, policy positions, and enforcement priorities",
        "Analysis of settlements and decisions in comparable cases",
        "Coordination of messaging across multiple regulatory interactions"
      ],
      "out_of_scope": [
        "Lobbying for legislative change",
        "Industry association coordination",
        "Public affairs and media strategy",
        "Engagement with EU-level regulators (European Labour Authority)",
        "Political advisory"
      ],
      "questions": [],
      "assumptions": "1 primary regulator, cooperative approach, transition plan available",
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
      "id": "wp-3-1-classification-defense",
      "title": "Classification Defense Arguments",
      "description": "Development of detailed legal arguments defending the independent contractor model",
      "bucket_id": "phase-legal-strategy",
      "phase_id": "phase-legal-strategy",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Detailed analysis of all elements of the classification test",
        "Development of arguments supporting independent contractor status",
        "Analysis of platform-specific control factors vs. quality assurance",
        "Distinction between genuine entrepreneurial autonomy and sham flexibility",
        "Analysis of comparative case law (favourable precedents)",
        "Assessment of contractual restructuring options to strengthen IC status",
        "Evaluation of hybrid models (partial employment, dependent contractor)",
        "Written legal opinion on classification defense viability"
      ],
      "out_of_scope": [
        "Economic expert report on worker independence",
        "Comparative law study across multiple jurisdictions",
        "Constitutional law arguments (freedom of contract, proportionality)",
        "EU law analysis (Platform Work Directive compatibility)",
        "Academic expert opinions"
      ],
      "questions": [],
      "assumptions": "1 jurisdiction, 1 worker category, standard platform model",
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
      "id": "wp-3-2-fine-review",
      "title": "Administrative Fine Calculation Review",
      "description": "Detailed review of the legal basis and calculation of imposed fines",
      "bucket_id": "phase-legal-strategy",
      "phase_id": "phase-legal-strategy",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Review of the legal basis for administrative fines (statutory authority, applicable law)",
        "Analysis of the fine calculation methodology (per worker, per violation, per period)",
        "Identification of calculation errors, double-counting, or excessive assessments",
        "Review of proportionality (fine amount vs. violation severity)",
        "Analysis of mitigating factors (good faith, compliance efforts, cooperation)",
        "Comparison with fines in comparable cases and enforcement practice",
        "Assessment of ne bis in idem issues (overlap with other sanctions)",
        "Preparation of fine reduction arguments"
      ],
      "out_of_scope": [
        "Economic analysis of proportionality and impact",
        "Constitutional challenge to fine provisions",
        "Comparative analysis of fines across EU member states",
        "Analysis of accumulated fines across multiple jurisdictions"
      ],
      "questions": [],
      "assumptions": "1 jurisdiction, 1 administrative fine decision",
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
      "id": "wp-3-3-individual-claims",
      "title": "Individual Worker Claims Exposure Analysis",
      "description": "Assessment of exposure to individual claims from reclassified workers",
      "bucket_id": "phase-legal-strategy",
      "phase_id": "phase-legal-strategy",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Categorization of potential individual claims (back-pay, holiday pay, sick pay, overtime)",
        "Analysis of minimum wage differentials and applicable CBA rates",
        "Assessment of unfair dismissal protection and severance obligations",
        "Review of statute of limitations for each claim category",
        "Analysis of deactivation/termination practices as potential unfair dismissals",
        "Assessment of anti-discrimination claims (algorithmic bias)",
        "Quantification of per-worker exposure across claim categories",
        "Analysis of class action / collective claim mechanisms available",
        "Assessment of workers who may prefer to remain self-employed"
      ],
      "out_of_scope": [
        "Individual case assessment for specific workers",
        "Defense of individual employment tribunal claims",
        "Negotiation of individual settlements",
        "Analysis of criminal liability for wage theft or fraud",
        "Expert testimony on algorithmic decision-making bias"
      ],
      "questions": [],
      "assumptions": "500-50,000 potentially affected workers, 1 jurisdiction, 3-5 year look-back",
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
      "id": "wp-3-4-collective-rights",
      "title": "Collective Labour Rights Analysis",
      "description": "Analysis of collective rights implications of worker reclassification",
      "bucket_id": "phase-legal-strategy",
      "phase_id": "phase-legal-strategy",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Analysis of works council formation obligations upon reclassification",
        "Assessment of collective bargaining obligations and applicable CBAs",
        "Review of union recognition and access rights",
        "Analysis of information and consultation obligations (mass reclassification)",
        "Assessment of European Works Council implications (if cross-border)",
        "Review of obligations under national employee representation laws",
        "Analysis of algorithmic management consultation rights (Rider Law, AI Act)",
        "Recommendations for proactive works council engagement strategy"
      ],
      "out_of_scope": [
        "Negotiation with unions or works councils (separate mandate)",
        "Collective bargaining negotiation",
        "Works council election support",
        "Industrial action response and injunction proceedings",
        "European Works Council establishment"
      ],
      "questions": [],
      "assumptions": "1 jurisdiction, no existing works council, 500+ workers to be reclassified",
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
      "id": "wp-4-1-admin-appeal",
      "title": "Administrative Appeal Proceedings",
      "description": "Appeal of administrative fines and regulatory decisions",
      "bucket_id": "phase-proceedings",
      "phase_id": "phase-proceedings",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Strategic assessment of appeal prospects (cost-benefit analysis)",
        "Preparation and filing of administrative appeal / objection (Widerspruch)",
        "Drafting of appeal brief with legal and factual arguments",
        "Application for suspensory effect / stay of fine execution",
        "Evidence preparation and witness identification",
        "Preparation for oral hearing before administrative tribunal",
        "Response to authority counter-arguments",
        "Monitoring of appeal deadlines across all pending matters"
      ],
      "out_of_scope": [
        "Appeals in more than 2 jurisdictions simultaneously",
        "Constitutional court complaints",
        "Preliminary reference to CJEU",
        "Enforcement defense if fine is not stayed",
        "Third-party interventions"
      ],
      "questions": [],
      "assumptions": "1 jurisdiction, 1 administrative fine decision, appeal to administrative court",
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
      "id": "wp-4-2-labour-court",
      "title": "Labour Court Proceedings",
      "description": "Defense in labour court proceedings (individual or collective claims)",
      "bucket_id": "phase-proceedings",
      "phase_id": "phase-proceedings",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Defense against worker classification lawsuits (test cases)",
        "Preparation of statement of defense in labour court proceedings",
        "Evidence gathering and witness preparation",
        "Preparation for and attendance at oral hearings",
        "Analysis of strategic test case selection (which cases to contest, which to settle)",
        "Monitoring of parallel proceedings and consistent argumentation",
        "Coordination with other respondents in multi-party proceedings",
        "Appeal preparation if first instance decision is unfavourable"
      ],
      "out_of_scope": [
        "Defense of more than 10 individual claims simultaneously",
        "Mass litigation defense and case management",
        "Defense in class action or representative proceedings",
        "Criminal proceedings defense for directors",
        "Mediation and alternative dispute resolution"
      ],
      "questions": [],
      "assumptions": "1-5 test cases in 1 jurisdiction, labour court first instance",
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
      "id": "wp-4-3-eu-law-arguments",
      "title": "EU & Constitutional Law Arguments",
      "description": "Development of EU law and fundamental rights arguments for classification defense",
      "bucket_id": "phase-proceedings",
      "phase_id": "phase-proceedings",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Analysis of EU Platform Work Directive and transposition status",
        "Development of arguments based on freedom to provide services (Art. 56 TFEU)",
        "Assessment of proportionality of national classification rules under EU law",
        "Analysis of fundamental rights arguments (freedom of contract, freedom to conduct business)",
        "Preparation of preliminary reference questions (CJEU Art. 267 TFEU)",
        "Review of CJEU case law on worker classification (Uber, FNV Kunsten)",
        "Analysis of EU AI Act implications for algorithmic management",
        "Assessment of GDPR arguments re algorithmic transparency obligations"
      ],
      "out_of_scope": [
        "Filing of preliminary reference request",
        "Intervention in CJEU proceedings",
        "Constitutional court complaints in multiple jurisdictions",
        "Academic amicus curiae briefs",
        "EU legislative monitoring and policy submissions"
      ],
      "questions": [],
      "assumptions": "EU law dimension relevant, potential CJEU reference. Optional for purely national cases.",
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
      "id": "wp-4-4-multi-jurisdictional",
      "title": "Multi-Jurisdictional Coordination",
      "description": "Coordination of proceedings across multiple EU member states",
      "bucket_id": "phase-proceedings",
      "phase_id": "phase-proceedings",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Coordination with local counsel in each jurisdiction",
        "Consistency check of legal positions across jurisdictions",
        "Centralized case tracking and deadline monitoring",
        "Coordination of settlement strategy across jurisdictions",
        "Information sharing protocols between legal teams",
        "Lessons learned transfer from concluded proceedings",
        "Consolidated reporting to client management and board"
      ],
      "out_of_scope": [
        "Direct representation before foreign courts (local counsel required)",
        "Coordination with non-EU jurisdictions",
        "Regulatory lobbying across jurisdictions",
        "Industry-wide coordination with other platforms",
        "European Labour Authority engagement"
      ],
      "questions": [],
      "assumptions": "3-5 EU jurisdictions with active proceedings. Optional for single-jurisdiction matters.",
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
      "id": "wp-5-1-regulatory-settlement",
      "title": "Regulatory Settlement Negotiation",
      "description": "Negotiation of settlement with labour authorities to resolve enforcement proceedings",
      "bucket_id": "phase-settlement-compliance",
      "phase_id": "phase-settlement-compliance",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Assessment of settlement options and strategic timing",
        "Development of settlement proposal including transition commitments",
        "Negotiation with labour inspectorate on fine reduction",
        "Negotiation of social security contribution settlement (lump sum vs. full back-payment)",
        "Negotiation of transition timeline and interim compliance measures",
        "Drafting of formal settlement agreement",
        "Coordination of settlement terms across regulatory proceedings",
        "Assessment of settlement impact on pending court proceedings and individual claims"
      ],
      "out_of_scope": [
        "Settlement negotiations in more than 2 jurisdictions simultaneously",
        "Political-level engagement to facilitate settlement",
        "Industry-wide settlement framework negotiation",
        "Settlement of individual worker claims (separate work package)",
        "Tax authority settlement (separate specialist)"
      ],
      "questions": [],
      "assumptions": "1 jurisdiction, cooperative approach, genuine transition commitment",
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
      "id": "wp-5-2-compliance-program",
      "title": "Employment Compliance Program Design",
      "description": "Design of comprehensive employment law compliance program for platform operations",
      "bucket_id": "phase-settlement-compliance",
      "phase_id": "phase-settlement-compliance",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Gap analysis of current employment practices vs. legal requirements",
        "Design of compliant worker engagement model (employment contracts, terms)",
        "Drafting of template employment contracts for reclassified workers",
        "Design of compliant scheduling, compensation, and benefits framework",
        "Development of compliant performance management system (replacing algorithmic deactivation)",
        "Disciplinary and grievance procedure design",
        "Health and safety compliance framework for platform workers",
        "Working time tracking and compliance system design",
        "Training concept for management on employment law obligations"
      ],
      "out_of_scope": [
        "Operational implementation of compliance systems",
        "IT system changes for payroll, scheduling, HR management",
        "Benefits program design and procurement (health insurance, pension)",
        "Recruitment process redesign",
        "Occupational health and safety audits"
      ],
      "questions": [],
      "assumptions": "1 jurisdiction, 1 worker category, 500-50,000 workers",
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
      "id": "wp-5-3-algorithmic-transparency",
      "title": "Algorithmic Transparency & AI Compliance",
      "description": "Compliance with algorithmic transparency obligations under Rider Law and EU AI Act",
      "bucket_id": "phase-settlement-compliance",
      "phase_id": "phase-settlement-compliance",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Audit of algorithms affecting working conditions (task allocation, pricing, scoring, deactivation)",
        "Assessment of transparency obligations under national Rider Law equivalents",
        "Analysis of EU AI Act classification (high-risk AI system in employment)",
        "Preparation of algorithm transparency documentation for works council / workers",
        "Design of human oversight mechanisms for algorithmic decisions",
        "Assessment of GDPR Art. 22 compliance (automated decision-making)",
        "Recommendations for algorithm governance framework",
        "Preparation of AI Act conformity assessment (if high-risk classification)"
      ],
      "out_of_scope": [
        "Technical algorithm audit by data science experts",
        "Development of explainability tools for algorithmic decisions",
        "GDPR Data Protection Impact Assessment (DPIA)",
        "Full EU AI Act compliance implementation",
        "AI ethics review and bias testing"
      ],
      "questions": [],
      "assumptions": "Platform uses algorithms for task allocation, performance scoring, and deactivation. Rider Law or equivalent applicable.",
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
      "id": "wp-5-4-eu-directive-preparation",
      "title": "EU Platform Work Directive Transposition Preparation",
      "description": "Preparation for national transposition of the EU Platform Work Directive",
      "bucket_id": "phase-settlement-compliance",
      "phase_id": "phase-settlement-compliance",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Analysis of the Platform Work Directive requirements",
        "Assessment of current compliance status against Directive standards",
        "Identification of gaps requiring business model or operational changes",
        "Monitoring of national transposition processes in relevant member states",
        "Development of Directive compliance roadmap per jurisdiction",
        "Preparation of submissions to national transposition consultations",
        "Assessment of the rebuttable presumption of employment and rebuttal options",
        "Analysis of algorithmic management provisions and transparency requirements"
      ],
      "out_of_scope": [
        "Lobbying during national transposition process",
        "Industry association position papers",
        "Comparative analysis of transposition approaches across all 27 member states",
        "Compliance implementation project management",
        "IT system impact assessment for Directive compliance"
      ],
      "questions": [],
      "assumptions": "EU Directive transposition deadline 2026-2027, operations in 3+ member states. Optional for single-jurisdiction.",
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
      "id": "wp-5-5-transition-planning",
      "title": "Transition Plan Development",
      "description": "Development of the legal framework for transitioning workers from IC to employee status",
      "bucket_id": "phase-settlement-compliance",
      "phase_id": "phase-settlement-compliance",
      "position": 4,
      "status": "open",
      "in_scope": [
        "Design of the legal transition framework (reclassification mechanics)",
        "Determination of employment start date and seniority calculation methodology",
        "Analysis of acquired rights upon reclassification (continuity of service)",
        "Design of opt-out mechanism for workers who prefer self-employment (where legally possible)",
        "Assessment of tax and social security implications of transition",
        "Drafting of transition communications (legal review of worker notifications)",
        "Coordination with HR on transition logistics",
        "Development of FAQ and legal guidance for management",
        "Assessment of impact on existing commercial contracts with third parties"
      ],
      "out_of_scope": [
        "Operational transition project management",
        "Payroll system migration",
        "Worker communication campaigns",
        "Union/works council negotiation on transition terms",
        "Immigration status review for affected workers"
      ],
      "questions": [],
      "assumptions": "Transition of 500-50,000 workers, 1 jurisdiction, phased approach",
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
      "id": "wp-6-1-reclassification",
      "title": "Worker Reclassification Execution",
      "description": "Legal execution of the worker reclassification from IC to employee",
      "bucket_id": "phase-transition",
      "phase_id": "phase-transition",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Finalization and distribution of employment contracts",
        "Legal review of employment terms (working time, compensation, benefits, notice periods)",
        "Management of workers who object to reclassification or prefer IC status",
        "Handling of ongoing self-employment arrangements (genuine ICs who remain)",
        "Resolution of seniority and back-dating disputes",
        "Support for employment registration with social security authorities",
        "Coordination with payroll on first compliant payroll runs",
        "Resolution of outstanding individual claims during transition",
        "Documentation of reclassification for regulatory reporting"
      ],
      "out_of_scope": [
        "Individual contract negotiations with workers",
        "Immigration and work permit processing",
        "Redundancy process for positions not continued",
        "Pension scheme enrollment and administration",
        "Relocation or assignment changes"
      ],
      "questions": [],
      "assumptions": "Phased reclassification, 1 jurisdiction, template contracts approved",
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
      "id": "wp-6-2-social-security-regularization",
      "title": "Social Security Regularization",
      "description": "Resolution of historical social security obligations for the misclassification period",
      "bucket_id": "phase-transition",
      "phase_id": "phase-transition",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Calculation of back-contributions owed (employer + employee share)",
        "Negotiation with social security authority on settlement amount",
        "Structuring of payment plan for back-contributions",
        "Filing of corrected social security declarations",
        "Coordination with payroll on ongoing compliant contributions",
        "Resolution of worker-side contribution obligations (deductions, credits)",
        "Documentation for audit trail and regulatory compliance",
        "Monitoring of statute of limitations for residual claims"
      ],
      "out_of_scope": [
        "Actuarial valuation of pension liabilities",
        "Tax deductibility analysis of back-contributions",
        "Insolvency planning if back-contributions threaten solvency",
        "Cross-border social security coordination (posted workers)",
        "Criminal defense for social security fraud allegations"
      ],
      "questions": [],
      "assumptions": "Back-contribution period 3-5 years, 1 social security authority",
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
      "id": "wp-6-3-collective-framework",
      "title": "Collective Bargaining & Works Council Setup",
      "description": "Establishment of collective labour relations framework for reclassified workforce",
      "bucket_id": "phase-transition",
      "phase_id": "phase-transition",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Legal advice on works council formation process and employer obligations",
        "Preparation for works council elections (legal framework, timeline, neutrality obligations)",
        "Advice on information and consultation obligations during transition",
        "Assessment of applicable collective bargaining agreements (CBAs)",
        "Advice on union recognition and access rights",
        "Drafting of works agreements (Betriebsvereinbarungen) on key topics",
        "Advice on algorithmic management consultation obligations",
        "Establishment of grievance and dispute resolution mechanisms"
      ],
      "out_of_scope": [
        "Works council election management",
        "Collective bargaining negotiation (union-side or employer-side)",
        "Industrial action response",
        "European Works Council establishment",
        "Employer association membership advisory"
      ],
      "questions": [],
      "assumptions": "First-time works council formation, 500+ employees, no existing collective framework",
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
      "id": "wp-6-4-ongoing-monitoring",
      "title": "Ongoing Compliance Monitoring & Reporting",
      "description": "Continuous monitoring of employment law compliance and regulatory developments",
      "bucket_id": "phase-transition",
      "phase_id": "phase-transition",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Periodic compliance audit (quarterly or semi-annual)",
        "Monitoring of legislative and regulatory developments",
        "Monitoring of case law developments affecting platform workers",
        "Regulatory reporting obligations (inspectorate, social security)",
        "Annual compliance report for management and board",
        "Update of compliance program based on new developments",
        "Monitoring of EU Platform Work Directive transposition progress",
        "Advisory on emerging issues (AI Act enforcement, new case law)"
      ],
      "out_of_scope": [
        "Permanent in-house counsel secondment",
        "Continuous algorithm monitoring and auditing",
        "Whistleblower investigation management",
        "Annual employment law training delivery",
        "Regulatory relationship management"
      ],
      "questions": [],
      "assumptions": "Ongoing retainer, quarterly review cycle, 1 primary jurisdiction",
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

export const EMPLOYMENT_META = {
  name: "Employment Law: Worker Classification & Platform Compliance",
  description: "Standard process model for worker misclassification mandates. 6 phases, 25 work packages.",
  mandate_type: "employment" as const
};
