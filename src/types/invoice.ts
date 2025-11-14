/**
 * TypeScript types for Invoice Management System
 */

export type InvoiceStatus = 'draft' | 'pending_review' | 'approved' | 'rejected' | 'corrections_required';
export type LineItemStatus = 'pending' | 'pending_review' | 'approved' | 'rejected' | 'auto_rejected' | 'resubmitted';
export type LineType = 'aufwand' | 'cap' | 'fixed_fee';

export interface Invoice {
  id: string;
  invoice_number: string;
  mandate_id: string;
  anbieter_id: string;
  invoice_date: string;
  currency: string;
  total_amount: number;
  status: InvoiceStatus;
  submitted_by?: string;
  submitted_at?: string;
  reviewed_by?: string;
  reviewed_at?: string;
  rejection_reason?: string;
  reviewer_comments?: string;
  parent_invoice_id?: string;
  version_number: number;
  project_name?: string;
  purchasing_number?: string;
  billing_period_from?: string;
  billing_period_to?: string;
  created_at: string;
  updated_at: string;
}

// Timesheet line item (detailed service records)
export interface TimesheetLineItem {
  id: string;
  invoice_id: string;
  line_item_id?: string;
  timesheet_code: string;
  line_type: LineType;
  line_amount: number;
  entry_date?: string;
  narrative?: string;
  hours_worked?: number;
  hourly_rate?: number;
  lawyer_name?: string;
  seniority_level?: string;
  billing_period?: string;
  status: LineItemStatus;
  version_number?: number;
  line_hash?: string;
  ai_confidence_score?: number;
  ai_predicted_reasons?: any[];
  ai_analysis_id?: string;
  rejection_reason_id?: string;
  rejection_reason?: string;
  rejection_comments?: string;
  reviewer_comments?: string;
  created_at: string;
  updated_at: string;
}

// Summary-level invoice line item (fees, disbursements, etc.)
export interface InvoiceSummaryLineItem {
  id: string;
  invoice_id: string;
  line_type: 'fees' | 'disbursements' | 'travel_expenses' | 'other';
  description?: string;
  amount: number;
  tax_amount?: number;
  total_amount: number;
  display_order?: number;
  created_at: string;
  updated_at: string;
}

// Keep InvoiceLineItem as alias for backward compatibility
export type InvoiceLineItem = TimesheetLineItem;

export interface InvoiceRejectionReason {
  id: string;
  reason_code: string;
  reason_label: string;
  requires_detailed_comment: boolean;
  display_order: number;
  is_active: boolean;
  created_at: string;
}

export interface InvoiceWithDetails extends Invoice {
  line_items: InvoiceLineItem[];
  mandate?: {
    id: string;
    title: string;
  };
  anbieter?: {
    id: string;
    name: string;
  };
}

export interface CSVInvoiceRow {
  invoice_number: string;
  invoice_date: string;
  currency?: string;
  timesheet_code: string;
  line_amount: string;
  // Aufwand/Cap fields
  narrative?: string;
  hours_worked?: string;
  hourly_rate?: string;
  lawyer_name?: string;
  seniority_level?: string;
  // Fixed Fee fields
  billing_period?: string;
  // Legacy fields (no longer required, kept for backwards compatibility)
  mandate_id?: string;
  Anbieter_id?: string;
}

export interface InvoiceReviewAction {
  invoiceId: string;
  lineItemId: string;
  action: 'approve' | 'reject';
  rejectionReason?: string;
  comments?: string;
}

export interface InvoiceSubmissionResult {
  success: boolean;
  invoiceId?: string;
  errors?: string[];
  warningCount?: number;
  lineItemsImported?: number;
}
