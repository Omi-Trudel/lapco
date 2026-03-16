/**
 * Domain Layer: Mandates
 * Pure business logic for mandate management - NO UI or DB dependencies
 */

// ============= TYPES =============

export interface MandateData {
  id: string;
  title: string;
  matter_type: string;
  status: string;
  owner_id: string;
}

export interface MandateValidationResult {
  valid: boolean;
  errors: string[];
}

// ============= MATTER TYPE DETECTION =============

const MATTER_TYPE_KEYWORDS: Record<string, string[]> = {
  'M&A': ['m&a', 'merger', 'acquisition', 'übernahme', 'fusion', 'deal'],
  'Litigation': ['litigation', 'rechtsstreit', 'prozess', 'klage', 'dispute'],
  'IP': ['ip', 'patent', 'trademark', 'copyright', 'marke', 'geistiges eigentum'],
  'Employment': ['employment', 'arbeitsrecht', 'arbeitsvertrag', 'kündigung'],
  'Corporate': ['corporate', 'gesellschaftsrecht', 'gründung', 'satzung'],
  'Real Estate': ['real estate', 'immobilien', 'grundstück', 'miete'],
  'Tax': ['tax', 'steuer', 'steuern', 'finanzamt'],
  'Regulatory': ['regulatory', 'compliance', 'aufsicht', 'regulierung']
};

/**
 * Detect matter type from mandate title
 */
export function detectMatterTypeFromTitle(title: string): string | null {
  const lowerTitle = title.toLowerCase();
  
  for (const [matterType, keywords] of Object.entries(MATTER_TYPE_KEYWORDS)) {
    if (keywords.some(keyword => lowerTitle.includes(keyword))) {
      return matterType;
    }
  }
  
  return null;
}

// ============= VALIDATORS =============

/**
 * Validate mandate creation data
 */
export function validateMandateData(data: Partial<MandateData>): MandateValidationResult {
  const errors: string[] = [];
  
  if (!data.title || data.title.trim().length === 0) {
    errors.push('Titel ist erforderlich');
  }
  
  if (data.title && data.title.length > 255) {
    errors.push('Titel darf maximal 255 Zeichen lang sein');
  }
  
  if (!data.matter_type || data.matter_type.trim().length === 0) {
    errors.push('Matter Type ist erforderlich');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Check if mandate ID is valid UUID format
 */
export function isValidMandateId(id: string | undefined): boolean {
  if (!id) return false;
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id);
}

// ============= STATUS RULES =============

const MANDATE_TERMINAL_STATUSES = ['archived', 'completed', 'cancelled'];
const MANDATE_ACTIVE_STATUSES = ['active', 'in_progress', 'rfpd', 'instructed'];
const MANDATE_EDITABLE_STATUSES = ['draft', 'active', 'in_progress', 'instructed'];

/**
 * Check if mandate is in terminal status
 */
export function isMandateTerminal(status: string): boolean {
  return MANDATE_TERMINAL_STATUSES.includes(status.toLowerCase());
}

/**
 * Check if mandate is active
 */
export function isMandateActive(status: string): boolean {
  return MANDATE_ACTIVE_STATUSES.includes(status.toLowerCase());
}

/**
 * Check if mandate can be edited
 */
export function canEditMandate(status: string): boolean {
  return MANDATE_EDITABLE_STATUSES.includes(status.toLowerCase());
}

/**
 * Get allowed status transitions for mandate
 */
export function getMandateStatusTransitions(currentStatus: string): string[] {
  switch (currentStatus.toLowerCase()) {
    case 'draft':
      return ['active', 'cancelled'];
    case 'active':
      return ['in_progress', 'rfpd', 'completed', 'archived'];
    case 'in_progress':
      return ['active', 'completed', 'archived'];
    case 'rfpd':
      return ['active', 'completed', 'archived'];
    case 'instructed':
      return ['active', 'completed', 'archived'];
    case 'completed':
      return ['archived'];
    default:
      return [];
  }
}

/**
 * Check if status transition is allowed
 */
export function canTransitionMandateTo(currentStatus: string, targetStatus: string): boolean {
  return getMandateStatusTransitions(currentStatus).includes(targetStatus.toLowerCase());
}

// ============================================================================
// Guards (Explicit state validation)
// ============================================================================
export {
  assertMandateEditable,
  assertMandateNotTerminal,
  assertValidMandateTransition,
  assertValidMandateIdFormat,
  assertMandateIdProvided,
  assertValidMandateTitle,
  assertMatterTypeProvided,
  assertMandateDataComplete,
  assertCanUpdateMandate,
  assertCanArchiveMandate
} from './mandate.guards';