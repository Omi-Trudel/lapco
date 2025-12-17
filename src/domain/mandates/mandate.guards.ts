/**
 * Domain Layer: Mandate State Guards
 * Explicit state precondition validation - returns structured errors, never modifies state
 */

import { ErrorCode } from '@/types/result';
import { guardPass, guardFail, combineGuards, type GuardResult } from '../shared/guards';
import { 
  canEditMandate, 
  isMandateTerminal, 
  canTransitionMandateTo,
  isValidMandateId 
} from './index';

// ============= STATUS GUARDS =============

/**
 * Assert mandate is in editable status
 */
export function assertMandateEditable(status: string): GuardResult {
  if (!canEditMandate(status)) {
    return guardFail(
      ErrorCode.MANDATE_NOT_EDITABLE,
      `Mandat kann nicht bearbeitet werden (Status: ${status})`
    );
  }
  return guardPass();
}

/**
 * Assert mandate is not in terminal status (archived, completed, cancelled)
 */
export function assertMandateNotTerminal(status: string): GuardResult {
  if (isMandateTerminal(status)) {
    return guardFail(
      ErrorCode.INVALID_STATE_TRANSITION,
      `Mandat ist in einem Endstatus (${status})`
    );
  }
  return guardPass();
}

/**
 * Assert status transition is valid
 */
export function assertValidMandateTransition(
  currentStatus: string,
  targetStatus: string
): GuardResult {
  if (!canTransitionMandateTo(currentStatus, targetStatus)) {
    return guardFail(
      ErrorCode.INVALID_STATE_TRANSITION,
      `Übergang von '${currentStatus}' nach '${targetStatus}' ist nicht erlaubt`
    );
  }
  return guardPass();
}

// ============= ID GUARDS =============

/**
 * Assert mandate ID is a valid UUID
 */
export function assertValidMandateIdFormat(id: string | undefined): GuardResult {
  if (!isValidMandateId(id)) {
    return guardFail(
      ErrorCode.INVALID_UUID,
      'Ungültige Mandats-ID'
    );
  }
  return guardPass();
}

/**
 * Assert mandate ID is provided (not empty/undefined)
 */
export function assertMandateIdProvided(id: string | undefined | null): GuardResult {
  if (!id) {
    return guardFail(
      ErrorCode.REQUIRED_FIELD_MISSING,
      'Mandats-ID ist erforderlich'
    );
  }
  return guardPass();
}

// ============= DATA GUARDS =============

/**
 * Assert mandate title is valid
 */
export function assertValidMandateTitle(title: string | undefined): GuardResult {
  if (!title || title.trim().length === 0) {
    return guardFail(
      ErrorCode.REQUIRED_FIELD_MISSING,
      'Titel ist erforderlich'
    );
  }
  
  if (title.length > 255) {
    return guardFail(
      ErrorCode.VALIDATION_FAILED,
      'Titel darf maximal 255 Zeichen lang sein'
    );
  }
  
  return guardPass();
}

/**
 * Assert matter type is provided
 */
export function assertMatterTypeProvided(matterType: string | undefined): GuardResult {
  if (!matterType || matterType.trim().length === 0) {
    return guardFail(
      ErrorCode.REQUIRED_FIELD_MISSING,
      'Matter Type ist erforderlich'
    );
  }
  return guardPass();
}

/**
 * Assert mandate data is complete for creation
 */
export function assertMandateDataComplete(data: {
  title?: string;
  matter_type?: string;
}): GuardResult {
  return combineGuards(
    assertValidMandateTitle(data.title),
    assertMatterTypeProvided(data.matter_type)
  );
}

// ============= COMPOSITE GUARDS =============

/**
 * Assert mandate can be updated
 */
export function assertCanUpdateMandate(
  mandateId: string | undefined,
  currentStatus: string
): GuardResult {
  return combineGuards(
    assertMandateIdProvided(mandateId),
    assertValidMandateIdFormat(mandateId),
    assertMandateEditable(currentStatus)
  );
}

/**
 * Assert mandate can be deleted/archived
 */
export function assertCanArchiveMandate(currentStatus: string): GuardResult {
  return assertMandateNotTerminal(currentStatus);
}
