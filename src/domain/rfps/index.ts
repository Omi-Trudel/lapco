/**
 * Domain Layer: RFP & Mandate Rules
 * Pure business logic for RFP and mandate workflows - NO UI or DB dependencies
 */

// ============= RFP STATUS RULES =============

export type RFPStatus = 'draft' | 'open' | 'active' | 'closed' | 'awarded' | 'cancelled';

export function isRFPEditable(status: string): boolean {
  return status === 'draft' || status === 'open';
}

export function canSendRFP(status: string): boolean {
  return status === 'draft';
}

export function canAwardRFP(status: string): boolean {
  return status === 'active' || status === 'closed';
}

export function getRFPNextStatuses(currentStatus: string): RFPStatus[] {
  switch (currentStatus) {
    case 'draft': return ['open', 'cancelled'];
    case 'open': return ['active', 'cancelled'];
    case 'active': return ['closed', 'cancelled'];
    case 'closed': return ['awarded', 'active'];
    default: return [];
  }
}

// ============= MANDATE STATUS RULES =============

export type MandateStatus = 'open' | 'active' | 'rfpd' | 'archived' | 'instructed';

export function isMandateEditable(status: string): boolean {
  return status !== 'archived';
}

export function canCreateRFP(status: string): boolean {
  return status === 'open' || status === 'active';
}

export function getMandateNextStatuses(currentStatus: string): MandateStatus[] {
  switch (currentStatus) {
    case 'open': return ['active', 'archived'];
    case 'active': return ['rfpd', 'archived'];
    case 'rfpd': return ['archived'];
    default: return [];
  }
}

// ============= MATTER TYPE DETECTION =============

const MATTER_TYPE_KEYWORDS: Record<string, string[]> = {
  'M&A': ['m&a', 'merger', 'acquisition', 'übernahme', 'fusion'],
  'Litigation': ['litigation', 'dispute', 'streit', 'prozess', 'klage'],
  'IP': ['ip', 'patent', 'trademark', 'marke', 'intellectual'],
  'Employment': ['employment', 'arbeitsrecht', 'labor', 'hr'],
  'Real Estate': ['real estate', 'immobilie', 'property', 'grundstück'],
  'Corporate': ['corporate', 'gesellschaft', 'gmbh', 'ag'],
  'Regulatory': ['regulatory', 'compliance', 'regulierung'],
  'Finance': ['finance', 'banking', 'kredit', 'loan']
};

export function detectMatterType(title: string): string {
  const lowerTitle = title.toLowerCase();
  
  for (const [type, keywords] of Object.entries(MATTER_TYPE_KEYWORDS)) {
    if (keywords.some(kw => lowerTitle.includes(kw))) {
      return type;
    }
  }
  
  return 'Other';
}

// ============= VALIDATION =============

export interface MandateValidation {
  valid: boolean;
  errors: string[];
}

export function validateMandateData(data: { title?: string; matter_type?: string }): MandateValidation {
  const errors: string[] = [];
  
  if (!data.title || data.title.trim().length === 0) {
    errors.push('Titel ist erforderlich');
  }
  
  if (!data.matter_type || data.matter_type.trim().length === 0) {
    errors.push('Mandatstyp ist erforderlich');
  }
  
  return { valid: errors.length === 0, errors };
}

export function isValidUUID(id: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id);
}

// ============================================================================
// Guards (Explicit state validation)
// ============================================================================
export {
  assertRFPEditable,
  assertRFPCanBeSent,
  assertRFPCanBeAwarded,
  assertValidRFPTransition,
  assertRFPNotTerminal,
  assertRFPIdProvided,
  assertValidRFPId,
  assertBiddersInvited,
  assertDeadlineInFuture,
  assertCanSendRFP,
  assertCanUpdateRFP
} from './rfp.guards';
