import { Proposal } from '@/lib/proposalCalculations';

export const proposalData: {
  phases: Array<{ id: string; name: string }>;
  proposals: Proposal[];
} = {
  "phases": [
    {"id":"P1","name":"Phase 1: Vorbereitung"},
    {"id":"P2","name":"Phase 2: Due Diligence"},
    {"id":"P3","name":"Phase 3: Verhandlung"},
    {"id":"P4","name":"Phase 4: Signing"},
    {"id":"P5","name":"Phase 5: Closing"},
    {"id":"P6","name":"Phase 6: Post-Closing"}
  ],
  "proposals": [
    {
      "id":"propA",
      "mask":"Firma A",
      "submitted_at":"2025-08-01T10:00:00Z",
      "currency":"EUR",
      "total_price": 260000,
      "items":[
        {"phase_id":"P1","code":"KICKOFF","label":"Mandats-Kickoff & Governance","fee_model":"Festpreis","item_price": 15000, "comparison_relevant": true},
        {"phase_id":"P1","code":"SCOPING","label":"Mandats-Scoping & Budget","fee_model":"Aufwand","item_price": null, "hours_estimate": 20, "comparison_relevant": true},
        {"phase_id":"P1","code":"LOI","label":"LOI / Term Sheet","fee_model":"Festpreis","item_price": 25000, "comparison_relevant": true},
        {"phase_id":"P2","code":"DD_CORP","label":"Corporate DD","fee_model":"Aufwand","item_price": null, "hours_estimate": 120, "comparison_relevant": true},
        {"phase_id":"P2","code":"DD_COMMERCIAL","label":"Commercial Contracts","fee_model":"Aufwand","item_price": null, "hours_estimate": 80, "comparison_relevant": true},
        {"phase_id":"P2","code":"DD_EMPLOYMENT","label":"Employment & Benefits","fee_model":"Festpreis","item_price": 35000, "comparison_relevant": true},
        {"phase_id":"P3","code":"SPA","label":"SPA Draft & Neg.","fee_model":"Festpreis","item_price": 90000, "comparison_relevant": true},
        {"phase_id":"P3","code":"ANCILLARY","label":"Ancillary Agreements","fee_model":"Aufwand","item_price": null, "hours_estimate": 60, "comparison_relevant": true},
        {"phase_id":"P4","code":"SIGNING","label":"Signing Logistics","fee_model":"Festpreis","item_price": 12000, "comparison_relevant": true},
        {"phase_id":"P5","code":"CLOSING","label":"Closing Session Management","fee_model":"Festpreis","item_price": 18000, "comparison_relevant": true},
        {"phase_id":"P6","code":"POST_CLOSING","label":"Working-Capital Berechnung","fee_model":"Aufwand","item_price": null, "hours_estimate": 40, "comparison_relevant": true}
      ],
      "rate_matrix": {
        "Equity Partner": 420,
        "Partner": 360,
        "Associate 9": 240,
        "Associate 8": 220,
        "Associate 1": 95
      },
      "terms":{"payment_terms":"30 days","cap":null,"exclusions":["Tax due diligence not included"]}
    },
    {
      "id":"propB",
      "mask":"Firma B",
      "submitted_at":"2025-08-01T09:40:00Z",
      "currency":"EUR",
      "total_price": 210000,
      "items":[
        {"phase_id":"P1","code":"KICKOFF","label":"Mandats-Kickoff & Governance","fee_model":"Festpreis","item_price": 12000, "comparison_relevant": true},
        {"phase_id":"P1","code":"SCOPING","label":"Mandats-Scoping & Budget","fee_model":"Festpreis","item_price": 8000, "comparison_relevant": true},
        {"phase_id":"P1","code":"LOI","label":"LOI / Term Sheet","fee_model":"Festpreis","item_price": 20000, "comparison_relevant": true},
        {"phase_id":"P2","code":"DD_CORP","label":"Corporate DD","fee_model":"Festpreis","item_price":60000,"comparison_relevant":true},
        {"phase_id":"P2","code":"DD_COMMERCIAL","label":"Commercial Contracts","fee_model":"Aufwand","item_price": null, "hours_estimate": 70, "comparison_relevant": true},
        {"phase_id":"P2","code":"DD_EMPLOYMENT","label":"Employment & Benefits","fee_model":"Festpreis","item_price": 28000, "comparison_relevant": true},
        {"phase_id":"P3","code":"SPA","label":"SPA Draft & Neg.","fee_model":"Aufwand","item_price":null,"hours_estimate":150,"comparison_relevant":true},
        {"phase_id":"P3","code":"ANCILLARY","label":"Ancillary Agreements","fee_model":"Festpreis","item_price": 45000, "comparison_relevant": true},
        {"phase_id":"P4","code":"SIGNING","label":"Signing Logistics","fee_model":"Festpreis","item_price": 10000, "comparison_relevant": true},
        {"phase_id":"P5","code":"CLOSING","label":"Closing Session Management","fee_model":"Festpreis","item_price": 15000, "comparison_relevant": true},
        {"phase_id":"P6","code":"POST_CLOSING","label":"Working-Capital Berechnung","fee_model":"Aufwand","item_price": null, "hours_estimate": 35, "comparison_relevant": true}
      ],
      "rate_matrix":{"Equity Partner":480,"Partner":380,"Associate 9":260,"Associate 1":110},
      "terms":{"payment_terms":"Net 30","cap":250000,"exclusions":[]}
    },
    {
      "id":"propC",
      "mask":"Firma C",
      "submitted_at":"2025-08-01T11:05:00Z",
      "currency":"EUR",
      "total_price": 305000,
      "items":[
        {"phase_id":"P1","code":"KICKOFF","label":"Mandats-Kickoff & Governance","fee_model":"Aufwand","item_price": null, "hours_estimate": 25, "comparison_relevant": true},
        {"phase_id":"P1","code":"SCOPING","label":"Mandats-Scoping & Budget","fee_model":"Festpreis","item_price": 12000, "comparison_relevant": true},
        {"phase_id":"P1","code":"LOI","label":"LOI / Term Sheet","fee_model":"Festpreis","item_price": 30000, "comparison_relevant": true},
        {"phase_id":"P2","code":"DD_CORP","label":"Corporate DD","fee_model":"Aufwand","item_price":null,"hours_estimate":140,"comparison_relevant":true},
        {"phase_id":"P2","code":"DD_COMMERCIAL","label":"Commercial Contracts","fee_model":"Festpreis","item_price": 45000, "comparison_relevant": true},
        {"phase_id":"P2","code":"DD_EMPLOYMENT","label":"Employment & Benefits","fee_model":"Aufwand","item_price": null, "hours_estimate": 50, "comparison_relevant": true},
        {"phase_id":"P3","code":"SPA","label":"SPA Draft & Neg.","fee_model":"Festpreis","item_price":120000,"comparison_relevant":true},
        {"phase_id":"P3","code":"ANCILLARY","label":"Ancillary Agreements","fee_model":"Aufwand","item_price": null, "hours_estimate": 80, "comparison_relevant": true},
        {"phase_id":"P4","code":"SIGNING","label":"Signing Logistics","fee_model":"Festpreis","item_price": 15000, "comparison_relevant": true},
        {"phase_id":"P5","code":"CLOSING","label":"Closing Session Management","fee_model":"Festpreis","item_price": 22000, "comparison_relevant": true},
        {"phase_id":"P6","code":"POST_CLOSING","label":"Working-Capital Berechnung","fee_model":"Festpreis","item_price": 18000, "comparison_relevant": true}
      ],
      "rate_matrix":{"Equity Partner":400,"Partner":340,"Associate 9":230,"Associate 1":100},
      "terms":{"payment_terms":"50% on signing","cap":null,"exclusions":["IP transfer fees"]}
    },
    {
      "id":"propD",
      "mask":"Firma D",
      "submitted_at":"2025-08-01T10:30:00Z",
      "currency":"EUR",
      "total_price": 195000,
      "items":[
        {"phase_id":"P1","code":"KICKOFF","label":"Mandats-Kickoff & Governance","fee_model":"Festpreis","item_price": 10000, "comparison_relevant": true},
        {"phase_id":"P1","code":"SCOPING","label":"Mandats-Scoping & Budget","fee_model":"Festpreis","item_price": 6000, "comparison_relevant": true},
        {"phase_id":"P1","code":"LOI","label":"LOI / Term Sheet","fee_model":"Festpreis","item_price": 18000, "comparison_relevant": true},
        {"phase_id":"P2","code":"DD_CORP","label":"Corporate DD","fee_model":"Festpreis","item_price":55000,"comparison_relevant":true},
        {"phase_id":"P2","code":"DD_COMMERCIAL","label":"Commercial Contracts","fee_model":"Festpreis","item_price": 32000, "comparison_relevant": true},
        {"phase_id":"P2","code":"DD_EMPLOYMENT","label":"Employment & Benefits","fee_model":"Festpreis","item_price": 25000, "comparison_relevant": true},
        {"phase_id":"P3","code":"SPA","label":"SPA Draft & Neg.","fee_model":"Festpreis","item_price":75000,"comparison_relevant":true},
        {"phase_id":"P3","code":"ANCILLARY","label":"Ancillary Agreements","fee_model":"Festpreis","item_price": 35000, "comparison_relevant": true},
        {"phase_id":"P4","code":"SIGNING","label":"Signing Logistics","fee_model":"Festpreis","item_price": 8000, "comparison_relevant": true},
        {"phase_id":"P5","code":"CLOSING","label":"Closing Session Management","fee_model":"Festpreis","item_price": 12000, "comparison_relevant": true},
        {"phase_id":"P6","code":"POST_CLOSING","label":"Working-Capital Berechnung","fee_model":"Festpreis","item_price": 14000, "comparison_relevant": true}
      ],
      "rate_matrix":{},
      "terms":{"payment_terms":"Net 45","cap":null,"exclusions":[]}
    }
  ]
};