/**
 * Domain Layer: External/Bidder - Conflict Check Rules
 * Pure business logic for conflict check operations
 */

import type { RFPInvitation } from '@/types';

export interface ConflictStatus {
  status: 'not_required' | 'pending' | 'completed' | 'conflict_identified';
  label: string;
  variant: 'outline' | 'secondary' | 'default' | 'destructive';
}

export interface DeadlineStatus {
  status: 'overdue' | 'urgent' | 'normal';
  days: number;
  urgent: boolean;
}

/**
 * Check if conflict check is required for an invitation
 */
export function isConflictRequired(invitation: RFPInvitation): boolean {
  return Boolean(
    invitation.conflict_check_required || 
    (invitation.rfps?.step_data as any)?.conflictCheck
  );
}

/**
 * Check if conflict check has been completed
 */
export function isConflictCompleted(invitation: RFPInvitation): boolean {
  return Boolean(invitation.conflict_check_completed);
}

/**
 * Get the conflict check status for an invitation
 */
export function getConflictStatus(invitation: RFPInvitation): ConflictStatus {
  if (!invitation.conflict_check_required) {
    return { status: 'not_required', label: 'Not Required', variant: 'outline' };
  }
  
  if (invitation.conflict_check_completed) {
    if (invitation.status === 'conflict_identified') {
      return { status: 'conflict_identified', label: 'Conflict Identified', variant: 'destructive' };
    }
    return { status: 'completed', label: 'Completed', variant: 'default' };
  }
  
  return { status: 'pending', label: 'Pending', variant: 'secondary' };
}

/**
 * Check if bidder can access the RFP (after conflict check)
 */
export function canAccessRFP(invitation: RFPInvitation): boolean {
  if (invitation.status === 'conflict_identified') {
    return false;
  }
  
  if (isConflictRequired(invitation) && !isConflictCompleted(invitation)) {
    return false;
  }
  
  return true;
}

/**
 * Determine if conflict check form can be submitted
 */
export function canSubmitConflictCheck(data: {
  conflictsCleared: boolean;
  unableToClearConflicts: boolean;
  hasConflictIdentified: boolean;
  conflictDetails?: string;
}): boolean {
  const hasSelection = data.conflictsCleared || data.unableToClearConflicts || data.hasConflictIdentified;
  const hasRequiredDetails = !data.hasConflictIdentified || (data.conflictDetails?.trim().length || 0) > 0;
  
  return hasSelection && hasRequiredDetails;
}

/**
 * Get deadline status for an invitation
 * @param deadline - Deadline as ISO string
 * @param currentTimeMs - Current time in milliseconds (REQUIRED for idempotency)
 */
export function getDeadlineStatus(deadline: string | undefined, currentTimeMs: number): DeadlineStatus | null {
  if (!deadline) return null;
  
  const deadlineDate = new Date(deadline);
  const daysUntil = Math.ceil((deadlineDate.getTime() - currentTimeMs) / (1000 * 60 * 60 * 24));
  
  if (daysUntil < 0) {
    return { status: 'overdue', days: Math.abs(daysUntil), urgent: true };
  }
  if (daysUntil <= 2) {
    return { status: 'urgent', days: daysUntil, urgent: true };
  }
  return { status: 'normal', days: daysUntil, urgent: false };
}
