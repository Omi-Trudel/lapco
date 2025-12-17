/**
 * Domain Layer: RFP State Guards
 * Explicit state precondition validation - returns structured errors, never modifies state
 */

import { ErrorCode } from '@/types/result';
import { guardPass, guardFail, combineGuards, type GuardResult } from '../shared/guards';
import { isRFPEditable, canSendRFP, canAwardRFP, getRFPNextStatuses } from './index';

// ============= STATUS GUARDS =============

/**
 * Assert RFP is in editable status (draft or open)
 */
export function assertRFPEditable(status: string): GuardResult {
  if (!isRFPEditable(status)) {
    return guardFail(
      ErrorCode.RFP_NOT_EDITABLE,
      `RFP kann nicht bearbeitet werden (Status: ${status})`
    );
  }
  return guardPass();
}

/**
 * Assert RFP can be sent (must be in draft status)
 */
export function assertRFPCanBeSent(status: string): GuardResult {
  if (!canSendRFP(status)) {
    return guardFail(
      ErrorCode.RFP_ALREADY_SENT,
      `RFP wurde bereits versendet (Status: ${status})`
    );
  }
  return guardPass();
}

/**
 * Assert RFP can be awarded (must be in active or closed status)
 */
export function assertRFPCanBeAwarded(status: string): GuardResult {
  if (!canAwardRFP(status)) {
    return guardFail(
      ErrorCode.INVALID_STATE_TRANSITION,
      `RFP kann nicht vergeben werden (Status: ${status})`
    );
  }
  return guardPass();
}

/**
 * Assert RFP status transition is valid
 */
export function assertValidRFPTransition(
  currentStatus: string,
  targetStatus: string
): GuardResult {
  const allowed = getRFPNextStatuses(currentStatus);
  if (!allowed.includes(targetStatus as any)) {
    return guardFail(
      ErrorCode.INVALID_STATE_TRANSITION,
      `Übergang von '${currentStatus}' nach '${targetStatus}' ist nicht erlaubt`
    );
  }
  return guardPass();
}

/**
 * Assert RFP is not in terminal status (awarded, cancelled)
 */
export function assertRFPNotTerminal(status: string): GuardResult {
  if (status === 'awarded' || status === 'cancelled') {
    return guardFail(
      ErrorCode.INVALID_STATE_TRANSITION,
      `RFP ist in einem Endstatus (${status})`
    );
  }
  return guardPass();
}

// ============= ID/DATA GUARDS =============

/**
 * Assert RFP ID is provided
 */
export function assertRFPIdProvided(id: string | undefined | null): GuardResult {
  if (!id) {
    return guardFail(
      ErrorCode.REQUIRED_FIELD_MISSING,
      'RFP-ID ist erforderlich'
    );
  }
  return guardPass();
}

/**
 * Assert valid UUID format for RFP ID
 */
export function assertValidRFPId(id: string): GuardResult {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(id)) {
    return guardFail(
      ErrorCode.INVALID_UUID,
      'Ungültige RFP-ID'
    );
  }
  return guardPass();
}

// ============= BIDDER GUARDS =============

/**
 * Assert at least one bidder is invited
 */
export function assertBiddersInvited(bidderCount: number): GuardResult {
  if (bidderCount < 1) {
    return guardFail(
      ErrorCode.VALIDATION_FAILED,
      'Mindestens ein Bieter muss eingeladen werden'
    );
  }
  return guardPass();
}

/**
 * Assert deadline is in the future
 * @param deadline - Deadline as ISO string
 * @param currentTimeMs - Current time in milliseconds (REQUIRED for idempotency)
 */
export function assertDeadlineInFuture(deadline: string | undefined, currentTimeMs: number): GuardResult {
  if (!deadline) {
    return guardFail(
      ErrorCode.REQUIRED_FIELD_MISSING,
      'Einreichungsfrist ist erforderlich'
    );
  }
  
  const deadlineDate = new Date(deadline);
  if (deadlineDate.getTime() <= currentTimeMs) {
    return guardFail(
      ErrorCode.VALIDATION_FAILED,
      'Einreichungsfrist muss in der Zukunft liegen'
    );
  }
  
  return guardPass();
}

// ============= COMPOSITE GUARDS =============

/**
 * Assert RFP can be sent with all preconditions
 * @param status - Current RFP status
 * @param bidderCount - Number of bidders invited
 * @param deadline - Deadline as ISO string
 * @param currentTimeMs - Current time in milliseconds (REQUIRED for idempotency)
 */
export function assertCanSendRFP(
  status: string,
  bidderCount: number,
  deadline: string | undefined,
  currentTimeMs: number
): GuardResult {
  return combineGuards(
    assertRFPCanBeSent(status),
    assertBiddersInvited(bidderCount),
    assertDeadlineInFuture(deadline, currentTimeMs)
  );
}

/**
 * Assert RFP can be updated
 */
export function assertCanUpdateRFP(
  rfpId: string | undefined,
  status: string
): GuardResult {
  return combineGuards(
    assertRFPIdProvided(rfpId),
    assertValidRFPId(rfpId!),
    assertRFPEditable(status)
  );
}
