/**
 * Fintech Regulatory & Compliance - Standard Template Seed Data
 * 
 * Covers the full regulatory lifecycle of a fintech company:
 * - Regulatory classification and licensing strategy
 * - License application (PI, EMI, CASP, banking)
 * - AML/KYC framework design and ongoing compliance
 * - Product compliance (PSD2/PSD3, MiCA, CCD2, open banking)
 * - DORA digital operational resilience
 * - Data protection (GDPR, AI Act for automated decisions)
 * - Outsourcing and third-party risk management
 * - Regulatory investigation and enforcement defense
 * - Remediation program design
 * - EU passporting and cross-border expansion
 * - Regulatory change management (PSD3, AMLR, AMLA)
 * 
 * Applicable regulations: PSD2/PSD3, EMD2, MiCA, CCD2, DORA, AMLR/AMLD6,
 * GDPR, AI Act, EBA Guidelines (Outsourcing, Cloud), MaRisk, FiDA
 * 
 * Compatible with: matter_templates.phases JSONB, WorkPackageService, TemplateWorkflowBoard
 */

import { TemplateData } from '@/types/workpackage';

export const FINTECH_TEMPLATE: TemplateData = {
  "buckets": [
    {
      "id": "phase-assessment-licensing",
      "title": "Regulatory Assessment & Licensing Strategy",
      "position": 0,
      "color": "bg-slate-100 border-slate-300"
    },
    {
      "id": "phase-application",
      "title": "License Application & Authorization",
      "position": 1,
      "color": "bg-emerald-100 border-emerald-300"
    },
    {
      "id": "phase-product-compliance",
      "title": "Product & Service Compliance",
      "position": 2,
      "color": "bg-amber-100 border-amber-300"
    },
    {
      "id": "phase-ongoing-compliance",
      "title": "Ongoing Regulatory Compliance",
      "position": 3,
      "color": "bg-purple-100 border-purple-300"
    },
    {
      "id": "phase-enforcement",
      "title": "Regulatory Investigation & Enforcement",
      "position": 4,
      "color": "bg-red-100 border-red-300"
    },
    {
      "id": "phase-growth",
      "title": "Growth & Cross-Border Expansion",
      "position": 5,
      "color": "bg-teal-100 border-teal-300"
    }
  ],
  "workPackages": [
    {
      "id": "wp-1-1-engagement",
      "title": "Engagement & Regulatory Mapping",
      "description": "Mandate acceptance and identification of all applicable regulatory frameworks",
      "bucket_id": "phase-assessment-licensing",
      "phase_id": "phase-assessment-licensing",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Engagement letter / mandate agreement",
        "Conflict-of-interest check",
        "Initial fact-finding: business model, products, markets, customer segments",
        "Mapping of all applicable regulatory frameworks (payments, e-money, banking, crypto, credit, insurance)",
        "Identification of relevant national competent authorities (BaFin, FCA, ACPR, etc.)",
        "Identification of EU-level regulations (PSD2/PSD3, EMD2, MiCA, CCD2, DORA, AMLR)",
        "Preliminary regulatory risk assessment",
        "Assembly of internal advisory team (regulatory, AML, data protection, corporate)"
      ],
      "out_of_scope": [
        "Tax advisory and structuring",
        "Corporate structuring and entity formation",
        "Commercial contract review (non-regulatory)",
        "IP and trademark advisory",
        "Investor relations and fundraising advisory"
      ],
      "questions": [],
      "assumptions": "1 fintech company, EU operations, multiple product lines possible",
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
      "id": "wp-1-2-classification",
      "title": "Business Model Regulatory Classification",
      "description": "Determination of which regulatory licenses and authorizations are required",
      "bucket_id": "phase-assessment-licensing",
      "phase_id": "phase-assessment-licensing",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Detailed analysis of each product/service against regulatory definitions",
        "Payment services classification (PSD2/PSD3: payment initiation, account information, acquiring, issuing)",
        "E-money classification (EMD2: issuance of electronic money, e-money tokens)",
        "Crypto-asset classification (MiCA: crypto-asset service provider, issuer, stablecoin)",
        "Consumer credit classification (CCD2: lending, BNPL, credit intermediary)",
        "Banking activities classification (CRD/CRR: deposit-taking, lending on own account)",
        "Insurance distribution classification (IDD) if applicable",
        "Assessment of agent/distributor models vs. direct licensing",
        "Regulatory opinion on required licenses and authorizations"
      ],
      "out_of_scope": [
        "Regulatory classification in non-EU jurisdictions",
        "Detailed MiCA token classification (utility vs. ART vs. EMT)",
        "DeFi and decentralized protocol analysis",
        "Regulatory sandbox eligibility analysis (separate WP)",
        "Comparative multi-jurisdiction licensing analysis"
      ],
      "questions": [],
      "assumptions": "1-3 product lines, EU single market, standard fintech business model",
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
      "id": "wp-1-3-licensing-gap",
      "title": "Licensing Strategy & Gap Analysis",
      "description": "Strategic assessment of licensing options and identification of compliance gaps",
      "bucket_id": "phase-assessment-licensing",
      "phase_id": "phase-assessment-licensing",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Analysis of current regulatory status (existing licenses, exemptions, agent arrangements)",
        "Identification of licensing gaps (products offered without required authorization)",
        "Assessment of licensing options per jurisdiction (direct license, passporting, agent model, BaaS)",
        "Timeline and cost estimation for each licensing pathway",
        "Regulatory capital requirements assessment per license type",
        "Analysis of transitional provisions and grandfathering rules (MiCA, PSD3)",
        "Strategic recommendation on optimal licensing architecture",
        "Risk assessment of operating during application period"
      ],
      "out_of_scope": [
        "Detailed capital planning and financial projections",
        "Business plan preparation for license application",
        "Organizational restructuring for licensing",
        "IT system requirements analysis",
        "Competitive landscape and market entry strategy"
      ],
      "questions": [],
      "assumptions": "Gap analysis for 1-2 license types, 1-3 jurisdictions",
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
      "id": "wp-1-4-sandbox",
      "title": "Regulatory Sandbox & Innovation Hub Engagement",
      "description": "Assessment and application for regulatory sandbox or innovation hub programs",
      "bucket_id": "phase-assessment-licensing",
      "phase_id": "phase-assessment-licensing",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Assessment of eligibility for regulatory sandbox programs (BaFin, FCA, etc.)",
        "Analysis of sandbox benefits vs. limitations (time-bound, customer caps, reporting)",
        "Preparation of sandbox application (business model, innovation element, consumer safeguards)",
        "Engagement with NCA innovation hub for informal guidance",
        "Pre-application meetings with regulators",
        "Analysis of regulatory sandbox outcomes in comparable cases"
      ],
      "out_of_scope": [
        "Full license application preparation (separate phase)",
        "Lobbying for regulatory change",
        "Industry sandbox or collaborative programs",
        "Cross-border sandbox programs (EFIF, Global Financial Innovation Network)",
        "RegTech solution evaluation"
      ],
      "questions": [],
      "assumptions": "1 NCA sandbox program, innovative product with genuine novelty. Optional - only for new/innovative products.",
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
      "id": "wp-2-1-application-prep",
      "title": "License Application Preparation",
      "description": "Preparation and filing of the regulatory license application",
      "bucket_id": "phase-application",
      "phase_id": "phase-application",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Preparation of the license application form (NCA-specific format)",
        "Drafting of the regulatory business plan (3-year projections, risk assessment)",
        "Description of the business model and operational processes for the regulator",
        "Organizational chart and governance structure documentation",
        "Program of operations (products, markets, distribution channels)",
        "Internal control framework description",
        "Complaints handling procedure documentation",
        "Business continuity and disaster recovery plan (summary for application)",
        "Coordination with NCA during application process",
        "Response to NCA follow-up questions and information requests"
      ],
      "out_of_scope": [
        "Financial projections and business plan (financial advisory)",
        "IT infrastructure documentation and security certifications",
        "Physical office setup and staffing",
        "External audit arrangement",
        "Agent and distributor network documentation"
      ],
      "questions": [],
      "assumptions": "1 license type (PI, EMI, or CASP), 1 NCA, standard application process",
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
      "id": "wp-2-2-aml-framework",
      "title": "AML/KYC Framework Design",
      "description": "Design of the Anti-Money Laundering and Know Your Customer compliance framework",
      "bucket_id": "phase-application",
      "phase_id": "phase-application",
      "position": 1,
      "status": "open",
      "in_scope": [
        "AML/CFT risk assessment (business-wide and product-level)",
        "Customer Due Diligence (CDD) policy and procedures design",
        "Enhanced Due Diligence (EDD) framework for high-risk customers",
        "Transaction monitoring framework and rules design",
        "Suspicious Activity Reporting (SAR) procedures",
        "Sanctions screening framework (EU, UN, OFAC, UK)",
        "Politically Exposed Persons (PEP) identification and management",
        "AML training program design for staff",
        "Appointment of MLRO (Money Laundering Reporting Officer) advisory",
        "AML/KYC policy documentation for license application"
      ],
      "out_of_scope": [
        "Selection and implementation of AML/KYC technology (RegTech vendors)",
        "Ongoing transaction monitoring operations",
        "AML audit and testing",
        "Cryptocurrency-specific AML (travel rule, VASP compliance)",
        "Cross-border correspondent banking AML"
      ],
      "questions": [],
      "assumptions": "Standard risk profile, EU-focused operations, digital onboarding",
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
      "id": "wp-2-3-capital-prudential",
      "title": "Capital Requirements & Prudential Framework",
      "description": "Analysis and structuring of regulatory capital and prudential requirements",
      "bucket_id": "phase-application",
      "phase_id": "phase-application",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Analysis of initial capital requirements per license type",
        "Ongoing own funds requirements calculation methodology",
        "Safeguarding requirements analysis (payment institutions, e-money)",
        "Reserve asset requirements (MiCA stablecoins, if applicable)",
        "Liquidity requirements and stress testing framework",
        "Capital adequacy reporting framework design",
        "Analysis of eligible capital instruments",
        "Recovery and resolution planning requirements (if applicable)",
        "Wind-down plan preparation",
        "Regulatory capital compliance monitoring framework"
      ],
      "out_of_scope": [
        "Detailed financial modelling of capital requirements",
        "Capital raising and instrument structuring",
        "Actuarial analysis of insurance requirements",
        "Stress testing model development",
        "Resolution planning for significant institutions"
      ],
      "questions": [],
      "assumptions": "Standard PI or EMI capital requirements, no banking license",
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
      "id": "wp-2-4-governance",
      "title": "Governance, Fitness & Propriety",
      "description": "Establishment of regulatory governance framework and management body suitability",
      "bucket_id": "phase-application",
      "phase_id": "phase-application",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Design of regulatory governance framework (three lines of defense)",
        "Fitness and propriety assessment of directors and key function holders",
        "Preparation of personal questionnaires and CVs for NCA approval",
        "Compliance function design and Chief Compliance Officer role definition",
        "Risk management function design",
        "Internal audit function requirements analysis",
        "Management body composition and diversity requirements",
        "Outsourcing governance framework (critical function oversight)",
        "Remuneration policy compliance (CRD requirements if applicable)",
        "Conflicts of interest policy"
      ],
      "out_of_scope": [
        "Executive search and recruitment",
        "Director training programs",
        "Board effectiveness reviews",
        "Remuneration benchmarking",
        "Corporate secretarial services"
      ],
      "questions": [],
      "assumptions": "3-7 key function holders requiring NCA approval, standard governance",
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
      "id": "wp-2-5-it-security",
      "title": "IT Security & Operational Resilience (DORA)",
      "description": "Assessment of IT security and operational resilience requirements",
      "bucket_id": "phase-application",
      "phase_id": "phase-application",
      "position": 4,
      "status": "open",
      "in_scope": [
        "DORA (Digital Operational Resilience Act) gap analysis",
        "ICT risk management framework design",
        "Incident reporting framework and procedures",
        "Digital operational resilience testing requirements analysis",
        "ICT third-party risk management framework (critical service providers)",
        "Information security policy suite preparation",
        "Assessment of existing IT security certifications (ISO 27001, SOC 2)",
        "Cyber incident response plan review",
        "Cloud outsourcing compliance assessment (EBA Guidelines)",
        "Regulatory notification requirements for ICT incidents"
      ],
      "out_of_scope": [
        "IT security audit and penetration testing",
        "DORA compliance implementation (IT systems)",
        "Vendor selection for security monitoring",
        "Threat-led penetration testing (TLPT) execution",
        "Cloud migration compliance"
      ],
      "questions": [],
      "assumptions": "Standard fintech IT infrastructure, cloud-based, DORA applicable from Jan 2025",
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
      "id": "wp-3-1-payments",
      "title": "Payment Services Compliance (PSD2/PSD3)",
      "description": "Compliance with payment services regulations and strong customer authentication",
      "bucket_id": "phase-product-compliance",
      "phase_id": "phase-product-compliance",
      "position": 0,
      "status": "open",
      "in_scope": [
        "PSD2/PSD3 product classification and scope analysis",
        "Strong Customer Authentication (SCA) compliance assessment",
        "Open banking API compliance (PSD2 Access to Account, Berlin Group, UK Open Banking)",
        "Payment transaction execution requirements (timing, value dating, charges)",
        "Information requirements and transparency obligations (pre-contractual, framework contracts)",
        "Unauthorized transaction liability framework",
        "Complaints handling for payment services",
        "Fraud prevention and operational security requirements",
        "Assessment of PSD3/PSR changes and transition requirements",
        "Agent and distributor compliance framework for payment services"
      ],
      "out_of_scope": [
        "API technical specification and testing",
        "Payment scheme compliance (Visa, Mastercard, SEPA)",
        "Cross-border payment optimization",
        "Central bank payment system access",
        "Payment processing infrastructure design"
      ],
      "questions": [],
      "assumptions": "Payment institution or e-money institution offering payment services in EU",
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
      "id": "wp-3-2-crypto-mica",
      "title": "Crypto-Asset Compliance (MiCA)",
      "description": "Compliance with the Markets in Crypto-Assets Regulation",
      "bucket_id": "phase-product-compliance",
      "phase_id": "phase-product-compliance",
      "position": 1,
      "status": "open",
      "in_scope": [
        "MiCA scope analysis and token classification (utility tokens, ARTs, EMTs)",
        "Crypto-Asset Service Provider (CASP) authorization requirements",
        "Crypto-asset whitepaper requirements and NCA notification",
        "Market abuse prevention framework for crypto-assets (MAR-equivalent)",
        "Custody and safekeeping obligations for crypto-assets",
        "Disclosure and transparency requirements",
        "Reserve management requirements for stablecoins (ART/EMT)",
        "Client asset segregation and protection",
        "Transition from national regime to MiCA (grandfathering provisions)",
        "MiCA marketing and communications compliance"
      ],
      "out_of_scope": [
        "Token legal opinion (security vs. utility classification)",
        "DeFi protocol legal analysis",
        "NFT regulatory classification",
        "Cross-border crypto licensing (non-EU)",
        "Crypto tax advisory"
      ],
      "questions": [],
      "assumptions": "CASP authorization, standard crypto services (exchange, custody, transfer). Optional - only for crypto products.",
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
      "id": "wp-3-3-consumer-credit",
      "title": "Consumer Credit & Lending Compliance (CCD2)",
      "description": "Compliance with consumer credit and lending regulations",
      "bucket_id": "phase-product-compliance",
      "phase_id": "phase-product-compliance",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Consumer Credit Directive (CCD2) compliance analysis",
        "Creditworthiness assessment obligation and methodology",
        "APR calculation and disclosure requirements",
        "Pre-contractual information requirements (SECCI form)",
        "Right of withdrawal and early repayment framework",
        "BNPL (Buy Now Pay Later) regulatory classification and compliance",
        "Advertising and marketing restrictions for credit products",
        "Debt collection practices compliance",
        "Responsible lending policy design",
        "Interest rate caps and usury law compliance"
      ],
      "out_of_scope": [
        "Credit scoring model development and validation",
        "Automated credit decision AI Act compliance",
        "Debt recovery operations",
        "Consumer insolvency advisory",
        "Securitization and funding structure compliance"
      ],
      "questions": [],
      "assumptions": "Consumer lending or BNPL product in EU. Optional - only for credit products.",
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
      "id": "wp-3-4-open-banking",
      "title": "Open Banking & Data Sharing Compliance",
      "description": "Compliance with open banking, data sharing, and financial data access regulations",
      "bucket_id": "phase-product-compliance",
      "phase_id": "phase-product-compliance",
      "position": 3,
      "status": "open",
      "in_scope": [
        "PSD2 Access to Account (XS2A) compliance for account-holding PSPs",
        "Third-party provider (TPP) access and API requirements",
        "Financial Data Access (FiDA) regulation analysis and preparation",
        "Screen scraping prohibition and dedicated interface requirements",
        "GDPR and ePrivacy compliance for financial data sharing",
        "Consent management framework for data sharing",
        "Data minimization and purpose limitation in open banking",
        "API security and authentication standards compliance",
        "Incident reporting for data breaches in financial data sharing",
        "Competitive assessment of data sharing obligations"
      ],
      "out_of_scope": [
        "API technical development and certification",
        "Open banking platform integration",
        "Data analytics compliance for shared financial data",
        "Cross-border data transfer mechanisms (adequacy, SCCs)",
        "FIDA implementation project management"
      ],
      "questions": [],
      "assumptions": "Account-holding PSP or TPP, PSD2 API obligations. Optional for non-banking fintechs.",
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
      "id": "wp-3-5-dora-implementation",
      "title": "DORA Implementation & ICT Compliance",
      "description": "Implementation of Digital Operational Resilience Act requirements",
      "bucket_id": "phase-product-compliance",
      "phase_id": "phase-product-compliance",
      "position": 4,
      "status": "open",
      "in_scope": [
        "DORA compliance gap assessment (detailed, post-authorization)",
        "ICT risk management framework implementation support",
        "Major ICT incident classification and reporting procedures",
        "Digital operational resilience testing program design",
        "ICT third-party risk register and critical provider identification",
        "Contractual requirements for ICT service providers (DORA Art. 30)",
        "Information sharing arrangements on cyber threats",
        "Subcontracting chain risk assessment",
        "Regulatory technical standards (RTS) compliance tracking",
        "Annual DORA compliance self-assessment framework"
      ],
      "out_of_scope": [
        "ICT system remediation and technical implementation",
        "Penetration testing and vulnerability assessments",
        "Vendor contract renegotiation",
        "Cloud exit strategy development",
        "EU Oversight Framework compliance for critical ICT providers"
      ],
      "questions": [],
      "assumptions": "Financial entity subject to DORA, 5-15 ICT service providers. Applicable from Jan 2025.",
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
      "id": "wp-4-1-aml-ongoing",
      "title": "AML/KYC Ongoing Compliance",
      "description": "Continuous AML/KYC compliance management and regulatory updates",
      "bucket_id": "phase-ongoing-compliance",
      "phase_id": "phase-ongoing-compliance",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Periodic AML/KYC risk assessment updates (annual minimum)",
        "Transaction monitoring rule calibration and optimization",
        "SAR quality review and filing support",
        "Sanctions list update monitoring and screening optimization",
        "Customer risk re-assessment and periodic review program",
        "AML training delivery and effectiveness monitoring",
        "Preparation for AML supervisory examinations",
        "AML/KYC policy updates for regulatory changes (AMLD6, AMLR, AMLA)",
        "Travel rule compliance for crypto transfers (if applicable)",
        "Record-keeping and data retention compliance"
      ],
      "out_of_scope": [
        "Day-to-day SAR filing and transaction monitoring operations",
        "AML technology vendor management",
        "Cryptocurrency blockchain analytics",
        "External AML audit (Regulation 21 / Section 166 reviews)",
        "Cross-border AML coordination with multiple FIUs"
      ],
      "questions": [],
      "assumptions": "Ongoing retainer, quarterly review cycle, standard risk profile",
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
      "id": "wp-4-2-data-protection",
      "title": "Data Protection & GDPR Compliance",
      "description": "Financial services-specific data protection compliance",
      "bucket_id": "phase-ongoing-compliance",
      "phase_id": "phase-ongoing-compliance",
      "position": 1,
      "status": "open",
      "in_scope": [
        "GDPR compliance assessment for financial data processing",
        "Data Protection Impact Assessment (DPIA) for high-risk processing",
        "Privacy policy and customer notice review and updates",
        "Data subject rights procedures (access, portability, erasure in financial context)",
        "Data breach notification procedures (GDPR 72h + NCA financial sector reporting)",
        "Cross-border data transfer compliance (adequacy, SCCs, supplementary measures)",
        "AI Act compliance for automated financial decision-making (credit scoring, fraud detection)",
        "Consent management for marketing and profiling",
        "Data processing agreement review for service providers",
        "Annual data protection compliance audit"
      ],
      "out_of_scope": [
        "DPO-as-a-service or DPO appointment",
        "Privacy engineering and privacy-by-design implementation",
        "Data mapping and Record of Processing Activities (ROPA)",
        "ePrivacy compliance for electronic communications",
        "Children's data protection (if youth banking/fintech)"
      ],
      "questions": [],
      "assumptions": "Financial data processing, EU customers, cross-border transfers likely",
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
      "id": "wp-4-3-outsourcing",
      "title": "Outsourcing & Third-Party Risk Management",
      "description": "Compliance with financial services outsourcing regulations",
      "bucket_id": "phase-ongoing-compliance",
      "phase_id": "phase-ongoing-compliance",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Outsourcing register maintenance and classification (critical/important vs. non-critical)",
        "EBA Guidelines on Outsourcing compliance assessment",
        "Pre-outsourcing due diligence framework for new providers",
        "Mandatory contractual provisions for outsourcing agreements (EBA/DORA)",
        "Ongoing monitoring framework for outsourced services",
        "NCA notification requirements for critical outsourcing arrangements",
        "Cloud outsourcing compliance (EBA Cloud Guidelines)",
        "BaaS (Banking-as-a-Service) arrangement compliance review",
        "Subcontracting chain oversight requirements",
        "Exit strategy and substitutability assessment for critical providers"
      ],
      "out_of_scope": [
        "Vendor selection and procurement",
        "Contract negotiation with service providers (commercial terms)",
        "Operational due diligence on technology vendors",
        "Multi-cloud strategy advisory",
        "Insourcing feasibility studies"
      ],
      "questions": [],
      "assumptions": "5-15 outsourcing arrangements, 2-5 classified as critical/important",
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
      "id": "wp-4-4-reporting-governance",
      "title": "Regulatory Reporting & Corporate Governance",
      "description": "Ongoing regulatory reporting obligations and governance compliance",
      "bucket_id": "phase-ongoing-compliance",
      "phase_id": "phase-ongoing-compliance",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Regulatory reporting obligations inventory (NCA, ECB, EBA, ESMA)",
        "Prudential reporting preparation support (COREP, FINREP if applicable)",
        "Capital adequacy monitoring and reporting",
        "Safeguarding compliance monitoring and reporting",
        "Significant event notifications to NCA (material changes, incidents, breaches)",
        "Annual compliance report and compliance plan preparation",
        "Management body and key function holder change notifications",
        "Shareholder change notifications (qualifying holdings)",
        "Regulatory correspondence management and response coordination",
        "Preparation for NCA supervisory meetings and reviews"
      ],
      "out_of_scope": [
        "Day-to-day regulatory return preparation",
        "External audit coordination",
        "Board and committee secretarial services",
        "Regulatory accounting advisory",
        "Statistical reporting (central bank, ECB)"
      ],
      "questions": [],
      "assumptions": "Ongoing retainer, 1 NCA primary reporting, standard reporting obligations",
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
      "id": "wp-5-1-inquiry-response",
      "title": "Regulatory Inquiry & Information Request Response",
      "description": "Response to NCA supervisory inquiries and information requests",
      "bucket_id": "phase-enforcement",
      "phase_id": "phase-enforcement",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Analysis of NCA inquiry scope and legal basis",
        "Coordination of internal information gathering",
        "Legal review of all responses before submission to NCA",
        "Privilege assessment for requested documents",
        "Preparation of formal written responses",
        "Meeting preparation for supervisory meetings",
        "Analysis of inquiry context (routine supervision vs. targeted investigation)",
        "Assessment of escalation risk",
        "Document management and audit trail for regulatory correspondence"
      ],
      "out_of_scope": [
        "Forensic accounting or IT forensic investigation",
        "External compliance review (skilled person / Section 166 review)",
        "PR and media advisory during investigation",
        "Industry benchmarking against NCA expectations",
        "Whistleblower investigation parallel to regulatory inquiry"
      ],
      "questions": [],
      "assumptions": "1 NCA inquiry, standard information request, cooperative approach",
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
      "id": "wp-5-2-enforcement-defense",
      "title": "Enforcement Action Defense",
      "description": "Defense against formal enforcement proceedings by the NCA",
      "bucket_id": "phase-enforcement",
      "phase_id": "phase-enforcement",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Analysis of the NCA enforcement notice / warning notice / statement of case",
        "Development of defense strategy",
        "Preparation of formal representations / defense submission",
        "Oral hearing preparation and representation before NCA / tribunal",
        "Challenge of provisional measures (license restrictions, conditions)",
        "Evidence gathering and witness preparation",
        "Analysis of NCA decision-making practice and precedents",
        "Assessment of appeal rights and prospects",
        "Negotiation with NCA enforcement team",
        "Coordination of defense across multiple regulatory proceedings"
      ],
      "out_of_scope": [
        "Defense in criminal proceedings against individuals",
        "Judicial review of NCA decisions",
        "Defense before RDC / Enforcement Decision Making Committee",
        "Multi-jurisdictional enforcement coordination",
        "Market abuse proceedings defense"
      ],
      "questions": [],
      "assumptions": "1 enforcement action, 1 NCA, formal proceedings commenced",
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
      "id": "wp-5-3-remediation",
      "title": "Remediation Program Design & Implementation Support",
      "description": "Design of systematic remediation program to address regulatory deficiencies",
      "bucket_id": "phase-enforcement",
      "phase_id": "phase-enforcement",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Analysis of regulatory findings and required remediation measures",
        "Design of remediation program with milestones and deliverables",
        "Prioritization of remediation actions (risk-based approach)",
        "Drafting of remediation policies, procedures, and controls",
        "Skilled person / monitor interaction and reporting coordination",
        "Regular progress reporting to NCA",
        "Past business review framework design (customer redress)",
        "Root cause analysis and lessons learned",
        "Gap closure documentation and evidence compilation",
        "Sign-off framework for completed remediation items"
      ],
      "out_of_scope": [
        "Operational implementation of remediation measures",
        "IT system changes and process redesign",
        "Customer redress calculation and payment",
        "Staff training delivery",
        "Recruitment of additional compliance staff"
      ],
      "questions": [],
      "assumptions": "NCA-mandated remediation, 10-30 remediation items, 6-18 month timeline",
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
      "id": "wp-5-4-settlement",
      "title": "Regulatory Settlement & Voluntary Requirements",
      "description": "Negotiation of settlement or voluntary requirements with the NCA",
      "bucket_id": "phase-enforcement",
      "phase_id": "phase-enforcement",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Assessment of settlement options and strategic timing",
        "Development of settlement proposal",
        "Negotiation of fine amount and calculation methodology",
        "Negotiation of undertakings and voluntary requirements",
        "Drafting of settlement agreement or undertaking document",
        "Assessment of settlement impact on license status",
        "Analysis of publication and reputational implications",
        "Coordination of settlement terms with ongoing remediation",
        "Assessment of impact on other regulatory proceedings",
        "Post-settlement compliance monitoring framework"
      ],
      "out_of_scope": [
        "Settlement with multiple NCAs simultaneously",
        "Industry-wide settlement coordination",
        "Consumer redress scheme negotiation",
        "Voluntary license variation or surrender",
        "Regulatory approved persons proceedings settlement"
      ],
      "questions": [],
      "assumptions": "1 NCA, cooperative settlement approach, license preservation objective",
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
      "id": "wp-6-1-passporting",
      "title": "EU Passporting & Cross-Border Expansion",
      "description": "Notification and compliance for cross-border operations within the EU/EEA",
      "bucket_id": "phase-growth",
      "phase_id": "phase-growth",
      "position": 0,
      "status": "open",
      "in_scope": [
        "Passporting notification preparation and filing (freedom of services / establishment)",
        "Host-state regulatory requirements analysis",
        "Agent and distributor registration in host member states",
        "Host-state AML/KYC requirements and registration",
        "Consumer protection compliance in host jurisdictions (local language, ADR)",
        "Host-state marketing and advertising restrictions",
        "Coordination with home NCA on passporting process",
        "Host-state tax registration and reporting obligations (DAC7, FATCA, CRS)",
        "Host-state data protection requirements (local DPA engagement)",
        "Ongoing host-state compliance monitoring"
      ],
      "out_of_scope": [
        "Full license application in non-EU jurisdictions",
        "Branch establishment in host member states",
        "Subsidiary establishment and local licensing",
        "Host-state lobbying and regulatory engagement",
        "Localization of products and services (legal review only)"
      ],
      "questions": [],
      "assumptions": "Passporting from 1 home state to 3-5 host states, services passport",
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
      "id": "wp-6-2-ma-regulatory",
      "title": "M&A Regulatory Approvals",
      "description": "Regulatory approvals for acquisitions, mergers, and qualifying holding changes",
      "bucket_id": "phase-growth",
      "phase_id": "phase-growth",
      "position": 1,
      "status": "open",
      "in_scope": [
        "Qualifying holding / change in control notification to NCA",
        "Regulatory approval process management for acquisitions",
        "Assessment of target company regulatory status and licenses",
        "Analysis of combined entity regulatory requirements",
        "NCA engagement on proposed transaction structure",
        "Preparation of NCA submission (financial soundness, governance, business plan)",
        "Regulatory conditions and undertakings negotiation",
        "Post-acquisition regulatory integration advisory",
        "License variation or extension application (if needed)",
        "Regulatory approval timeline coordination with transaction timeline"
      ],
      "out_of_scope": [
        "M&A transaction documentation (SPA, shareholder agreement)",
        "Financial due diligence on target",
        "Competition / antitrust approval (separate template)",
        "Tax structuring of acquisition",
        "Post-merger integration planning (operational)"
      ],
      "questions": [],
      "assumptions": "Acquisition of or by a regulated fintech, 1 NCA approval required. Optional.",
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
      "id": "wp-6-3-reg-change",
      "title": "Regulatory Change Management",
      "description": "Systematic monitoring and implementation of regulatory changes",
      "bucket_id": "phase-growth",
      "phase_id": "phase-growth",
      "position": 2,
      "status": "open",
      "in_scope": [
        "Regulatory change monitoring and horizon scanning",
        "Impact assessment of new regulations on business model and operations",
        "PSD3 / PSR transition planning and impact analysis",
        "MiCA ongoing implementation and RTS compliance tracking",
        "AMLR / AMLA transition and new AML framework preparation",
        "DORA regulatory technical standards implementation tracking",
        "Implementation roadmap development for regulatory changes",
        "Regulatory change communication to management and board",
        "Training updates for regulatory changes",
        "Annual regulatory outlook and strategic planning support"
      ],
      "out_of_scope": [
        "Legislative lobbying and policy submissions",
        "Industry association representation",
        "Regulatory technology (RegTech) evaluation and selection",
        "Full implementation project management for major regulatory changes",
        "Academic and thought leadership publications"
      ],
      "questions": [],
      "assumptions": "Ongoing retainer, quarterly regulatory change review, EU-focused operations",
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
      "id": "wp-6-4-board-advisory",
      "title": "Board & Senior Management Regulatory Advisory",
      "description": "Ongoing strategic regulatory advisory for board and senior management",
      "bucket_id": "phase-growth",
      "phase_id": "phase-growth",
      "position": 3,
      "status": "open",
      "in_scope": [
        "Quarterly regulatory briefings for board and management",
        "Ad hoc regulatory advisory on strategic decisions",
        "Regulatory implications of new product launches",
        "Senior management and board training on regulatory obligations",
        "Regulatory risk appetite framework advisory",
        "Annual fitness and propriety review support",
        "Regulatory aspects of investor relations (fundraising, IPO readiness)",
        "Peer benchmarking on regulatory compliance maturity",
        "NCA relationship management advisory",
        "Regulatory strategy development for 3-5 year horizon"
      ],
      "out_of_scope": [
        "Non-executive director services",
        "Company secretary services",
        "Investor due diligence support",
        "IPO regulatory workstream management",
        "Regulatory expert witness services"
      ],
      "questions": [],
      "assumptions": "Ongoing retainer, quarterly review cycle, board-level advisory",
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

export const FINTECH_META = {
  name: "Fintech Regulatory & Compliance",
  description: "Standard process model for fintech regulatory mandates. 6 phases, 26 work packages.",
  mandate_type: "compliance" as const
};
