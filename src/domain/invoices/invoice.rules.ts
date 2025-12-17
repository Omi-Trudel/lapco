/**
 * Domain Layer: Invoices - Business Rules
 * Pure business logic for invoice status and review operations
 */

export type InvoiceStatus = 'pending_review' | 'approved' | 'rejected' | 'draft';
export type LineItemStatus = 'pending' | 'approved' | 'rejected';

export interface LineItem {
  id: string;
  status: LineItemStatus;
  [key: string]: any;
}

export interface Invoice {
  id: string;
  status: InvoiceStatus;
  line_items?: LineItem[];
  reviewed_at?: string | null;
  [key: string]: any;
}

/**
 * Check if an invoice has been reviewed
 */
export function isInvoiceReviewed(invoice: Invoice): boolean {
  return invoice.status !== 'pending_review';
}

/**
 * Check if invoice review can be finalized
 */
export function canFinalizeReview(invoice: Invoice): boolean {
  const lineItems = invoice.line_items || [];
  const pendingCount = lineItems.filter(item => item.status === 'pending').length;
  return pendingCount === 0 && !isInvoiceReviewed(invoice);
}

/**
 * Determine the final status after review
 */
export function determineFinalStatus(lineItems: LineItem[]): InvoiceStatus {
  const rejectedCount = lineItems.filter(item => item.status === 'rejected').length;
  return rejectedCount > 0 ? 'rejected' : 'approved';
}

/**
 * Get line item status counts
 */
export function getLineItemStatusCounts(lineItems: LineItem[]): {
  approved: number;
  rejected: number;
  pending: number;
  total: number;
} {
  return {
    approved: lineItems.filter(item => item.status === 'approved').length,
    rejected: lineItems.filter(item => item.status === 'rejected').length,
    pending: lineItems.filter(item => item.status === 'pending').length,
    total: lineItems.length,
  };
}

/**
 * Check if any line items are rejected
 */
export function hasRejectedLineItems(lineItems: LineItem[]): boolean {
  return lineItems.some(item => item.status === 'rejected');
}
