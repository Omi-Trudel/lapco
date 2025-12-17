/**
 * Domain Layer: Invoices
 * Re-exports all invoice domain functions
 */

// Invoice rules
export {
  isInvoiceReviewed,
  canFinalizeReview,
  determineFinalStatus,
  getLineItemStatusCounts,
  hasRejectedLineItems,
  type InvoiceStatus,
  type LineItemStatus,
  type LineItem,
  type Invoice
} from './invoice.rules';

// Invoice calculations
export {
  calculateReviewProgress,
  calculateComparisonStats,
  type ReviewChange,
  type ReviewProgress
} from './invoice.calculations';

// Invoice guards (explicit state validation)
export {
  assertInvoiceNotReviewed,
  assertInvoiceEditable,
  assertInvoiceExists,
  assertAllLineItemsReviewed,
  assertLineItemExists,
  assertLineItemEditable,
  assertCanFinalizeReview,
  assertRejectionHasReason,
  assertValidInvoiceAmount,
  assertValidLineItemAmount,
  assertCanApproveInvoice,
  assertCanRejectInvoice
} from './invoice.guards';
