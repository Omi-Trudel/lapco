/**
 * Domain Layer: External/Bidder State Guards
 * Explicit state precondition validation - returns structured errors, never modifies state
 */

import { ErrorCode } from '@/types/result';
import { guardPass, guardFail, combineGuards, type GuardResult } from '../shared/guards';
import type { RFPInvitation } from '@/types';
import { isConflictRequired, isConflictCompleted } from './conflict.rules';

// ============= CONFLICT CHECK GUARDS =============

/**
 * Assert conflict check is completed (if required)
 */
export function assertConflictCheckCompleted(invitation: RFPInvitation): GuardResult {
  if (isConflictRequired(invitation) && !isConflictCompleted(invitation)) {
    return guardFail(
      ErrorCode.CONFLICT_CHECK_INCOMPLETE,
      'Konfliktprüfung muss zuerst abgeschlossen werden'
    );
  }
  return guardPass();
}

/**
 * Assert no conflict was identified
 */
export function assertNoConflictIdentified(invitation: RFPInvitation): GuardResult {
  if (invitation.status === 'conflict_identified') {
    return guardFail(
      ErrorCode.FORBIDDEN,
      'Zugriff verweigert: Konflikt wurde identifiziert'
    );
  }
  return guardPass();
}

/**
 * Assert conflict check form can be submitted
 */
export function assertCanSubmitConflictCheck(data: {
  conflictsCleared: boolean;
  unableToClearConflicts: boolean;
  hasConflictIdentified: boolean;
  conflictDetails?: string;
}): GuardResult {
  const hasSelection = data.conflictsCleared || data.unableToClearConflicts || data.hasConflictIdentified;
  
  if (!hasSelection) {
    return guardFail(
      ErrorCode.REQUIRED_FIELD_MISSING,
      'Bitte wählen Sie eine Option aus'
    );
  }
  
  if (data.hasConflictIdentified && (!data.conflictDetails || data.conflictDetails.trim().length === 0)) {
    return guardFail(
      ErrorCode.REQUIRED_FIELD_MISSING,
      'Bitte beschreiben Sie den identifizierten Konflikt'
    );
  }
  
  return guardPass();
}

// ============= RFP ACCESS GUARDS =============

/**
 * Assert bidder can access the RFP
 */
export function assertCanAccessRFP(invitation: RFPInvitation): GuardResult {
  return combineGuards(
    assertNoConflictIdentified(invitation),
    assertConflictCheckCompleted(invitation)
  );
}

/**
 * Assert invitation exists and is valid
 */
export function assertInvitationExists(
  invitation: RFPInvitation | null | undefined
): GuardResult {
  if (!invitation) {
    return guardFail(
      ErrorCode.NOT_FOUND,
      'Einladung nicht gefunden'
    );
  }
  return guardPass();
}

/**
 * Assert invitation is still active (not withdrawn/rejected)
 */
export function assertInvitationActive(invitation: RFPInvitation): GuardResult {
  if (invitation.status === 'withdrawn' || invitation.status === 'rejected') {
    return guardFail(
      ErrorCode.FORBIDDEN,
      `Einladung ist nicht mehr aktiv (Status: ${invitation.status})`
    );
  }
  return guardPass();
}

// ============= DEADLINE GUARDS =============

/**
 * Assert deadline has not passed
 * @param deadline - Deadline as ISO string
 * @param currentTimeMs - Current time in milliseconds (REQUIRED for idempotency)
 */
export function assertDeadlineNotPassed(deadline: string | undefined, currentTimeMs: number): GuardResult {
  if (!deadline) {
    return guardPass(); // No deadline means no restriction
  }
  
  const deadlineDate = new Date(deadline);
  
  if (currentTimeMs > deadlineDate.getTime()) {
    return guardFail(
      ErrorCode.DEADLINE_PASSED,
      'Einreichungsfrist ist abgelaufen'
    );
  }
  return guardPass();
}

/**
 * Assert submission is within deadline
 * @param invitation - The RFP invitation
 * @param currentTimeMs - Current time in milliseconds (REQUIRED for idempotency)
 * @param deadline - Optional deadline as ISO string
 */
export function assertCanSubmitProposal(
  invitation: RFPInvitation,
  currentTimeMs: number,
  deadline?: string
): GuardResult {
  return combineGuards(
    assertInvitationActive(invitation),
    assertCanAccessRFP(invitation),
    assertDeadlineNotPassed(deadline, currentTimeMs)
  );
}

// ============= SUBMISSION GUARDS =============

/**
 * Assert proposal can be edited
 */
export function assertProposalEditable(status: string): GuardResult {
  if (status === 'final' || status === 'submitted') {
    return guardFail(
      ErrorCode.INVALID_STATE_TRANSITION,
      'Angebot wurde bereits eingereicht und kann nicht mehr bearbeitet werden'
    );
  }
  return guardPass();
}

/**
 * Assert proposal can be submitted
 * @param invitation - The RFP invitation
 * @param currentTimeMs - Current time in milliseconds (REQUIRED for idempotency)
 * @param deadline - Optional deadline as ISO string
 */
export function assertCanFinalizeProposal(
  invitation: RFPInvitation,
  currentTimeMs: number,
  deadline?: string
): GuardResult {
  return combineGuards(
    assertInvitationActive(invitation),
    assertCanAccessRFP(invitation),
    assertDeadlineNotPassed(deadline, currentTimeMs)
  );
}

// ============= COMPOSITE GUARDS =============

/**
 * Assert external user can view RFP details
 */
export function assertCanViewRFPDetails(
  invitation: RFPInvitation | null | undefined
): GuardResult {
  if (!invitation) {
    return guardFail(ErrorCode.NOT_FOUND, 'Einladung nicht gefunden');
  }
  
  return combineGuards(
    assertInvitationActive(invitation),
    assertCanAccessRFP(invitation)
  );
}
