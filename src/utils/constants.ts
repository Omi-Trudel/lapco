/**
 * Application-wide constants and configuration
 */

// Default phases for mandate creation
export const DEFAULT_PHASES = [
  { name: "preparation", position: 1 },
  { name: "due_diligence", position: 2 },
  { name: "negotiation", position: 3 },
  { name: "signing", position: 4 },
  { name: "closing", position: 5 },
  { name: "post_closing", position: 6 },
] as const;

// Allowed phase names for validation
export const ALLOWED_PHASE_NAMES = [
  'preparation',
  'due_diligence', 
  'negotiation',
  'signing',
  'closing',
  'post_closing'
] as const;

export type PhaseEnum = typeof ALLOWED_PHASE_NAMES[number];

// Matter types mapping
export const MATTER_TYPE_PATTERNS = {
  "M&A": ["m&a", "merger", "acquisition", "übernahme"],
  "Litigation": ["litigation", "dispute", "streit", "prozess"],
  "Contract": ["contract", "vertrag"],
  "Compliance": ["compliance", "regulatory"],
  "Employment": ["employment", "arbeitsrecht"],
  "Corporate": ["corporate", "gesellschaftsrecht"],
  "Real Estate": ["real estate", "immobilien"],
  "Tax": ["tax", "steuer"],
  "IP": ["ip", "intellectual property", "patent"],
  "Audit": ["audit", "prüfung", "revision"],
  "Antitrust": ["antitrust", "kartell", "wettbewerb", "competition"]
} as const;

// RFP Steps configuration
export const RFP_STEPS = [
  { id: 1, title: "Startpunkt" },
  { id: 2, title: "AI Smart Scoping" },
  { id: 3, title: "Strukturierung" },
  { id: 4, title: "Einstellungen" },
  { id: 5, title: "Kanzlei-Einladung" },
  { id: 6, title: "Review & Versand" },
] as const;

// Status constants
export const MANDATE_STATUS = {
  OPEN: 'open',
  ACTIVE: 'active',
  RFPD: 'rfpd',
  ARCHIVED: 'archived'
} as const;

export const RFP_STATUS = {
  OPEN: 'open',
  SENT: 'sent',
  CLOSED: 'closed',
  CANCELLED: 'cancelled'
} as const;

// Pricing types
export const PRICING_TYPES = {
  AUFWAND: 'aufwand',
  FESTPREIS: 'festpreis',
  CAP: 'cap',
  MIXED: 'mixed'
} as const;

// Default work packages for M&A mandates
export const DEFAULT_MA_WORK_PACKAGES = [
  {
    phase_name: "preparation",
    packages: [
      { title: "Mandatsschreiben erstellen", description: "Entwurf und Finalisierung des Mandatsschreibens" },
      { title: "Team zusammenstellen", description: "Interne und externe Berater identifizieren und beauftragen" },
      { title: "Projektplan erstellen", description: "Zeitplan und Meilensteine definieren" },
      { title: "Vertraulichkeitsvereinbarungen", description: "NDAs mit allen Beteiligten abschließen" }
    ]
  },
  {
    phase_name: "due_diligence",
    packages: [
      { title: "Datenraum aufsetzen", description: "Virtuellen Datenraum strukturieren und einrichten" },
      { title: "Financial Due Diligence", description: "Finanzprüfung durch externe Berater" },
      { title: "Legal Due Diligence", description: "Rechtsprüfung wichtiger Verträge und Compliance" },
      { title: "Commercial Due Diligence", description: "Markt- und Wettbewerbsanalyse" },
      { title: "Tax Due Diligence", description: "Steuerliche Prüfung und Strukturierung" }
    ]
  },
  {
    phase_name: "negotiation",
    packages: [
      { title: "Letter of Intent", description: "LOI verhandeln und unterzeichnen" },
      { title: "Kaufvertragsverhandlung", description: "Share Purchase Agreement aushandeln" },
      { title: "Bewertung finalisieren", description: "Endgültige Unternehmensbewertung" }
    ]
  },
  {
    phase_name: "signing",
    packages: [
      { title: "Signing vorbereiten", description: "Alle Dokumente für Signing zusammenstellen" },
      { title: "Conditions Precedent", description: "Erfüllung der Vollzugsbedingungen überwachen" }
    ]
  },
  {
    phase_name: "closing",
    packages: [
      { title: "Closing durchführen", description: "Vollzug der Transaktion" },
      { title: "Kaufpreiszahlung", description: "Abwicklung der Zahlung" }
    ]
  },
  {
    phase_name: "post_closing",
    packages: [
      { title: "Integration planen", description: "Post-Merger Integration vorbereiten" },
      { title: "Garantien überwachen", description: "Warranty-Claims verwalten" }
    ]
  }
] as const;

// UI Constants
export const UI_CONSTANTS = {
  CARD_HOVER_SCALE: 'hover:scale-105',
  TRANSITION_DEFAULT: 'transition-all duration-200',
  LOADING_DELAY: 300,
  DEBOUNCE_DELAY: 500
} as const;

// Validation constants
export const VALIDATION = {
  MIN_TITLE_LENGTH: 3,
  MAX_TITLE_LENGTH: 100,
  MAX_DESCRIPTION_LENGTH: 500,
  MIN_PASSWORD_LENGTH: 8
} as const;