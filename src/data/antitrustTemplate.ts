/**
 * Antitrust / Competition Law - Standard Template Seed Data
 * 
 * Covers the full lifecycle of antitrust proceedings:
 * - Dawn Raid Response & Document Preservation
 * - Leniency Assessment & Application
 * - Internal Investigation & E-Discovery
 * - Authority Proceedings (SO Response, Oral Hearing, Access to File)
 * - Settlement / Commitments / Appeal
 * - Follow-on Damages Defense
 * - Compliance Program & No-Poach Remediation
 * 
 * Reference case: Glovo/Delivery Hero - EU Commission cartel fine (2025)
 * covering no-poach agreements, labour law intersection, multi-jurisdictional enforcement
 * 
 * Compatible with: matter_templates.phases JSONB, WorkPackageService, TemplateWorkflowBoard
 */

import { TemplateData } from '@/types/workpackage';

export const ANTITRUST_TEMPLATE: TemplateData = {
  "buckets": [
    {
      "id": "phase-intake-assessment",
      "title": "Engagement & Initial Assessment",
      "position": 0,
      "color": "bg-slate-100 border-slate-300"
    },
    {
      "id": "phase-investigation-response",
      "title": "Investigation & Dawn Raid Response",
      "position": 1,
      "color": "bg-red-100 border-red-300"
    },
    {
      "id": "phase-defense-strategy",
      "title": "Defense Strategy & Analysis",
      "position": 2,
      "color": "bg-amber-100 border-amber-300"
    },
    {
      "id": "phase-authority-proceedings",
      "title": "Authority Proceedings",
      "position": 3,
      "color": "bg-purple-100 border-purple-300"
    },
    {
      "id": "phase-settlement-decision",
      "title": "Settlement / Decision",
      "position": 4,
      "color": "bg-blue-100 border-blue-300"
    },
    {
      "id": "phase-post-decision",
      "title": "Post-Decision & Follow-on",
      "position": 5,
      "color": "bg-teal-100 border-teal-300"
    }
  ],
  "workPackages": [
    {
      "id": "wp-1-1-engagement",
      "title": "Engagement & Conflict Check",
      "description": "Engagement with antitrust-specific conflict check",
      "bucket_id": "phase-intake-assessment",
      "phase_id": "phase-intake-assessment",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Draft engagement letter / retainer agreement",
        "Enhanced conflict check (review representation of other cartel participants)",
        "KYC / Anti-Money-Laundering review",
        "Initial meeting and fact-gathering",
        "Define internal deal team (antitrust, litigation, employment law)",
        "Establish privilege strategy (Legal Professional Privilege)",
        "Agree on communication protocol (encrypted communications)"
      ],
      "out_of_scope": [
        "Representation of multiple cartel participants (generally excluded)",
        "Criminal defense for personal cartel liability",
        "Representation of whistleblowers / opposing leniency applicants",
        "PR and crisis communication advisory"
      ],
      "questions": [],
      "assumptions": "1 company, 1 cartel proceeding, no multiple representation",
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
      "id": "wp-1-2-preliminary-assessment",
      "title": "Preliminary Antitrust Assessment",
      "description": "Preliminary assessment of facts, legal basis and risk profile",
      "bucket_id": "phase-intake-assessment",
      "phase_id": "phase-intake-assessment",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Fact analysis based on available information",
        "Preliminary legal classification (Art. 101/102 TFEU, national competition laws)",
        "Identification of affected markets and competitors",
        "Preliminary risk assessment (fine exposure, damages exposure)",
        "Review of limitation periods and procedural deadlines",
        "Identification of parallel proceedings (EU, national, third countries)",
        "Preparation of preliminary action plan"
      ],
      "out_of_scope": [
        "Detailed economic market analysis",
        "Fine calculation / modelling",
        "Quantification of damages exposure",
        "Criminal risk analysis for individuals",
        "Analysis of third-country proceedings (USA, UK, Asia)"
      ],
      "questions": [],
      "assumptions": "Preliminary assessment based on available information, 1-2 jurisdictions",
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
      "id": "wp-1-3-leniency-assessment",
      "title": "Leniency Preliminary Assessment",
      "description": "Preliminary assessment of whether a leniency application is strategically advisable",
      "bucket_id": "phase-intake-assessment",
      "phase_id": "phase-intake-assessment",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Analysis of leniency programs (EU Commission, national authorities)",
        "Assessment of strategic advantages and disadvantages of an application",
        "Review of time urgency (marker, order of applicants)",
        "Assessment of cooperation requirements and obligations",
        "Analysis of impact on follow-on damages",
        "Preliminary recommendation (leniency yes/no/later)"
      ],
      "out_of_scope": [
        "Formal leniency application filing (separate WP in Phase 2)",
        "Negotiation with multiple authorities simultaneously",
        "Coordination of international leniency applications (multi-jurisdictional)",
        "Analysis of criminal immunity"
      ],
      "questions": [],
      "assumptions": "Assessment for 1-2 jurisdictions (EU + 1 national). Optional where defense is obvious.",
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
      "id": "wp-1-4-document-preservation",
      "title": "Document Preservation & Litigation Hold",
      "description": "Ensuring document preservation and destruction stop",
      "bucket_id": "phase-intake-assessment",
      "phase_id": "phase-intake-assessment",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Draft and issue Litigation Hold / Document Preservation Notice",
        "Define preservation scope (time period, persons, data sources)",
        "Advise on securing electronic data (emails, messenger, cloud)",
        "Identify relevant custodians (key persons)",
        "Review existing document management and deletion policies",
        "Advise on privilege-protected documents"
      ],
      "out_of_scope": [
        "Technical forensics and data backup (by IT forensics provider)",
        "Set up e-discovery platform",
        "Physical securing of documents at multiple locations",
        "Securing data in third countries"
      ],
      "questions": [],
      "assumptions": "1 jurisdiction, 5-20 custodians, standard IT infrastructure",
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
      "id": "wp-2-1-dawn-raid",
      "title": "Dawn Raid Response & On-Site Support",
      "description": "Immediate support during searches by competition authorities",
      "bucket_id": "phase-investigation-response",
      "phase_id": "phase-investigation-response",
      "position": 0,
      "status": "open",
      "in_scope": [
        "24/7 availability for dawn raid hotline",
        "Immediate dispatch of lawyers to search location",
        "On-site accompaniment of search (EU Commission, national authority, prosecutor)",
        "Review of search warrants and powers",
        "Ensure preservation of legal professional privilege (LPP)",
        "Documentation of all seized / copied documents",
        "Objection to excessive search measures",
        "On-site training of employees (rights and obligations)",
        "Post-search debriefing and preparation of search protocol"
      ],
      "out_of_scope": [
        "Accompanying parallel searches at multiple locations simultaneously",
        "Accompanying searches in other jurisdictions",
        "Criminal defense in case of simultaneous arrest of employees",
        "IT forensic data backup",
        "Media advisory and press releases"
      ],
      "questions": [],
      "assumptions": "1 location, EU Commission or national authority, no parallel locations. Dawn Raid Response is always in scope for antitrust matters.",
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
      "id": "wp-2-2-leniency-application",
      "title": "Leniency Application",
      "description": "Formal application filing and ongoing cooperation with the authority",
      "bucket_id": "phase-investigation-response",
      "phase_id": "phase-investigation-response",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Preparation and filing of leniency application (marker or full application)",
        "Drafting of leniency statement (Corporate Statement)",
        "Compilation of supporting evidence",
        "Ongoing cooperation with the authority (supplementary information)",
        "Review and clearance of all information submitted to the authority",
        "Advise on cooperation obligations and their limits",
        "Monitoring of leniency status and application sequence"
      ],
      "out_of_scope": [
        "Multi-jurisdictional leniency coordination (multiple authorities simultaneously)",
        "Leniency application in criminal proceedings",
        "Negotiation of immunity for individuals",
        "Advisory on leniency programs in third countries (US DOJ, UK CMA)"
      ],
      "questions": [],
      "assumptions": "1 authority (EU Commission or national authority), full application. Optional - only where leniency strategy is pursued.",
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
      "id": "wp-2-3-internal-investigation",
      "title": "Internal Investigation",
      "description": "Systematic internal fact-finding investigation",
      "bucket_id": "phase-investigation-response",
      "phase_id": "phase-investigation-response",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Planning and scoping of internal investigation",
        "Document review and e-discovery (keyword search, relevance review)",
        "Employee interviews (questioning of relevant persons)",
        "Privilege review (filtering of legally privileged documents)",
        "Chronological fact reconstruction",
        "Identification of incriminating and exculpatory evidence",
        "Preparation of investigation report (privileged)",
        "Recommendations for immediate remedial measures"
      ],
      "out_of_scope": [
        "IT forensic investigation (by IT forensics provider)",
        "E-discovery platform and Technology Assisted Review (TAR)",
        "Interviewing former employees",
        "Investigation in other jurisdictions with local counsel",
        "Criminal defense for individual employees (conflict of interest)"
      ],
      "questions": [],
      "assumptions": "10-30 custodians, 50,000-200,000 documents for review, 10-20 interviews",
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
      "id": "wp-2-4-authority-cooperation",
      "title": "Authority Cooperation & Requests for Information",
      "description": "Responding to formal Requests for Information (RFI) from the competition authority",
      "bucket_id": "phase-investigation-response",
      "phase_id": "phase-investigation-response",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Review and analysis of incoming Requests for Information",
        "Coordinate internal information gathering",
        "Legal review of responses for accuracy and completeness",
        "Review for privilege-protected information",
        "Deadline monitoring and extension requests",
        "Advise on scope of duty to provide information (privilege against self-incrimination)",
        "Review of admissibility of individual questions"
      ],
      "out_of_scope": [
        "Direct communication with the authority without legal review",
        "Responding to requests for information from third countries",
        "Parallel proceedings: coordination with criminal prosecution authorities",
        "Sector inquiries and market investigations (separate engagement)"
      ],
      "questions": [],
      "assumptions": "2-5 requests for information, response deadlines 3-6 weeks each",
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
      "id": "wp-3-1-legal-analysis",
      "title": "Detailed Legal Analysis",
      "description": "In-depth legal review of the cartel infringement and defense lines",
      "bucket_id": "phase-defense-strategy",
      "phase_id": "phase-defense-strategy",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Detailed analysis of the cartel infringement (Art. 101 TFEU / national competition law)",
        "Review of applicability of block exemption regulations",
        "Analysis of constituent elements (agreement, concerted practice, decision)",
        "Review of no-poach / wage-fixing as cartel infringement (recent case law)",
        "Identification and elaboration of defense lines",
        "Review of justification grounds and efficiency defenses",
        "Analysis of evidence (incriminating and exculpatory)",
        "Comparative analysis of case law and precedents"
      ],
      "out_of_scope": [
        "Economic expert opinions on market definition (by economists)",
        "Quantitative analysis of competitive effects",
        "Review of abuse-of-dominance proceedings (Art. 102 TFEU) in parallel",
        "Analysis of foreign competition law infringements"
      ],
      "questions": [],
      "assumptions": "1 cartel infringement, EU or national competition law, no parallel abuse cases",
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
      "id": "wp-3-2-fine-assessment",
      "title": "Fine Risk Assessment",
      "description": "Detailed calculation and modelling of the expected fine",
      "bucket_id": "phase-defense-strategy",
      "phase_id": "phase-defense-strategy",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Fine calculation under EU Fining Guidelines (2006) or national fining guidelines",
        "Determination of relevant turnover (Affected Commerce)",
        "Analysis of gravity factors and duration of infringement",
        "Review of aggravating and mitigating circumstances",
        "Analysis of possible fine reductions (leniency, settlement, cooperation)",
        "Consideration of inability to pay",
        "Best-case / worst-case / base-case scenarios",
        "Comparison with fines in comparable cases"
      ],
      "out_of_scope": [
        "Economic turnover calculation and market definition (by economists)",
        "Review of personal fine liability of directors",
        "Analysis of fines in third countries (USA, UK, Asia)",
        "Financial impact assessment at corporate level"
      ],
      "questions": [],
      "assumptions": "EU Fining Guidelines or national authority, 1 proceeding",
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
      "id": "wp-3-3-damages-exposure",
      "title": "Damages Exposure Analysis",
      "description": "Assessment of follow-on damages risk",
      "bucket_id": "phase-defense-strategy",
      "phase_id": "phase-defense-strategy",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Analysis of damages exposure (EU Antitrust Damages Directive)",
        "Identification of potential claimants (customers, competitors, employees)",
        "Review of passing-on defense",
        "Preliminary damages estimation (overcharge analysis)",
        "Analysis of limitation periods for follow-on claims",
        "Review of joint and several liability",
        "Assessment of impact of leniency on follow-on claims",
        "Recommendation on damages minimization strategy"
      ],
      "out_of_scope": [
        "Economic damages expert opinion (by economists)",
        "Detailed passing-on analysis",
        "Analysis of class action risks in EU member states",
        "Review of US treble damages exposure",
        "Insurance coverage review for cartel damages"
      ],
      "questions": [],
      "assumptions": "EU law, potential follow-on claims in 1-2 jurisdictions",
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
      "id": "wp-3-4-defense-strategy",
      "title": "Defense Strategy & Position Paper",
      "description": "Development of overall defense strategy and preparation of position paper",
      "bucket_id": "phase-defense-strategy",
      "phase_id": "phase-defense-strategy",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Development of overall defense strategy",
        "Drafting of defense brief / position paper (Statement of Objections Response)",
        "Argumentative preparation of defense lines",
        "Preparation for oral hearing",
        "Coordination with economic advisors for economic submission",
        "Alignment of defense strategy across jurisdictions",
        "Consideration of impact on parallel proceedings"
      ],
      "out_of_scope": [
        "Preparation of economic expert opinions (by economists)",
        "Ghostwriting of management declarations",
        "Coordination with more than 2 additional jurisdictions",
        "Lobbying towards the authority",
        "PR strategy and media work"
      ],
      "questions": [],
      "assumptions": "1 proceeding before EU Commission or national authority, incl. hearing preparation",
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
      "id": "wp-4-1-statement-of-objections",
      "title": "Statement of Objections Response",
      "description": "Analysis and formal response to the Statement of Objections",
      "bucket_id": "phase-authority-proceedings",
      "phase_id": "phase-authority-proceedings",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Detailed analysis of the Statement of Objections (SO)",
        "Review of evidence and evidentiary value of individual documents",
        "Request and review access to file",
        "Drafting of formal reply (Reply to SO)",
        "Preparation and attendance at oral hearing",
        "Filing of supplementary submissions",
        "Review of compliance with procedural rights (Right of Defence)"
      ],
      "out_of_scope": [
        "Preparation of parallel replies in other jurisdictions",
        "Economic counter-expert opinions (by economists)",
        "Witness preparation for oral hearing",
        "Involvement of Hearing Officer"
      ],
      "questions": [],
      "assumptions": "EU Commission or national authority, 1 SO, formal reply + oral hearing",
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
      "id": "wp-4-2-access-to-file",
      "title": "Access to File & Evidence Review",
      "description": "Review of the case file and examination of evidence",
      "bucket_id": "phase-authority-proceedings",
      "phase_id": "phase-authority-proceedings",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Request and conduct access to file",
        "Systematic review of the case file",
        "Identification of exculpatory evidence",
        "Review of admissibility of individual pieces of evidence",
        "Identification of privilege violations in the file",
        "Review of completeness of the file",
        "Preparation of evidence matrix (incriminating/exculpatory)"
      ],
      "out_of_scope": [
        "Forensic analysis of individual documents",
        "E-discovery and Technology Assisted Review of the file",
        "Translation of foreign-language documents",
        "Engagement of external experts for document analysis"
      ],
      "questions": [],
      "assumptions": "Access to file at EU Commission or national authority, digital file",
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
      "id": "wp-4-3-interim-measures",
      "title": "Interim Measures & Commitments",
      "description": "Advisory on and defense against interim measures",
      "bucket_id": "phase-authority-proceedings",
      "phase_id": "phase-authority-proceedings",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Analysis and defense against interim measures by the authority",
        "Review of conditions for commitment decisions",
        "Drafting and negotiation of commitments",
        "Monitoring compliance with commitments",
        "Advisory on behavioral remedies and their practical implementation"
      ],
      "out_of_scope": [
        "Seeking own interim measures against competitors",
        "Implementation of operational compliance measures",
        "Monitoring by external trustee",
        "Long-term behavioral remedy compliance (separate engagement)"
      ],
      "questions": [],
      "assumptions": "1 proceeding, commitments as alternative to decision. Optional.",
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
      "id": "wp-4-4-multi-jurisdictional",
      "title": "Multi-Jurisdictional Coordination",
      "description": "Coordination of parallel proceedings across multiple jurisdictions",
      "bucket_id": "phase-authority-proceedings",
      "phase_id": "phase-authority-proceedings",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Coordination with local counsel in other EU member states",
        "Alignment of defense strategy across jurisdictions",
        "Consistency check of submissions to different authorities",
        "Review of information sharing between authorities (ECN cooperation)",
        "Advisory on ne bis in idem principle",
        "Deadline monitoring across all jurisdictions"
      ],
      "out_of_scope": [
        "Direct representation before foreign authorities",
        "Coordination with US DOJ / FTC",
        "Coordination with UK CMA / Asian authorities",
        "International leniency coordination"
      ],
      "questions": [],
      "assumptions": "2-3 EU jurisdictions. Optional for purely national proceedings.",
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
      "id": "wp-5-1-settlement",
      "title": "Settlement Negotiation",
      "description": "Negotiation of a consensual resolution of proceedings",
      "bucket_id": "phase-settlement-decision",
      "phase_id": "phase-settlement-decision",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Analysis of settlement options (EU Settlement Procedure, national settlement)",
        "Advisory on strategic trade-off: settlement vs. full proceedings",
        "Negotiation with the authority on settlement terms",
        "Fine negotiation and reduction negotiation (10% EU settlement discount)",
        "Review and negotiation of factual findings",
        "Drafting of settlement submission",
        "Alignment of settlement statement with defense strategy"
      ],
      "out_of_scope": [
        "Settlement in multiple jurisdictions simultaneously",
        "Hybrid settlement (partial settlement, partial full proceedings)",
        "Negotiation on leniency + settlement cumulation",
        "Economic negotiation on relevant turnover"
      ],
      "questions": [],
      "assumptions": "EU Settlement Procedure or national settlement, 1 proceeding",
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
      "id": "wp-5-2-decision-analysis",
      "title": "Decision Analysis & Fine Review",
      "description": "Analysis of the authority's decision and review of the fine notice",
      "bucket_id": "phase-settlement-decision",
      "phase_id": "phase-settlement-decision",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Detailed analysis of the authority's decision",
        "Review of fine calculation for errors",
        "Analysis of factual findings for accuracy",
        "Review of compliance with procedural rights",
        "Review of limitation and jurisdiction",
        "Assessment of binding effect for follow-on claims",
        "Recommendation: acceptance or challenge"
      ],
      "out_of_scope": [
        "Economic review of fine calculation",
        "Analysis of impact on parallel proceedings",
        "Review of state liability claims for procedural errors"
      ],
      "questions": [],
      "assumptions": "1 decision, EU Commission or national authority",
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
      "id": "wp-5-3-appeal",
      "title": "Appeal / Challenge",
      "description": "Filing and substantiation of legal remedies against the decision",
      "bucket_id": "phase-settlement-decision",
      "phase_id": "phase-settlement-decision",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Strategic assessment of prospects of success of a challenge",
        "Drafting and filing of annulment action (General Court) or appeal (national court)",
        "Draft statement of grounds",
        "Application for suspensory effect / suspension of fine",
        "Preparation and attendance at oral hearing",
        "Reply to authority's / Commission's response",
        "Monitoring of case law developments"
      ],
      "out_of_scope": [
        "Appeal on points of law to CJEU / Supreme Court",
        "Parallel legal remedies in other jurisdictions",
        "Constitutional complaint",
        "Preliminary reference to CJEU"
      ],
      "questions": [],
      "assumptions": "Annulment action before General Court or appeal before national court, 1 instance. Optional.",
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
      "id": "wp-6-1-follow-on-defense",
      "title": "Follow-on Damages Defense",
      "description": "Defense against damages claims by injured third parties",
      "bucket_id": "phase-post-decision",
      "phase_id": "phase-post-decision",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Review and assessment of incoming damages claims",
        "Drafting of statement of defense (follow-on damages defense)",
        "Analysis and assertion of passing-on defense",
        "Challenging quantum of damages and causation",
        "Review of binding effect of authority's decision",
        "Advisory on joint and several liability and contribution claims",
        "Coordination with other cartel participants (contribution claims)",
        "Preparation for disclosure requests"
      ],
      "out_of_scope": [
        "Economic counter-expert opinion on quantum of damages",
        "Defense in class actions / representative proceedings",
        "Defense before foreign courts",
        "Mediation or arbitration proceedings",
        "Insurance coverage litigation"
      ],
      "questions": [],
      "assumptions": "1-3 follow-on claims in 1-2 jurisdictions. Optional - dependent on buyer claims.",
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
      "id": "wp-6-2-compliance-program",
      "title": "Antitrust Compliance Program",
      "description": "Design or overhaul of the antitrust compliance program",
      "bucket_id": "phase-post-decision",
      "phase_id": "phase-post-decision",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Assessment of existing compliance program",
        "Risk assessment (identify antitrust risk areas)",
        "Draft / revise antitrust compliance policy",
        "Draft code of conduct supplements (no-poach, information exchange)",
        "Develop training concept (management and employees)",
        "Conduct compliance training sessions",
        "Set up whistleblower system / hotline",
        "Monitoring and audit concept",
        "Documentation for potential fine mitigation"
      ],
      "out_of_scope": [
        "Operational implementation of compliance management system",
        "IT implementation (compliance software, monitoring tools)",
        "Ongoing compliance monitoring (retainer basis)",
        "Certification of compliance program",
        "Training at foreign locations"
      ],
      "questions": [],
      "assumptions": "Mid-sized company, 1 jurisdiction, 3-5 risk areas",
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
      "id": "wp-6-3-regulatory-reporting",
      "title": "Regulatory Reporting & Fine Payment",
      "description": "Handling of fine payment and regulatory post-decision obligations",
      "bucket_id": "phase-post-decision",
      "phase_id": "phase-post-decision",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Advisory on fine payment modalities and deadlines",
        "Review of installment payment or bank guarantee",
        "Advisory on tax deductibility of the fine",
        "Fulfillment of reporting and notification obligations",
        "Monitoring of compliance with conditions",
        "Coordination with auditors for financial reporting"
      ],
      "out_of_scope": [
        "Detailed tax advisory on fine treatment",
        "Negotiation of payment facilities",
        "Insolvency advisory in case of inability to pay",
        "Corporate liability claims against directors"
      ],
      "questions": [],
      "assumptions": "1 fine, 1 jurisdiction",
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
      "id": "wp-6-4-no-poach-remediation",
      "title": "No-Poach / Labour Market Remediation",
      "description": "Specific measures for no-poach/wage-fixing cartel proceedings",
      "bucket_id": "phase-post-decision",
      "phase_id": "phase-post-decision",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Analysis of employment law implications of the cartel infringement",
        "Advisory on termination of no-poach agreements",
        "Review of damages claims by affected employees",
        "Advisory on adjustment of salary structures and recruiting practices",
        "Coordination between antitrust and employment law",
        "Compliance training on no-poach / wage-fixing",
        "Documentation of remediation for the authority"
      ],
      "out_of_scope": [
        "Defending individual employment law claims",
        "Collective bargaining negotiations with trade unions",
        "Implementing salary adjustment programs",
        "Negotiating damages payments to employees",
        "Labour market economic expert opinions"
      ],
      "questions": [],
      "assumptions": "No-poach/wage-fixing as part of cartel infringement (cf. Glovo case). Optional.",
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

export const ANTITRUST_META = {
  name: "Antitrust / Competition Law (Standard)",
  description: "Standard process model for antitrust matters. 6 phases, 23 work packages.",
  mandate_type: "compliance" as const
};
