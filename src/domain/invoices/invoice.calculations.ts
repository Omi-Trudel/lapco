/**
 * Domain Layer: Invoices - Calculations
 * Pure calculation functions for invoice review progress and statistics
 */

export interface ReviewChange {
  lineItem: {
    id: string;
    status: string;
    [key: string]: any;
  };
  [key: string]: any;
}

export interface ReviewProgress {
  itemsNeedingReview: number;
  reviewedItems: number;
  progressPercentage: number;
  isComplete: boolean;
}

/**
 * Calculate review progress from delta report sections
 */
export function calculateReviewProgress(
  addedChanges: ReviewChange[],
  modifiedChanges: ReviewChange[]
): ReviewProgress {
  const allChanges = [...addedChanges, ...modifiedChanges];
  const itemsNeedingReview = allChanges.length;
  const reviewedItems = allChanges.filter(
    change => change.lineItem.status === 'approved' || change.lineItem.status === 'rejected'
  ).length;
  const progressPercentage = itemsNeedingReview > 0 
    ? (reviewedItems / itemsNeedingReview) * 100 
    : 0;

  return {
    itemsNeedingReview,
    reviewedItems,
    progressPercentage,
    isComplete: reviewedItems === itemsNeedingReview,
  };
}

/**
 * Calculate invoice comparison statistics
 */
export function calculateComparisonStats(comparison: {
  addedCount: number;
  removedCount: number;
  modifiedCount: number;
  totalChanges: number;
  financialImpact: {
    previousTotal: number;
    currentTotal: number;
    delta: number;
    deltaPercentage: number;
  };
}): {
  hasSignificantChanges: boolean;
  primaryChangeType: 'added' | 'removed' | 'modified' | 'none';
  isPositiveFinancialImpact: boolean;
} {
  const { addedCount, removedCount, modifiedCount, totalChanges, financialImpact } = comparison;
  
  let primaryChangeType: 'added' | 'removed' | 'modified' | 'none' = 'none';
  if (totalChanges > 0) {
    if (addedCount >= removedCount && addedCount >= modifiedCount) {
      primaryChangeType = 'added';
    } else if (removedCount >= modifiedCount) {
      primaryChangeType = 'removed';
    } else {
      primaryChangeType = 'modified';
    }
  }

  return {
    hasSignificantChanges: totalChanges > 0,
    primaryChangeType,
    isPositiveFinancialImpact: financialImpact.delta >= 0,
  };
}
