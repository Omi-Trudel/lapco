/**
 * Domain Layer: External/Bidder
 * Re-exports all external bidder domain functions
 */

// Conflict rules
export {
  isConflictRequired,
  isConflictCompleted,
  getConflictStatus,
  canAccessRFP,
  canSubmitConflictCheck,
  getDeadlineStatus,
  type ConflictStatus,
  type DeadlineStatus
} from './conflict.rules';

// Invitation rules
export {
  getInvitationsByStatus,
  calculateSuccessRate,
  getInvitationCounts,
  type InvitationFilterType
} from './invitation.rules';

// External guards (explicit state validation)
export {
  assertConflictCheckCompleted,
  assertNoConflictIdentified,
  assertCanSubmitConflictCheck,
  assertCanAccessRFP,
  assertInvitationExists,
  assertInvitationActive,
  assertDeadlineNotPassed,
  assertCanSubmitProposal,
  assertProposalEditable,
  assertCanFinalizeProposal,
  assertCanViewRFPDetails
} from './external.guards';
