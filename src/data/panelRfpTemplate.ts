/**
 * Law Firm Panel RFP: 3-Tier Selection Template
 *
 * PRODUCTION FORMAT: Questions as Question[] objects with proper types.
 *
 * Question types (matching src/types/workpackage.ts):
 * - type: "text" = Free text response (Textarea)
 * - type: "checkbox" = Yes/No confirmation (single Checkbox)
 * - type: "multiple_choice" = Select from options (RadioGroup)
 *
 * document_upload_enabled: boolean = Buyer opt-in flag allowing bidder
 * to upload files alongside their answer. Works with any question type.
 *
 * 9 sections (phases), 35 work packages, 267 questions
 * text: 214 | checkbox: 53 | with document upload: 26
 *
 * Sources: Barclays Global Legal Panel Review, CLOC Panel RFP Template,
 * Comprehensive RFP Questionnaire V3 (356-question master database)
 */

import { TemplateData } from '@/types/workpackage';

export const PANEL_RFP_TEMPLATE: TemplateData = {
  "buckets": [
    {
      "id": "phase-firm-profile",
      "title": "Firm Profile & General Information",
      "position": 0,
      "color": "bg-slate-100 border-slate-300"
    },
    {
      "id": "phase-expertise-coverage",
      "title": "Legal Expertise & Coverage",
      "position": 1,
      "color": "bg-emerald-100 border-emerald-300"
    },
    {
      "id": "phase-team-staffing",
      "title": "Team, Staffing & Resourcing",
      "position": 2,
      "color": "bg-amber-100 border-amber-300"
    },
    {
      "id": "phase-service-delivery",
      "title": "Service Delivery & Operations",
      "position": 3,
      "color": "bg-purple-100 border-purple-300"
    },
    {
      "id": "phase-technology-innovation",
      "title": "Technology & Innovation",
      "position": 4,
      "color": "bg-blue-100 border-blue-300"
    },
    {
      "id": "phase-pricing-commercials",
      "title": "Pricing & Commercials",
      "position": 5,
      "color": "bg-orange-100 border-orange-300"
    },
    {
      "id": "phase-value-added",
      "title": "Value-Added Services & Training",
      "position": 6,
      "color": "bg-teal-100 border-teal-300"
    },
    {
      "id": "phase-citizenship-esg",
      "title": "Corporate Citizenship & ESG",
      "position": 7,
      "color": "bg-pink-100 border-pink-300"
    },
    {
      "id": "phase-compliance-contractual",
      "title": "Compliance & Contractual",
      "position": 8,
      "color": "bg-gray-100 border-gray-300"
    }
  ],
  "workPackages": [
    {
      "id": "wp-1-1-firm-overview",
      "title": "Firm Overview & Organization",
      "description": "General information about the firm, its structure, leadership, history, and strategic direction",
      "bucket_id": "phase-firm-profile",
      "phase_id": "phase-firm-profile",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Firm identity and registration details",
        "Leadership and organizational structure",
        "Firm strategy and future direction",
        "Significant organizational changes",
        "Motivation and strategic fit with CLIENT"
      ],
      "out_of_scope": [
        "Detailed partner biographies (covered in Team section)",
        "Financial information (separate WP)",
        "Practice area details (covered in Expertise section)"
      ],
      "questions": [
        {
          "id": "q_panel_001",
          "text": "Please provide your firm's registered legal name, headquarters address, and website.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_002",
          "text": "Please provide the name, title, seniority, email address, and phone number of the primary contact person for this RFP.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_003",
          "text": "How long has your firm been in business? Please state the year of founding.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_004",
          "text": "Please provide names, positions, and roles of key personnel including firm leadership, managing partners, and board/committee members.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_005",
          "text": "Please provide your firm's current organization chart.",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        },
        {
          "id": "q_panel_006",
          "text": "Please provide a table showing your total headcount broken down by: Partners, Associates/Solicitors, Other Fee-Earners, Professional Support Staff, Business Services Staff - per region/office.",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        },
        {
          "id": "q_panel_007",
          "text": "Please describe your firm's partnership/business strategy for the next three years.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_008",
          "text": "Please describe any significant planned or in-progress changes within your organization (mergers, acquisitions, restructurings, leadership changes, office openings/closures).",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_009",
          "text": "Please describe your motivation for submitting a proposal to this RFP and why you believe your firm is the right partner for CLIENT.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers. Responses should reflect the firm as a whole, not individual offices.",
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
      "id": "wp-1-2-financials",
      "title": "Financial Information & Stability",
      "description": "Revenue data, financial stability indicators, and growth trajectory",
      "bucket_id": "phase-firm-profile",
      "phase_id": "phase-firm-profile",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Revenue data by region, practice area, and industry",
        "Financial stability and growth trajectory",
        "Impact of organizational changes on financial position"
      ],
      "out_of_scope": [
        "Detailed profit and loss statements",
        "Partner compensation data",
        "Detailed balance sheet information"
      ],
      "questions": [
        {
          "id": "q_panel_010",
          "text": "Please provide total revenues billed in the last three financial years, broken down by region, practice area, and industry sector.",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        },
        {
          "id": "q_panel_011",
          "text": "Please provide total revenues billed year-to-date for the current financial year with the same breakdown.",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        },
        {
          "id": "q_panel_012",
          "text": "Please describe your firm's revenue growth trajectory and financial outlook for the next three years.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_013",
          "text": "Please identify any recent (last three years), current, or anticipated mergers, acquisitions, or other organizational changes that have or may affect your financial position or service delivery capability.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers. Financial data may be provided in the firm's reporting currency.",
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
      "id": "wp-1-3-insurance-bcp",
      "title": "Insurance & Business Continuity",
      "description": "Professional indemnity insurance, liability coverage, and business continuity planning",
      "bucket_id": "phase-firm-profile",
      "phase_id": "phase-firm-profile",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Professional indemnity insurance coverage details",
        "Liability structure across entities",
        "Business continuity and disaster recovery planning"
      ],
      "out_of_scope": [
        "Detailed insurance policy wording",
        "Cyber insurance details (covered in Technology section)"
      ],
      "questions": [
        {
          "id": "q_panel_014",
          "text": "Please describe your professional indemnity insurance, including: insurer(s), aggregate limit, per-claim limit, excess/deductible, and any caps on the value of a claim.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_015",
          "text": "Please describe your insurance and liability programme, outlining in particular the differences between partnership structures and limited liability entities.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_016",
          "text": "Please provide a copy of your current professional indemnity insurance certificate.",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        },
        {
          "id": "q_panel_017",
          "text": "Do you have a documented Business Continuity Plan for your business?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_018",
          "text": "If yes, please provide a summary or copy of your Business Continuity Plan.",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        },
        {
          "id": "q_panel_019",
          "text": "Please describe your firm's approach to business continuity and disaster recovery, including IT resilience, alternative working arrangements, and pandemic preparedness.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers. Insurance documentation must be current.",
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
      "id": "wp-1-4-conflicts-exclusivity",
      "title": "Conflicts of Interest & Exclusivity",
      "description": "Conflict management policies, competitor representation, and exclusivity proposals",
      "bucket_id": "phase-firm-profile",
      "phase_id": "phase-firm-profile",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Actual and potential conflicts disclosure",
        "Conflict management policy and procedures",
        "Competitor representation disclosure",
        "Regulatory investigations and proceedings",
        "Exclusivity and conflict mitigation proposals"
      ],
      "out_of_scope": [
        "Detailed conflict search results for specific matters",
        "Legal opinions on conflict resolution"
      ],
      "questions": [
        {
          "id": "q_panel_020",
          "text": "Are you aware of anything that would give rise to a conflict of interest were you to be selected for this panel?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_021",
          "text": "Does your firm have any conflicts of interest, either actual or perceived, in representing CLIENT or the industries in which CLIENT operates?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_022",
          "text": "Please identify any restrictions on your ability to act for CLIENT due to conflicts with other clients, restrictions on your licence to practise in a particular jurisdiction, or any issue affecting your firm which could reasonably reflect adversely on CLIENT's reputation.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_023",
          "text": "Please describe your internal policy and procedures with regards to conflict management, including how conflicts are identified, escalated, and resolved.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_024",
          "text": "Has your firm or any of its current partners, employees, contractors or agents been investigated, charged or convicted for any offence or been the subject of any regulatory investigation in the past five years?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_025",
          "text": "If yes, please provide brief details.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_026",
          "text": "Please indicate if you represented any of CLIENT's competitors during the last three years. If so, please describe the nature and extent of the representation.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_027",
          "text": "Please propose means to secure CLIENT's interest by not acting for CLIENT's direct competitors in matters that could create a conflict.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers. Full transparency required. Failure to disclose may result in disqualification.",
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
      "id": "wp-2-1-practice-areas",
      "title": "Practice Area Expertise & Case Studies",
      "description": "Depth and breadth of legal expertise across all relevant practice areas with supporting evidence",
      "bucket_id": "phase-expertise-coverage",
      "phase_id": "phase-expertise-coverage",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Practice area capability matrix with rankings",
        "Representative case studies per legal area",
        "Identification of strengths and gaps",
        "Client references",
        "Government and regulatory experience"
      ],
      "out_of_scope": [
        "Comprehensive matter lists",
        "Detailed engagement histories",
        "Fee information for referenced matters"
      ],
      "questions": [
        {
          "id": "q_panel_028",
          "text": "For each legal area specified in the RFP scope, please complete the Practice Area Capability Matrix indicating: number of partners and associates dedicated to the practice, key league table rankings (Chambers, Legal 500, IFLR, etc.), and your firm's distinctive capability or market position.",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        },
        {
          "id": "q_panel_029",
          "text": "For each legal area relevant to your proposal, please provide up to three representative case studies from work conducted in the last three years. Each case study should include: matter type, jurisdictions involved, approximate value/significance, your firm's role, team composition, and outcome.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_030",
          "text": "Please identify the legal areas where your firm is market-leading and those where you would typically subcontract, refer, or partner with another firm.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_031",
          "text": "We may seek at least two references from clients for whom you provide similar services. Please provide the reference details (name, title, organization, contact information) for three reference clients of comparable size and industry.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_032",
          "text": "Please describe any significant experience your firm has had representing or directly negotiating with government agencies or regulators relevant to CLIENT's industry.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers. Case studies may be anonymized where confidentiality requires. Minimum 3, maximum 5 legal areas for Tier 3; no limit for Tier 1 and 2.",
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
      "id": "wp-2-2-industry-experience",
      "title": "Industry Experience & Thought Leadership",
      "description": "Depth of knowledge in CLIENT's specific industry and ability to provide strategic sector insights",
      "bucket_id": "phase-expertise-coverage",
      "phase_id": "phase-expertise-coverage",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Industry sector expertise and client examples",
        "Forward-looking legal and regulatory analysis",
        "Thought leadership capability and examples"
      ],
      "out_of_scope": [
        "Generic marketing materials",
        "Non-industry-specific publications"
      ],
      "questions": [
        {
          "id": "q_panel_033",
          "text": "Please describe your firm's experience in CLIENT's industry sector. Include examples of sector-specific advisory, regulatory, transactional, and contentious work.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_034",
          "text": "Please provide a list of your top 5 clients in CLIENT's industry, including company name and brief description of services provided.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_035",
          "text": "Please summarize the top 3-5 key legal developments that will likely have an impact on CLIENT's business over the forthcoming panel period.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_036",
          "text": "Please summarize what you consider to be the key market, industry, and legal developments that will impact CLIENT's business and organization over the next 3-5 years.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_037",
          "text": "Please describe your understanding of the term 'Thought Leadership' and provide three examples where you have developed insights, research, or publications that have directly benefited clients in CLIENT's industry.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers. Industry experience is particularly important for Tier 1 and Tier 2 applicants.",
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
      "id": "wp-2-3-geographic-coverage",
      "title": "Geographic Coverage & Jurisdictions",
      "description": "Office network, alliance arrangements, language capability, and multi-jurisdictional coordination",
      "bucket_id": "phase-expertise-coverage",
      "phase_id": "phase-expertise-coverage",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Geographic coverage matrix (own offices, alliances, networks)",
        "Multi-jurisdictional coordination model",
        "Language capabilities",
        "Best-friend and referral network arrangements",
        "Quality assurance across jurisdictions"
      ],
      "out_of_scope": [
        "Detailed office profitability data",
        "Individual office headcount below partner level",
        "Network membership fee arrangements"
      ],
      "questions": [
        {
          "id": "q_panel_038",
          "text": "Please complete the Geographic Coverage Matrix, indicating for each jurisdiction whether coverage is provided through: O (Own office), A (Formal alliance/best-friend), N (Network membership), S (Subcontract to local counsel), X (No coverage). Include the number of qualified lawyers per office.",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        },
        {
          "id": "q_panel_039",
          "text": "For Tier 1 applicants: Describe how you coordinate multi-jurisdictional mandates. What is your model for ensuring consistency, quality control, and efficient project management across jurisdictions?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_040",
          "text": "For Tier 2 applicants: Describe your firm's depth of coverage within your proposed region. Identify any jurisdictional gaps and how you address them.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_041",
          "text": "For Tier 3 applicants: Describe why your firm offers the best local expertise in your jurisdiction. What distinguishes you from the local offices of international firms?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_042",
          "text": "Please provide a table showing your language capability: languages in which your firm can provide legal services at a professional level (drafting, negotiation, advocacy), with the number of qualified lawyers per language.",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        },
        {
          "id": "q_panel_043",
          "text": "In which jurisdictions do you use or expect to use other law firms or legal advisors to provide services to CLIENT on your behalf? Please identify these firms and explain the nature of the arrangement.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_044",
          "text": "Please detail any law firms that you would propose to partner with and the region/jurisdiction where you cannot deliver directly. Describe how these arrangements are managed and how quality is assured.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "Tier 1: minimum 5 countries across 3 continents. Tier 2: minimum 3 countries in region. Tier 3: single jurisdiction.",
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
      "id": "wp-2-4-differentiation",
      "title": "Differentiation & Market Position",
      "description": "What makes this firm uniquely qualified and how they position themselves competitively",
      "bucket_id": "phase-expertise-coverage",
      "phase_id": "phase-expertise-coverage",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Key differentiators from competitors",
        "Strategic alignment with CLIENT",
        "Client importance ranking and trajectory"
      ],
      "out_of_scope": [
        "Generic marketing materials",
        "Awards lists without context"
      ],
      "questions": [
        {
          "id": "q_panel_045",
          "text": "Please describe the characteristics of your firm that differentiate it from your competitors. Please specify your key differentiators in terms of service, expertise, delivery model, and client value.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_046",
          "text": "Demonstrate how you apply your experience both within and outside CLIENT's industry to deliver a leading proposition that is aligned with CLIENT's strategy and objectives.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_047",
          "text": "Where does CLIENT rank in terms of importance amongst all your clients and level of spend? Please provide actual ranking for the last 3 years (if applicable) or projected ranking.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_048",
          "text": "Based on your client strategy, where do you expect CLIENT to be ranked at the end of the panel term? Please provide any facts and plans that support this ambition.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers.",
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
      "id": "wp-3-1-key-account",
      "title": "Key Account Management & Relationship Team",
      "description": "Relationship management structure, client programme, governance, and service measurement",
      "bucket_id": "phase-team-staffing",
      "phase_id": "phase-team-staffing",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Relationship partner and team identification",
        "Key client programme inclusion and benefits",
        "Service measurement and quality evaluation",
        "Relationship governance model",
        "Periodic reporting and review commitment"
      ],
      "out_of_scope": [
        "Detailed CVs (provided in appendix)",
        "Internal firm management structure",
        "Partner compensation arrangements"
      ],
      "questions": [
        {
          "id": "q_panel_049",
          "text": "Please identify the proposed Client Relationship Partner who will serve as the single primary point of contact. Provide name, title, brief biography, and percentage of time dedicated to CLIENT.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_050",
          "text": "Please identify the full proposed client team that will handle the CLIENT account. Provide names, titles, roles, and brief biographies. Include both legal and non-legal team members.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_051",
          "text": "Please provide the name, title, and role description of the non-legal Key Account Manager or Client Relationship Executive dedicated to CLIENT. Leave blank if not applicable.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_052",
          "text": "Please provide the name and role description of the person dedicated to handling pricing and billing arrangements with clients. Leave blank if not applicable.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_053",
          "text": "Does your firm have a key client programme? Would CLIENT be included? If not, what are the requirements for inclusion?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_054",
          "text": "What are the specific benefits for CLIENT of being part of the key client programme?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_055",
          "text": "Please provide examples of how you manage the services you provide to similar global clients. What would you recommend to CLIENT as the optimal engagement model?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_056",
          "text": "Please describe your approach to measuring and evaluating the quality of service you provide your clients (e.g., matter-level feedback, periodic surveys, scorecards, NPS).",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_057",
          "text": "Are you willing to participate in semi-annual relationship review meetings at no cost to CLIENT?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_058",
          "text": "If yes, what would you recommend as the agenda, format, and attendees for these reviews?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_059",
          "text": "Are you willing to provide a relationship-level report on a periodic (e.g., quarterly or semi-annual) basis at no cost to CLIENT?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_060",
          "text": "Are you willing to participate in a CLIENT-organized law firm summit bringing together key firms with leaders throughout CLIENT's legal function?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_061",
          "text": "Do you provide a formal (electronic) relationship dashboard? If so, please provide details of metrics and KPIs tracked.",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_062",
          "text": "Explain how you will influence decisions within your firm's management team and broader partnership population (including international offices) to provide a superior service to CLIENT.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_063",
          "text": "Describe what governance measures and model you will implement to deliver a service of consistent quality and a common relationship management approach for all of CLIENT's businesses.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers. Tier 1 firms expected to provide dedicated non-legal KAM resource.",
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
      "id": "wp-3-2-staffing-leverage",
      "title": "Staffing Model & Leverage",
      "description": "How the firm staffs matters, manages leverage ratios, scales teams, and delegates work",
      "bucket_id": "phase-team-staffing",
      "phase_id": "phase-team-staffing",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Staffing methodology and tools",
        "Leverage ratios by work type",
        "Scaling capability for volume increases",
        "Delegation framework",
        "Response time commitments"
      ],
      "out_of_scope": [
        "Individual lawyer utilization rates",
        "Internal profitability metrics per matter"
      ],
      "questions": [
        {
          "id": "q_panel_064",
          "text": "Describe what mechanisms you have in place to ensure that teams are structured efficiently and operate in a dynamic manner, including being able to scale up and down efficiently (in terms of staffing levels and cost) to meet fluctuating demand and matter type.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_065",
          "text": "Please explain how your staffing ratios (partner-to-associate leverage) have changed over the past three years and what drove those changes.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_066",
          "text": "Please provide leverage ratios (average ratio between associates and partners) by major work types as defined in this RFP.",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        },
        {
          "id": "q_panel_067",
          "text": "Describe how you manage leverage to deliver a commercially focused approach to each CLIENT engagement with the right mix of lawyer experience.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_068",
          "text": "Please explain how you staff matters (including methodology and tools) and how you track who is handling CLIENT's work by matter and by seniority level.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_069",
          "text": "Please explain how you delegate work within a matter, including the role of partners, senior associates, junior associates, trainees, and paralegals.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_070",
          "text": "Please confirm the total number of associates/solicitors available to provide each work type by location.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_071",
          "text": "Should CLIENT wish to increase the volume of work instructed to your firm by 50-100%, how much notice would you require and how would you resource the increase?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_072",
          "text": "Please provide your firm's typical response time for new CLIENT assignments.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers. Tier 1 and 2 must demonstrate cross-office staffing capability.",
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
      "id": "wp-3-3-alternative-resourcing",
      "title": "Alternative Resourcing & Flexible Delivery",
      "description": "LPO, nearshore/offshore delivery, ALSP partnerships, subcontracting, and flexible staffing models",
      "bucket_id": "phase-team-staffing",
      "phase_id": "phase-team-staffing",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Alternative resourcing models (LPO, nearshore, offshore)",
        "Legal support centres and low-cost delivery hubs",
        "ALSP partnerships and subcontracting arrangements",
        "Third-party management and quality assurance",
        "Collaborative delivery with other providers"
      ],
      "out_of_scope": [
        "Detailed LPO vendor contracts",
        "Internal cost allocation models",
        "Profitability analysis of alternative delivery"
      ],
      "questions": [
        {
          "id": "q_panel_073",
          "text": "Does your firm currently offer Alternative Resourcing Models (nearshore/offshore centres, LPO, managed services, ALSP partnerships)?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_074",
          "text": "If yes, please describe the services offered, including: what specific legal services/processes are undertaken, how these are staffed (including PQE levels), how the work is supervised, and what financial cost savings are delivered.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_075",
          "text": "Does your firm have a Legal Support Centre, Knowledge Centre, or equivalent low-cost delivery hub? If yes, please provide up to three examples demonstrating how it has delivered value for clients.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_076",
          "text": "Does your firm use LPO capabilities (whether own or third-party) to provide greater efficiency and value for money? If yes, please describe the model and provide examples.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_077",
          "text": "Please explain how you incorporate low-cost resources into your delivery of legal services (e.g., nearshore or offshore delivery, paralegals, legal technologists).",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_078",
          "text": "If your alternative resources include Legal Project Managers, please provide three case studies demonstrating how they engaged with clients and the value delivered.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_079",
          "text": "Please provide details of any parts of your services that are subcontracted to other law firms or legal service providers, including scope and firms involved. Leave blank if no subcontracting.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_080",
          "text": "Will you subcontract any of the services provided to CLIENT to other law firms or legal advisors?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_081",
          "text": "Where you use other providers, do you require these firms or advisors to follow your anti-bribery and corruption policies, billing guidelines, and quality standards?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_082",
          "text": "If you manage third parties or sub-contractors, do you have a fully documented selection and approval process? Please describe.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_083",
          "text": "Please provide examples (including areas outside of litigation) of how you have collaborated with other legal service providers to deliver a more efficient and cost-effective outcome for clients.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers. Particularly important for Tier 1 and Tier 2 applicants.",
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
      "id": "wp-3-4-secondments",
      "title": "Secondments",
      "description": "Availability, pricing, terms, and capacity for lawyer secondments to CLIENT",
      "bucket_id": "phase-team-staffing",
      "phase_id": "phase-team-staffing",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Secondment availability and willingness",
        "Pricing by seniority level",
        "Minimum and maximum capacity",
        "Secondee selection and quality assurance",
        "Transition and knowledge transfer procedures"
      ],
      "out_of_scope": [
        "Individual secondee salary data",
        "Internal HR policies",
        "Detailed employment terms for secondees"
      ],
      "questions": [
        {
          "id": "q_panel_084",
          "text": "Is your firm willing and able to provide lawyer secondments to CLIENT's in-house legal team?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_085",
          "text": "Please provide a secondment pricing table showing annual cost by seniority level (Trainee, 0-2 PQE, 2-4 PQE, 4-6 PQE, 6-8 PQE, 8+ PQE, Of Counsel, Partner, Knowledge Management secondee).",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        },
        {
          "id": "q_panel_086",
          "text": "Please provide a brief explanation of the basis for your secondment pricing figures (e.g., employee cost plus overhead, opportunity cost, cost plus X% mark-up).",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_087",
          "text": "Please confirm the maximum number of secondees that you would be willing to provide in any panel year (annual full-time equivalent).",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_088",
          "text": "Please confirm the minimum number of secondees that you would be willing to commit to provide in any panel year (annual full-time equivalent).",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_089",
          "text": "Please describe the quality and experience level of the lawyers you would typically make available for secondments. How are secondees selected?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_090",
          "text": "Please describe your process for transitioning secondees, including handover procedures and knowledge transfer back to the firm at the end of the secondment.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "Tier 1 and Tier 2. Optional for Tier 3.",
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
      "id": "wp-4-1-legal-project-mgmt",
      "title": "Legal Project Management",
      "description": "LPM methodology, process maps, resource planning, tools, and dedicated PM personnel",
      "bucket_id": "phase-service-delivery",
      "phase_id": "phase-service-delivery",
      "position": 0,
      "status": "open",
      "in_scope": [
        "LPM methodology and frameworks",
        "Process maps for relevant matter types",
        "PM personnel and their roles",
        "Resource planning and budget tracking",
        "Reporting and real-time visibility tools",
        "PM improvement initiatives"
      ],
      "out_of_scope": [
        "Detailed internal PM training curricula",
        "PM software vendor contracts",
        "Internal PM audit reports"
      ],
      "questions": [
        {
          "id": "q_panel_091",
          "text": "Please describe your firm's legal project management (LPM) capabilities. Do you have a formal LPM methodology? What frameworks do you use (e.g., Agile, Lean, Six Sigma, PRINCE2)?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_092",
          "text": "Detail how, when, and where your firm utilizes project management, including the use of tools such as decision trees, after-action reviews, process maps, and checklists.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_093",
          "text": "Explain how your firm's LPM practices fit into the workflow of the lawyers handling CLIENT's matters.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_094",
          "text": "Summarize the respective roles of lawyers and other professionals (e.g., dedicated project managers, legal operations staff) in PM as it applies to CLIENT's matters.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_095",
          "text": "Identify firm personnel whose primary function is project management, explain their roles, and indicate when and why they are assigned to client matters.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_096",
          "text": "Provide copies of all existing process maps for the matter types you propose to handle for CLIENT, as well as maps for internal processes that affect CLIENT's matters.",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        },
        {
          "id": "q_panel_097",
          "text": "Describe how your firm plans, budgets, and allocates resources to client matters and then tracks performance against the plan.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_098",
          "text": "List the technology tools your firm uses to manage and track CLIENT's matters. Provide the standard reports from those tools.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_099",
          "text": "Describe your reporting capabilities with a specific emphasis on tools that provide CLIENT with real-time visibility into matter progress, budget status, and key milestones.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_100",
          "text": "Outline firm projects currently in progress to improve PM or the utilization of PM within the firm.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_101",
          "text": "Describe PM-related projects that your firm has done for other clients that could be used as models for a PM project that would benefit CLIENT.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers. Tier 1 firms expected to demonstrate dedicated LPM personnel and formal methodology.",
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
      "id": "wp-4-2-quality-management",
      "title": "Quality Management & Assurance",
      "description": "Quality assurance protocols, client satisfaction measurement, peer review, and checklists",
      "bucket_id": "phase-service-delivery",
      "phase_id": "phase-service-delivery",
      "position": 1,
      "status": "open",
      "in_scope": [
        "QA processes and certifications",
        "Checklists and peer review protocols",
        "Client satisfaction measurement",
        "Document review procedures",
        "Feedback and improvement mechanisms"
      ],
      "out_of_scope": [
        "Internal audit reports",
        "Individual matter quality assessments",
        "Detailed survey results for other clients"
      ],
      "questions": [
        {
          "id": "q_panel_102",
          "text": "Please provide details of your quality assurance processes and, if applicable, any awards or formal third-party recognition of quality (e.g., ISO 9001, Lexcel, legal quality marks).",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_103",
          "text": "Detail your quality control/assurance protocols, including checklists, peer review processes, and supervisory procedures.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_104",
          "text": "Provide copies of checklists that are used on client matters and an explanation of when, where, and by whom they are applied.",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        },
        {
          "id": "q_panel_105",
          "text": "Identify procedures and software tools that are used to review documents prior to finalization.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_106",
          "text": "Does your firm conduct client satisfaction surveys, scorecarding, or periodic reviews to ensure client satisfaction?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_107",
          "text": "If yes, please describe your commitment to and experience with these activities, including frequency and how results are acted upon.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_108",
          "text": "Please describe your customer satisfaction programme and how feedback is systematically collected, analysed, and used to improve service delivery.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers.",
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
      "id": "wp-4-3-risk-management",
      "title": "Risk Management & Horizon Scanning",
      "description": "Legal risk mitigation capabilities, horizon scanning models, and proactive risk advisory",
      "bucket_id": "phase-service-delivery",
      "phase_id": "phase-service-delivery",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Proactive risk mitigation approach",
        "Legal risk horizon scanning capability",
        "Risk management tools and technology",
        "Balancing cost efficiency with risk management"
      ],
      "out_of_scope": [
        "Detailed risk assessments for specific matters",
        "Internal risk committee documentation"
      ],
      "questions": [
        {
          "id": "q_panel_109",
          "text": "Please describe your approach to helping clients proactively mitigate and manage legal risk, including any innovative approaches or tools.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_110",
          "text": "Can you describe how you could help CLIENT develop a Legal Risk Horizon Scanning Model, including how you have worked with other clients in this area?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_111",
          "text": "What tools or technology can you recommend to be used on a global basis to identify and manage legal risks?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_112",
          "text": "Have you developed any proprietary tools or frameworks that can assist clients in identifying and managing legal risks? If yes, please describe.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_113",
          "text": "The Group is focused on ensuring the cost of legal advice is kept to a minimum without increasing the risks to which the organization is exposed. Please describe how you would address this balance.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers. Particularly important for Tier 1.",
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
      "id": "wp-4-4-ediscovery",
      "title": "e-Discovery Capabilities",
      "description": "e-Discovery vendors, in-house capabilities, review capacity, TAR/AI tools, and scalability",
      "bucket_id": "phase-service-delivery",
      "phase_id": "phase-service-delivery",
      "position": 3,
      "status": "open",
      "in_scope": [
        "e-Discovery vendor relationships",
        "In-house review capabilities and capacity",
        "TAR/predictive coding experience",
        "Scalability and surge capacity",
        "Language review capabilities",
        "Training and quality of reviewers"
      ],
      "out_of_scope": [
        "Vendor contract terms",
        "Individual reviewer CVs",
        "Detailed pricing for e-Discovery services"
      ],
      "questions": [
        {
          "id": "q_panel_114",
          "text": "Please specify which e-Discovery vendors you currently work with. Highlight which vendors you have the best relationship with and why.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_115",
          "text": "Please outline your in-house capabilities in relation to document review services.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_116",
          "text": "Please provide two case studies within the last three years demonstrating your e-Discovery capabilities for matters of significant scale.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_117",
          "text": "Please list your overall physical review seat capacity for the relevant regions.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_118",
          "text": "Please indicate your language review capabilities (languages available, number of reviewers per language).",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        },
        {
          "id": "q_panel_119",
          "text": "Please provide details of the experience and minimum qualifications of your document reviewers.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_120",
          "text": "Please provide details of the training your document reviewers receive and the frequency of that training.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_121",
          "text": "For a very large scale review, what would be your typical lead time to scale up your team? Please include where and how you would source the team.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_122",
          "text": "Please describe how you partner and work collaboratively with other parties (e.g., internal counsel, technology platform providers) on e-Discovery projects.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "Tier 1 and Tier 2 with litigation/investigations capability. Optional for Tier 3.",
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
      "id": "wp-5-1-technology-platforms",
      "title": "Technology Platforms & Tools",
      "description": "Matter management, document management, budget tools, client portals, and security",
      "bucket_id": "phase-technology-innovation",
      "phase_id": "phase-technology-innovation",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Matter management and tracking technology",
        "Document management systems",
        "Budget management and financial tools",
        "Client portals and dashboards",
        "Data security technology"
      ],
      "out_of_scope": [
        "Detailed IT architecture diagrams",
        "Vendor contract terms",
        "Internal IT budget allocations"
      ],
      "questions": [
        {
          "id": "q_panel_123",
          "text": "Please describe in detail how your firm uses technology to deliver legal services to clients. Provide specific examples.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_124",
          "text": "What technology solutions does your firm use to lower costs for clients (e.g., billing automation, research tools, document management, workflow automation)?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_125",
          "text": "What type of budget management tools are deployed within the firm?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_126",
          "text": "What technology solutions does your firm use to track, manage, and report on matters?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_127",
          "text": "Please provide details of any technology that is being used to help clients improve efficient legal processes and service delivery.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_128",
          "text": "Please provide details of any client portal or extranet that provides clients with real-time visibility into their matters, budgets, and documents.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_129",
          "text": "Please describe the online dashboard your firm provides for matter-related and client-related KPIs, including metrics tracked and access model. Leave blank if not available.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_130",
          "text": "What technology solutions does your firm use to safeguard and ensure the confidentiality of client data?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_131",
          "text": "Please provide details of any additional technological capabilities and how they will support the provision of services to CLIENT.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers.",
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
      "id": "wp-5-2-ai-innovation",
      "title": "AI, Automation & Innovation",
      "description": "GenAI tools, machine learning applications, innovation programmes, and future-facing capabilities",
      "bucket_id": "phase-technology-innovation",
      "phase_id": "phase-technology-innovation",
      "position": 1,
      "status": "open",
      "in_scope": [
        "AI and GenAI tools in practice",
        "Innovation initiatives (implemented and planned)",
        "Continuous improvement programmes",
        "R&D and innovation investment"
      ],
      "out_of_scope": [
        "Internal R&D budget details",
        "Vendor partnerships and equity investments",
        "Failed innovation projects"
      ],
      "questions": [
        {
          "id": "q_panel_132",
          "text": "How does your firm leverage artificial intelligence and GenAI in its legal practice? Provide specific examples of AI use cases that have delivered measurable value to clients.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_133",
          "text": "Please provide two examples where you have used AI or machine learning tools and how this supported the provision of services to clients, including quantified benefits.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_134",
          "text": "Please outline any innovation initiatives which your firm could introduce which might facilitate service or commercial improvements for CLIENT.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_135",
          "text": "Please detail any initiatives that have been implemented in the last 12 months to enhance service delivery through technology or innovation.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_136",
          "text": "Please detail any initiatives that are currently ongoing or planned for the future to enhance service delivery.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_137",
          "text": "How does your firm invest in innovation? Describe any innovation labs, legal tech incubators, or R&D programmes.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_138",
          "text": "Do you have a formal continuous improvement programme in place (e.g., Lean, Six Sigma)? If so, please describe its application to legal service delivery.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers. Particularly important for Tier 1 and Tier 2.",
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
      "id": "wp-5-3-knowledge-management",
      "title": "Knowledge Management",
      "description": "KM platforms, PSL access, experience management, knowledge sharing, and KM metrics",
      "bucket_id": "phase-technology-innovation",
      "phase_id": "phase-technology-innovation",
      "position": 2,
      "status": "open",
      "in_scope": [
        "KM platforms and practices",
        "Experience management and expert identification",
        "KM metrics and statistics",
        "Knowledge sharing with CLIENT",
        "Horizon scanning and legal updates",
        "Knowledge audit capability"
      ],
      "out_of_scope": [
        "Detailed KM platform technical specifications",
        "Internal KM budget",
        "KM vendor contracts"
      ],
      "questions": [
        {
          "id": "q_panel_139",
          "text": "Please detail the firm's Knowledge Management (KM) practices and platforms that affect the work your firm handles for clients.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_140",
          "text": "Indicate how your firm uses experience management to identify subject matter experts and the interplay between your firm's experience management and KM systems.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_141",
          "text": "Explain how your firm's KM practices fit into the workflow of the lawyers handling CLIENT's matters.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_142",
          "text": "Summarize the respective roles of lawyers and professional staff in both utilizing and updating the firm's KM systems.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_143",
          "text": "Report whatever statistics are available with respect to your firm's KM practices: volume of material in KM platforms, frequency of access, percentage of lawyers who access and update KM platforms, average time per lawyer recorded for KM activities.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_144",
          "text": "Outline KM projects you are currently working on and projects you have completed in the last two years that improve the efficiency of legal service delivery.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_145",
          "text": "Please provide details for how you propose to provide or make available to CLIENT know-how or other knowledge sharing tools and resources.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_146",
          "text": "Would you be willing to work with CLIENT to develop shared utilities, standards, or processes for access to your firm's knowledge base?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_147",
          "text": "Please describe your management knowledge portal and what procedures you use to give access to your clients.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_148",
          "text": "Please describe your approach to sharing legislative, regulatory, and case law horizon scanning and legal developments with clients.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_149",
          "text": "Can you describe how you can help CLIENT understand its knowledge needs on a global basis?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_150",
          "text": "Please describe your experience conducting Knowledge Audits, including your approach and outcomes achieved for clients. Leave blank if no experience.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers. Tier 1 expected to demonstrate sophisticated KM capability.",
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
      "id": "wp-5-4-analytics-reporting",
      "title": "Data Analytics & Reporting",
      "description": "KPIs tracked, dashboards, reporting capabilities, and data-driven decision making",
      "bucket_id": "phase-technology-innovation",
      "phase_id": "phase-technology-innovation",
      "position": 3,
      "status": "open",
      "in_scope": [
        "KPIs tracked at matter and client level",
        "Analytics tools and dashboards",
        "Reporting capabilities and formats",
        "Data-driven decision making",
        "Analytics improvement projects"
      ],
      "out_of_scope": [
        "Raw data extracts",
        "Internal analytics tool source code",
        "Proprietary algorithm details"
      ],
      "questions": [
        {
          "id": "q_panel_151",
          "text": "Does your firm track the following KPIs at matter and client level? Please indicate which: leverage ratios, budget per matter, caps per matter, budget per task, WIP per matter, contract vs. realized rates, top 10 timekeepers per matter, budget overruns.",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_152",
          "text": "How do you track performance against KPIs?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_153",
          "text": "Who is in charge of analytics and reporting within your firm? Please describe the role and organizational positioning.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_154",
          "text": "Please summarize the respective role of lawyers and other professionals in data and analytics as it applies to CLIENT's matters.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_155",
          "text": "How is data used to make informed decisions on matter management?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_156",
          "text": "Explain how the use of data and analytics fits into the workflow of the lawyers handling CLIENT's matters.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_157",
          "text": "List the technology tools used to track and analyze data for CLIENT's matters.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_158",
          "text": "Please provide details of your reporting capabilities. For each report type, please provide level of detail, frequency, and format.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_159",
          "text": "Please describe in detail what reports and updates your firm will systematically provide to CLIENT, including content, frequency, and format.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_160",
          "text": "Describe data- and analytics-related projects that your firm has done for other clients that could be used as models for CLIENT.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers. Reporting capabilities must be compatible with CLIENT's e-billing platform.",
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
      "id": "wp-6-1-rate-cards",
      "title": "Rate Cards & Hourly Rates",
      "description": "Standard and discounted hourly rates, blended rates, and alternative service rates",
      "bucket_id": "phase-pricing-commercials",
      "phase_id": "phase-pricing-commercials",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Standard hourly rates by seniority and jurisdiction",
        "Discounted panel rates",
        "Blended rate schemes",
        "Alternative legal services rates",
        "Rate protection and increase caps"
      ],
      "out_of_scope": [
        "Partner compensation data",
        "Internal cost-per-hour calculations",
        "Profitability targets"
      ],
      "questions": [
        {
          "id": "q_panel_161",
          "text": "Please provide a rate card with your standard hourly rates by level of seniority and jurisdiction.",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        },
        {
          "id": "q_panel_162",
          "text": "Please provide a rate card with your proposed discounted hourly rates for CLIENT by level of seniority and jurisdiction.",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        },
        {
          "id": "q_panel_163",
          "text": "Please provide details on a blended rate scheme and the prerequisites to apply such a scheme. Please provide three examples of how this has worked for other clients.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_164",
          "text": "Please provide a rate card for alternative legal services (LPO, paralegals, legal technologists, knowledge centre).",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        },
        {
          "id": "q_panel_165",
          "text": "Please confirm your willingness that proposed rates/discount schemes will apply for the duration of the panel term.",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_166",
          "text": "Please confirm that any proposed rate increases during the panel term will be limited to the local market CPI index.",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_167",
          "text": "Please confirm limiting seniority increases (i.e., increases due to promotion) to the difference between the discount rate for the prior seniority level and the discount rate for the new seniority level.",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_168",
          "text": "Please confirm all pricing will apply to new instructions in the panel period regardless of whether engagement terms have been signed.",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers. Rate cards must follow the provided template format.",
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
      "id": "wp-6-2-alternative-fees",
      "title": "Alternative Fee Arrangements",
      "description": "Fixed fees, capped fees, success fees, gainshare, bundled pricing, and risk-sharing mechanisms",
      "bucket_id": "phase-pricing-commercials",
      "phase_id": "phase-pricing-commercials",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Fixed fee and capped fee arrangements",
        "Gainshare and risk-sharing models",
        "Commoditized/recurring work pricing",
        "Slice and Price proposals",
        "Innovative fee structures"
      ],
      "out_of_scope": [
        "Detailed internal cost models",
        "Historical AFA profitability data"
      ],
      "questions": [
        {
          "id": "q_panel_169",
          "text": "Please confirm your firm's agreement to offer the following alternative pricing models: (i) Fixed fee arrangements including for bundled transactions; (ii) Capped fee arrangements; (iii) Discounts for prompt payment or payment in advance; (iv) Gainshare models where both parties share efficiency benefits.",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_170",
          "text": "For each alternative pricing model confirmed, describe the models and types of activity to which they could apply and the potential cost savings delivered.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_171",
          "text": "Please provide a detailed commercial proposal (hourly rates, fixed rates, blended rates, discounts) for commoditized and recurring work types.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_172",
          "text": "With reference to the work type specification, please detail which work can be delivered as a standardized service with fixed or capped pricing.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_173",
          "text": "Please provide at least two worked examples from within the past two years where you have successfully used alternative fee arrangements for comparable clients, including the matter type, fee structure, and outcome.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_174",
          "text": "For each engagement you are offered, do you agree to propose an alternative to standard hourly billing or provide a specific rationale for why hourly billing is the most appropriate model?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_175",
          "text": "Please provide details on any additional types of work for which you would propose to break into component parts and charge a specific fee for each segment (Slice and Price).",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_176",
          "text": "Do you have any other innovative fee structures or billing methods that you could suggest?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers. The company expects a genuine commitment to AFAs, not merely willingness.",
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
      "id": "wp-6-3-volume-discounts",
      "title": "Volume Discounts & Rebates",
      "description": "Volume-based discounts, retrospective rebates, relationship accounts, and MFN commitments",
      "bucket_id": "phase-pricing-commercials",
      "phase_id": "phase-pricing-commercials",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Volume discount tiers and thresholds",
        "Retrospective rebate mechanisms",
        "Relationship account model",
        "Most Favoured Nations commitment"
      ],
      "out_of_scope": [
        "Internal pricing strategy documents",
        "Profitability modelling"
      ],
      "questions": [
        {
          "id": "q_panel_177",
          "text": "Please provide a volume discount scheme showing discount percentages at defined spend thresholds. Use the provided template with the specified spend tiers.",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        },
        {
          "id": "q_panel_178",
          "text": "Are you willing to offer a retrospective rebate based on spend thresholds (e.g., X% rebate on spend above a defined threshold)?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_179",
          "text": "Please describe your proposed Relationship Account model, if applicable, including: contribution percentage by spend tier, initial credit balance, debit mechanisms (future work, secondees, cash rebate), and currency.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_180",
          "text": "Please confirm the Relationship Account shall apply over and above any other discounts (e.g., on hourly rates).",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_181",
          "text": "Please confirm that any unused Relationship Account credit will roll over into the subsequent period, except at the end of the panel term.",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_182",
          "text": "Please confirm whether you accept to charge CLIENT on a Most Favoured Nations basis. If yes, how would you implement and evidence compliance?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "Tier 1 and Tier 2. Volume discounts are optional for Tier 3.",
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
      "id": "wp-6-4-billing-practices",
      "title": "Billing Practices & e-Billing",
      "description": "LEDES compliance, UTBMS codes, e-billing platforms, billing hygiene, invoice management",
      "bucket_id": "phase-pricing-commercials",
      "phase_id": "phase-pricing-commercials",
      "position": 3,
      "status": "open",
      "in_scope": [
        "LEDES and UTBMS compliance",
        "e-Billing platform compatibility",
        "Time recording practices and billing hygiene",
        "Real-time WIP visibility",
        "Broken deal discount commitment"
      ],
      "out_of_scope": [
        "Internal billing system architecture",
        "Detailed e-billing vendor evaluation",
        "Write-off policies"
      ],
      "questions": [
        {
          "id": "q_panel_183",
          "text": "Does your firm have a single, centralized billing resource? If not, would you be willing to provide such a resource for CLIENT?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_184",
          "text": "Do you agree to provide a generic email address (not associated with an individual) for all administrative and billing queries?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_185",
          "text": "Please outline your capability to submit invoices in LEDES format (98BI, 98BIv2, XML 2.0, XML 2.1).",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_186",
          "text": "Please confirm which e-billing platforms you are currently using and your experience with each.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_187",
          "text": "Do you agree to use CLIENT's e-billing platform to submit invoices for review, approval, and payment?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_188",
          "text": "Please outline the firm's time recording practices on CLIENT's matters. What is the minimum time increment?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_189",
          "text": "What is the median number of days between the date of billing activity and the date it is recorded in the time recording system?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_190",
          "text": "Do you provide billing data in a format that allows for algorithmic review of entries (e.g., no block billing, UTBMS task codes)?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_191",
          "text": "Please describe how your firm deals with time generated by junior associates for training or ramp-up efforts and, more generally, for work that should not be charged to CLIENT.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_192",
          "text": "Please provide details on any technologies that your firm makes available to CLIENT for real-time visibility of WIP, accruals, and billing status.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_193",
          "text": "Please confirm that you will provide CLIENT with at least a 50% discount on all fees for time incurred on failed or aborted transactions where costs are payable by CLIENT.",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers. LEDES compliance is mandatory.",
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
      "id": "wp-6-5-cost-efficiency",
      "title": "Cost Efficiency & Reduction Initiatives",
      "description": "Matter management improvements, process automation, lower-cost delivery models, and measurable savings",
      "bucket_id": "phase-pricing-commercials",
      "phase_id": "phase-pricing-commercials",
      "position": 4,
      "status": "open",
      "in_scope": [
        "Evidence of systematic cost reduction",
        "Proposed cost-efficiency initiatives for CLIENT",
        "Productivity measures and benchmarks",
        "Lower-cost delivery examples with quantified savings",
        "Disbursement management"
      ],
      "out_of_scope": [
        "Internal cost reduction targets",
        "Individual matter profitability data"
      ],
      "questions": [
        {
          "id": "q_panel_194",
          "text": "What systematic improvements can your firm evidence in how improved matter management has led to reduced costs for clients, including CLIENT (if applicable)?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_195",
          "text": "How will your firm apply these improvements to the CLIENT relationship during the panel term?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_196",
          "text": "If CLIENT were to incentivize your firm to reduce the legal fees being incurred, what would you propose as a firm-wide cost-reduction initiative?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_197",
          "text": "What productivity measures do you feel should be utilized to evaluate your firm's performance as part of this panel, including benchmarks from other comparable relationships?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_198",
          "text": "Please provide alternative suggestions for how you could help CLIENT reduce the overall cost of legal services provision during the panel term.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_199",
          "text": "Please provide three examples from within the past two years where you have successfully used lower-cost offices for certain work types (including matter type, cost savings achieved, and quality outcomes).",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_200",
          "text": "Please provide three examples from within the past two years where you have used LPO providers (own or third-party) for certain work types (including matter type, cost savings achieved, and quality outcomes).",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_201",
          "text": "Please provide details on how you ensure CLIENT is getting the most favourable rates related to disbursements for large-scale projects (e.g., counsel fees, e-discovery, expert witnesses, court costs).",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers. Quantified examples are strongly preferred over generic descriptions.",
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
      "id": "wp-7-1-value-added-services",
      "title": "Value-Added Services",
      "description": "Non-fee services offered to CLIENT including facilities, PSL access, business referrals, and free advice",
      "bucket_id": "phase-value-added",
      "phase_id": "phase-value-added",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Meeting rooms and conference facilities",
        "PSL and knowledge access",
        "Free advice and hotline services",
        "Business referrals and introductions",
        "Industry campaigns and networking",
        "Process improvement reviews"
      ],
      "out_of_scope": [
        "Detailed cost of VAS provision internally",
        "VAS usage statistics for other clients"
      ],
      "questions": [
        {
          "id": "q_panel_202",
          "text": "Please detail areas of additional value (training, webinars, newsletters, benchmarks, industry reports) that you propose to offer CLIENT at no additional cost during the panel term.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_203",
          "text": "Please describe how you would propose to provide CLIENT's team with assistance on ad-hoc legal queries and confirm whether there would be a charge for this service.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_204",
          "text": "Please indicate the value you can provide for the duration of the panel term, including the proposed operating model for each of the following: access to meeting rooms, access to conference facilities, process improvement and lessons learned reviews, access to Professional Support Lawyers (PSL), free advice and indirect access to your internal library, provision of client-specific legal updates, introduction of new business for CLIENT, industry-specific marketing and networking campaigns.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_205",
          "text": "Please provide any other value-add activity that you would be willing to offer during the panel term. Be clear on how it would work in practice, what the benefit would be, and who would benefit.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers. Tier 1 firms expected to provide comprehensive VAS programme.",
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
      "id": "wp-7-2-training-development",
      "title": "Training & Development",
      "description": "Technical training, soft skills, CPD/CLE, leadership programmes, and global training offerings",
      "bucket_id": "phase-value-added",
      "phase_id": "phase-value-added",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Technical legal training programmes",
        "Soft skills and leadership training",
        "CPD/CLE qualifying courses",
        "Global training programme contribution",
        "Internal lawyer development"
      ],
      "out_of_scope": [
        "Internal training budget details",
        "Individual lawyer training records"
      ],
      "questions": [
        {
          "id": "q_panel_206",
          "text": "How will you ensure that CLIENT's legal team remains up to date with current practices and legislation, and maintains the highest standards of compliance and governance?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_207",
          "text": "Please describe the educational seminars and training events your firm offers to which CLIENT's lawyers would have access, including topics, frequency, and format. Leave blank if not applicable.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_208",
          "text": "Please give details of your current training programmes and outline your suggestions for a training programme tailored to CLIENT.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_209",
          "text": "We would like to create a global training programme where all panel firms have an opportunity to deliver. Please describe how your firm would contribute and how you would differentiate your offering from other firms.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_210",
          "text": "Can you outline any training topics (technical and non-technical) with global application that you would be willing to deliver during the panel term?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_211",
          "text": "Can you outline any specific training on: Leadership Qualities, Project Management for Lawyers, Leading High-Performing Teams, Simulation Exercises, Thought Leadership?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_212",
          "text": "Can you outline any industry bodies or memberships that CLIENT could leverage for training purposes?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_213",
          "text": "Please describe the internal training and development programmes you utilize for the lawyers in your firm, including how these ensure consistent quality of service.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers. Training must be offered at no additional cost as part of the panel relationship.",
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
      "id": "wp-7-3-updates-knowledge-sharing",
      "title": "Legal Updates & Knowledge Sharing",
      "description": "Client alerts, seminars, webinars, regulatory briefings, and horizon scanning",
      "bucket_id": "phase-value-added",
      "phase_id": "phase-value-added",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Legal updates and client alerts programme",
        "Tailored knowledge sharing for CLIENT",
        "Knowledge forum participation",
        "PSL and library access",
        "Seminar and webinar programme"
      ],
      "out_of_scope": [
        "Subscription costs for legal databases",
        "Internal PSL team details"
      ],
      "questions": [
        {
          "id": "q_panel_214",
          "text": "Please describe your programme for providing legal updates, client alerts, regulatory briefings, and industry publications to clients.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_215",
          "text": "Please describe how you would tailor your updates and knowledge sharing to CLIENT's specific needs and industry.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_216",
          "text": "We would like to create an ongoing Knowledge Forum to understand our evolving needs and strategy. Please tell us why your firm should be involved and what you would contribute.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_217",
          "text": "Can you please outline how CLIENT might leverage your PSL resources, subscriptions, KM professional library in a structured way?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_218",
          "text": "How many client seminars, webinars, and bespoke sessions did your firm deliver to clients in the last 12 months? How many were bespoke (tailored to a specific client)?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers.",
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
      "id": "wp-8-1-diversity-inclusion",
      "title": "Diversity & Inclusion",
      "description": "D&I policy, diversity data, supplier diversity, and diverse team composition",
      "bucket_id": "phase-citizenship-esg",
      "phase_id": "phase-citizenship-esg",
      "position": 0,
      "status": "open",
      "in_scope": [
        "D&I policy and enforcement",
        "Diversity statistics",
        "Supplier diversity",
        "Joint diversity initiatives",
        "Diverse team composition commitment"
      ],
      "out_of_scope": [
        "Individual employee diversity data",
        "D&I training attendance records"
      ],
      "questions": [
        {
          "id": "q_panel_219",
          "text": "Does your firm have an equal opportunities/diversity policy? If so, how is it monitored, enforced, and measured?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_220",
          "text": "Please provide a copy of your diversity and inclusion policy.",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        },
        {
          "id": "q_panel_221",
          "text": "Please provide the name, title, and biography of the person dedicated to diversity and inclusion within your firm. Leave blank if no dedicated resource.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_222",
          "text": "Please provide diversity statistics for your firm: gender diversity at partnership level and across all fee-earners, ethnic/racial diversity (where permitted by law), LGBTQ+ representation, disability inclusion.",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        },
        {
          "id": "q_panel_223",
          "text": "Does your organization have a documented approach to Supplier Diversity and Inclusion?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_224",
          "text": "Are you certified with a recognized membership organization that promotes supplier diversity (e.g., NMSDC, WBE, MSDUK)?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_225",
          "text": "Please describe any joint diversity initiatives you have undertaken with clients and that you could replicate or develop with CLIENT.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_226",
          "text": "Will you commit to staffing matters for CLIENT with diverse teams? How will you report on diversity in team composition?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers.",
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
      "id": "wp-8-2-csr",
      "title": "Corporate Social Responsibility",
      "description": "CSR policy, pro bono programmes, community engagement, and partnership opportunities with CLIENT",
      "bucket_id": "phase-citizenship-esg",
      "phase_id": "phase-citizenship-esg",
      "position": 1,
      "status": "open",
      "in_scope": [
        "CSR policy and governance",
        "Pro bono and community programmes",
        "Partnership opportunities with CLIENT",
        "CSR reporting"
      ],
      "out_of_scope": [
        "Detailed pro bono hours per lawyer",
        "Individual charitable donation records"
      ],
      "questions": [
        {
          "id": "q_panel_227",
          "text": "Please provide a copy of your firm's CSR policy.",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        },
        {
          "id": "q_panel_228",
          "text": "Is there an employee(s) within your organization designated with CSR performance management as a significant part of their role?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_229",
          "text": "Does your organization support community programmes (e.g., corporate funding, employee giving, leave of absence for volunteering)?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_230",
          "text": "Please attach a copy of your most recent annual CSR report.",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        },
        {
          "id": "q_panel_231",
          "text": "Please provide examples of any specific CSR initiatives that are the key focus for your firm and that CLIENT could potentially replicate and/or partner with you on.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_232",
          "text": "Please provide a short summary of recent successful CSR initiatives that you have undertaken with comparable clients.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers.",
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
      "id": "wp-8-3-environment",
      "title": "Environmental Responsibility",
      "description": "Environmental policy, carbon reduction targets, certifications, and sustainability reporting",
      "bucket_id": "phase-citizenship-esg",
      "phase_id": "phase-citizenship-esg",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Environmental policy and targets",
        "Environmental certifications",
        "Carbon reduction progress",
        "Sustainability reporting"
      ],
      "out_of_scope": [
        "Detailed energy audit reports",
        "Individual office environmental data"
      ],
      "questions": [
        {
          "id": "q_panel_233",
          "text": "Please provide a copy of your firm's environmental policy.",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        },
        {
          "id": "q_panel_234",
          "text": "Does your organization set environmental targets and measure progress?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_235",
          "text": "Does your organization make its environmental targets and progress public?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_236",
          "text": "Is your organization accredited through a recognized environmental management system (e.g., ISO 14001)?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_237",
          "text": "If certified, please provide a copy of your environmental certification.",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        },
        {
          "id": "q_panel_238",
          "text": "Please describe your firm's approach to reducing its environmental footprint, including specific initiatives and quantified progress.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers.",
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
      "id": "wp-8-4-antibribery-ethics",
      "title": "Anti-Bribery, Ethics & Compliance",
      "description": "ABC policies, code of conduct, human rights, labour standards, and health & safety",
      "bucket_id": "phase-citizenship-esg",
      "phase_id": "phase-citizenship-esg",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Anti-bribery and corruption policies",
        "Ethics and code of conduct",
        "Human rights and labour standards",
        "Health and safety",
        "Policy enforcement mechanisms"
      ],
      "out_of_scope": [
        "Detailed ABC investigation reports",
        "Individual disciplinary records"
      ],
      "questions": [
        {
          "id": "q_panel_239",
          "text": "Does your firm have documented policies covering: anti-bribery and gift/entertainment (with zero tolerance for bribery)?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_240",
          "text": "Does your firm have an ethics or corporate governance code of conduct?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_241",
          "text": "Does your firm have policies on labour practices aligned with the United Nations Universal Declaration of Human Rights?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_242",
          "text": "Does your firm have policies to prevent exploitation of children per ILO Conventions?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_243",
          "text": "Does your firm have health and safety guidelines adhering to recognized international standards?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_244",
          "text": "Is your organization a signatory to the Universal Declaration of Human Rights or other principles upholding human rights?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_245",
          "text": "Do you have a policy and procedures designed to prevent your partners, employees, contractors, and agents from committing acts of bribery or corruption?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_246",
          "text": "Please describe your policies briefly so CLIENT can understand what they cover and how they are enforced.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers. ABC compliance is a mandatory requirement.",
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
      "id": "wp-9-1-engagement-terms",
      "title": "Engagement Terms & Conditions",
      "description": "Acceptance of CLIENT's engagement terms, outside counsel guidelines, and rate review mechanisms",
      "bucket_id": "phase-compliance-contractual",
      "phase_id": "phase-compliance-contractual",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Acceptance of CLIENT engagement terms",
        "Compliance with billing guidelines",
        "Travel and expenses policy adherence",
        "Identification of any exceptions or concerns"
      ],
      "out_of_scope": [
        "Negotiation of individual contract clauses",
        "Detailed legal opinions on engagement terms"
      ],
      "questions": [
        {
          "id": "q_panel_247",
          "text": "Please confirm that you have read and agree to CLIENT's Legal Engagement Terms and that the contents (including any schedules) will prevail over your own terms of engagement for all offices regardless of location.",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_248",
          "text": "Please confirm that you are not expecting to negotiate the engagement terms. Compliance with the engagement terms is a key selection criterion.",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_249",
          "text": "If there are any specific provisions of the engagement terms that you are unable to accept, please identify them and explain why.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_250",
          "text": "Please confirm your willingness to adhere to CLIENT's Outside Counsel Billing Guidelines, including: LEDES billing format, UTBMS task and activity codes, no block billing, timely invoicing within 30 days of month-end, budget estimates before commencing work, proactive budget variance notification.",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_251",
          "text": "Is your firm willing to adhere to CLIENT's travel and expenses policies for all matter-related travel?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_252",
          "text": "If you have any comments or concerns regarding the travel and expenses policy, please describe.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers. Full compliance with engagement terms is expected.",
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
      "id": "wp-9-2-data-protection-security",
      "title": "Data Protection & Cybersecurity",
      "description": "GDPR compliance, ISO 27001, data safety practices, information barriers, and electronic signatures",
      "bucket_id": "phase-compliance-contractual",
      "phase_id": "phase-compliance-contractual",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Data protection and GDPR compliance",
        "ISO 27001 and security certifications",
        "Information barriers and confidentiality",
        "Paper-lite and digital working",
        "Electronic signatures policy"
      ],
      "out_of_scope": [
        "Detailed IT security audit reports",
        "Penetration testing results",
        "Internal security incident logs"
      ],
      "questions": [
        {
          "id": "q_panel_253",
          "text": "Please describe your firm's data protection compliance framework, including GDPR compliance, cross-border data transfer mechanisms, and data breach notification procedures.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_254",
          "text": "Please explain the security standards and levels that your IT infrastructure adheres to and confirm compliance with relevant regulations and certifications.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_255",
          "text": "Please provide a copy of your ISO 27001 certificate. Leave blank if not certified.",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        },
        {
          "id": "q_panel_256",
          "text": "How do you ensure that CLIENT's confidential information does not flow out of your firm?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_257",
          "text": "How do you ensure that CLIENT's confidential information does not flow beyond the personnel working on the CLIENT account within your firm?",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_258",
          "text": "Please describe your document and data safety practices and processes.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_259",
          "text": "Please describe your firm's approach to paper-lite and digital-first working, including how you organize client files and make them available to firm personnel remotely.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_260",
          "text": "Please provide your firm's policy on electronic signatures and identify the mechanisms by which compliance is promoted and tracked.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_261",
          "text": "List the technology tools your firm uses for document management, mobile document access, and electronic signatures.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        }
      ],
      "assumptions": "All tiers.",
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
      "id": "wp-9-3-compliance-declarations",
      "title": "Compliance Declarations",
      "description": "Regulatory compliance confirmations, outstanding claims, sanctions, and final certifications",
      "bucket_id": "phase-compliance-contractual",
      "phase_id": "phase-compliance-contractual",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Outstanding legal claims and proceedings",
        "Anti-bribery and corruption compliance",
        "Accuracy and completeness declaration",
        "Insurance confirmation",
        "Signed compliance declaration"
      ],
      "out_of_scope": [
        "Detailed litigation files",
        "Internal compliance investigation reports"
      ],
      "questions": [
        {
          "id": "q_panel_262",
          "text": "Has your firm faced any accusations, prosecutions, or outstanding legal claims in the past five years in any of the following areas: professional negligence, regulatory non-compliance, financial misconduct, employment disputes, data breaches?",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_263",
          "text": "If yes, please provide brief details of each matter and its current status.",
          "type": "text",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_264",
          "text": "Please confirm that you have completed the Anti-Bribery and Corruption Information Requirements questionnaire and submitted it separately.",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_265",
          "text": "Please confirm that the information provided in this RFP response is true, accurate, and complete to the best of your knowledge.",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_266",
          "text": "Please confirm that your firm maintains professional indemnity insurance of at least the minimum amount specified in this RFP.",
          "type": "checkbox",
          "required": false,
          "document_upload_enabled": false
        },
        {
          "id": "q_panel_267",
          "text": "Please provide a signed Compliance Declaration confirming adherence to all mandatory requirements specified in this RFP.",
          "type": "text",
          "required": false,
          "document_upload_enabled": true
        }
      ],
      "assumptions": "All tiers. All declarations must be signed by an authorized partner.",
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

export const PANEL_RFP_META = {
  name: "Law Firm Panel RFP: 3-Tier Selection",
  description: "Comprehensive Panel RFP. 9 sections, 35 work packages, 267 questions.",
  mandate_type: "compliance" as const
};
