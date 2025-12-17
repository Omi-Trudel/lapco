/**
 * Domain Layer: External/Bidder - Invitation Rules
 * Pure business logic for filtering and managing invitations
 */

import type { RFPInvitation } from '@/types';
import { isConflictRequired, isConflictCompleted } from './conflict.rules';

export type InvitationFilterType = 'all' | 'conflict_check' | 'active' | 'conflicts' | 'submitted';

/**
 * Filter invitations by status category
 */
export function getInvitationsByStatus(
  invitations: RFPInvitation[], 
  filterType: InvitationFilterType
): RFPInvitation[] {
  switch (filterType) {
    case 'conflict_check':
      return invitations.filter(inv => 
        isConflictRequired(inv) && !isConflictCompleted(inv)
      );
    case 'active':
      return invitations.filter(inv => 
        ['pending', 'accessed'].includes(inv.status) && 
        inv.status !== 'conflict_identified' &&
        (!isConflictRequired(inv) || isConflictCompleted(inv))
      );
    case 'conflicts':
      return invitations.filter(inv => inv.status === 'conflict_identified');
    case 'submitted':
      return invitations.filter(inv => ['submitted', 'completed'].includes(inv.status));
    default:
      return invitations;
  }
}

/**
 * Calculate success rate from invitations
 */
export function calculateSuccessRate(invitations: RFPInvitation[]): number {
  if (invitations.length === 0) return 0;
  const submittedCount = invitations.filter(inv => 
    ['submitted', 'completed'].includes(inv.status)
  ).length;
  return Math.round((submittedCount / invitations.length) * 100);
}

/**
 * Get counts for all invitation categories
 */
export function getInvitationCounts(invitations: RFPInvitation[]): {
  conflictCheck: number;
  active: number;
  conflicts: number;
  submitted: number;
  total: number;
} {
  return {
    conflictCheck: getInvitationsByStatus(invitations, 'conflict_check').length,
    active: getInvitationsByStatus(invitations, 'active').length,
    conflicts: getInvitationsByStatus(invitations, 'conflicts').length,
    submitted: getInvitationsByStatus(invitations, 'submitted').length,
    total: invitations.length,
  };
}
