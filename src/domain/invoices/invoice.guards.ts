/**
 * Domain Layer: Invoice State Guards
 * Explicit state precondition validation - returns structured errors, never modifies state
 */

import { ErrorCode } from '@/types/result';
import { guardPass, guardFail, combineGuards, type GuardResult } from '../shared/guards';
import type { Invoice, LineItem } from './invoice.rules';

// ============= INVOICE STATUS GUARDS =============

/**
 * Assert invoice has not been reviewed yet
 */
export function assertInvoiceNotReviewed(invoice: Invoice): GuardResult {
  if (invoice.status !== 'pending_review') {
    return guardFail(
      ErrorCode.INVOICE_ALREADY_REVIEWED,
      `Rechnung wurde bereits geprüft (Status: ${invoice.status})`
    );
  }
  return guardPass();
}

/**
 * Assert invoice is in a state that allows changes
 */
export function assertInvoiceEditable(invoice: Invoice): GuardResult {
  if (invoice.status === 'approved' || invoice.status === 'rejected') {
    return guardFail(
      ErrorCode.INVALID_STATE_TRANSITION,
      `Rechnung kann nicht mehr bearbeitet werden (Status: ${invoice.status})`
    );
  }
  return guardPass();
}

/**
 * Assert invoice exists
 */
export function assertInvoiceExists(invoice: Invoice | null | undefined): GuardResult {
  if (!invoice) {
    return guardFail(
      ErrorCode.NOT_FOUND,
      'Rechnung nicht gefunden'
    );
  }
  return guardPass();
}

// ============= LINE ITEM GUARDS =============

/**
 * Assert all line items have been reviewed
 */
export function assertAllLineItemsReviewed(lineItems: LineItem[]): GuardResult {
  const pendingCount = lineItems.filter(item => item.status === 'pending').length;
  
  if (pendingCount > 0) {
    return guardFail(
      ErrorCode.VALIDATION_FAILED,
      `${pendingCount} Position(en) noch nicht geprüft`
    );
  }
  return guardPass();
}

/**
 * Assert line item exists
 */
export function assertLineItemExists(lineItem: LineItem | null | undefined): GuardResult {
  if (!lineItem) {
    return guardFail(
      ErrorCode.NOT_FOUND,
      'Rechnungsposition nicht gefunden'
    );
  }
  return guardPass();
}

/**
 * Assert line item can be modified
 */
export function assertLineItemEditable(
  invoice: Invoice,
  lineItem: LineItem
): GuardResult {
  // Invoice must be editable first
  const invoiceCheck = assertInvoiceEditable(invoice);
  if (!invoiceCheck.success) {
    return invoiceCheck;
  }
  
  return guardPass();
}

// ============= REVIEW GUARDS =============

/**
 * Assert invoice review can be finalized
 */
export function assertCanFinalizeReview(invoice: Invoice): GuardResult {
  const lineItems = invoice.line_items || [];
  
  return combineGuards(
    assertInvoiceNotReviewed(invoice),
    assertAllLineItemsReviewed(lineItems)
  );
}

/**
 * Assert rejection has required reason
 */
export function assertRejectionHasReason(
  action: 'approved' | 'rejected',
  reason?: string
): GuardResult {
  if (action === 'rejected' && (!reason || reason.trim().length === 0)) {
    return guardFail(
      ErrorCode.REQUIRED_FIELD_MISSING,
      'Ablehnungsgrund ist erforderlich'
    );
  }
  return guardPass();
}

// ============= AMOUNT GUARDS =============

/**
 * Assert invoice amount is positive
 */
export function assertValidInvoiceAmount(amount: number): GuardResult {
  if (amount <= 0) {
    return guardFail(
      ErrorCode.VALIDATION_FAILED,
      'Rechnungsbetrag muss größer als 0 sein'
    );
  }
  return guardPass();
}

/**
 * Assert line item amount is valid
 */
export function assertValidLineItemAmount(amount: number): GuardResult {
  if (amount < 0) {
    return guardFail(
      ErrorCode.VALIDATION_FAILED,
      'Positionsbetrag darf nicht negativ sein'
    );
  }
  return guardPass();
}

// ============= COMPOSITE GUARDS =============

/**
 * Assert can approve invoice
 */
export function assertCanApproveInvoice(invoice: Invoice | null | undefined): GuardResult {
  if (!invoice) {
    return guardFail(ErrorCode.NOT_FOUND, 'Rechnung nicht gefunden');
  }
  
  return combineGuards(
    assertInvoiceNotReviewed(invoice),
    assertAllLineItemsReviewed(invoice.line_items || [])
  );
}

/**
 * Assert can reject invoice
 */
export function assertCanRejectInvoice(
  invoice: Invoice | null | undefined,
  reason?: string
): GuardResult {
  if (!invoice) {
    return guardFail(ErrorCode.NOT_FOUND, 'Rechnung nicht gefunden');
  }
  
  return combineGuards(
    assertInvoiceNotReviewed(invoice),
    assertRejectionHasReason('rejected', reason)
  );
}
