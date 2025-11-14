import { supabase } from "@/integrations/supabase/client";
import type {
  Invoice,
  InvoiceLineItem,
  InvoiceWithDetails,
  InvoiceRejectionReason,
  CSVInvoiceRow,
  InvoiceSubmissionResult,
  LineType,
} from "@/types/invoice";

/**
 * Service for managing invoices and invoice line items
 */
export class InvoiceService {
  /**
   * Parse CSV file and import invoice data
   */
  static async importInvoiceFromCSV(
    file: File,
    mandateId: string,
    anbieterId: string
  ): Promise<InvoiceSubmissionResult> {
    try {
      const text = await file.text();
      const rows = this.parseCSV(text);

      if (rows.length === 0) {
        return {
          success: false,
          errors: ["CSV file is empty or invalid"],
        };
      }

      // Validate required fields in first row
      const validationErrors = this.validateCSVStructure(rows[0]);
      if (validationErrors.length > 0) {
        return {
          success: false,
          errors: validationErrors,
        };
      }

      // Group rows by invoice (same invoice_number)
      const invoiceData = this.groupCSVRowsByInvoice(rows);

      // Create invoice and line items with provided mandate and anbieter IDs
      const result = await this.createInvoiceFromCSV(
        invoiceData,
        mandateId,
        anbieterId
      );

      return result;
    } catch (error) {
      console.error("Error importing CSV:", error);
      return {
        success: false,
        errors: [
          error instanceof Error ? error.message : "Unknown error occurred",
        ],
      };
    }
  }

  /**
   * Parse CSV text into rows
   */
  private static parseCSV(text: string): CSVInvoiceRow[] {
    const lines = text.split("\n").filter((line) => line.trim());
    if (lines.length < 2) return [];

    const headers = lines[0].split(",").map((h) => h.trim());
    const rows: CSVInvoiceRow[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",").map((v) => v.trim());
      const row: any = {};

      headers.forEach((header, index) => {
        row[header] = values[index] || "";
      });

      rows.push(row as CSVInvoiceRow);
    }

    return rows;
  }

  /**
   * Validate CSV structure has required fields
   */
  private static validateCSVStructure(row: CSVInvoiceRow): string[] {
    const errors: string[] = [];
    const requiredFields = [
      "invoice_number",
      "invoice_date",
      "timesheet_code",
      "line_amount",
    ];

    requiredFields.forEach((field) => {
      if (!row[field as keyof CSVInvoiceRow]) {
        errors.push(`Missing required field: ${field}`);
      }
    });

    return errors;
  }

  /**
   * Group CSV rows by invoice
   */
  private static groupCSVRowsByInvoice(rows: CSVInvoiceRow[]): {
    invoice: CSVInvoiceRow;
    lineItems: CSVInvoiceRow[];
  } {
    // Assume all rows belong to same invoice
    // Mandate and Anbieter IDs are provided separately
    return {
      invoice: rows[0],
      lineItems: rows,
    };
  }

  /**
   * Create invoice and line items from CSV data
   */
  private static async createInvoiceFromCSV(
    data: {
      invoice: CSVInvoiceRow;
      lineItems: CSVInvoiceRow[];
    },
    mandateId: string,
    anbieterId: string
  ): Promise<InvoiceSubmissionResult> {
    const { invoice: invoiceRow, lineItems } = data;

    // Calculate total amount
    const totalAmount = lineItems.reduce((sum, item) => {
      return sum + parseFloat(item.line_amount || "0");
    }, 0);

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, errors: ["User not authenticated"] };
    }

    // Create invoice using provided mandate and anbieter IDs
    const { data: invoice, error: invoiceError } = await supabase
      .from("invoices")
      .insert({
        invoice_number: invoiceRow.invoice_number,
        mandate_id: mandateId,
        anbieter_id: anbieterId,
        invoice_date: invoiceRow.invoice_date,
        currency: invoiceRow.currency || "EUR",
        total_amount: totalAmount,
        submitted_by: user.id,
      })
      .select()
      .single();

    if (invoiceError || !invoice) {
      return {
        success: false,
        errors: [invoiceError?.message || "Failed to create invoice"],
      };
    }

    // Create timesheet line items
    const lineItemsToInsert = lineItems.map((item) => {
      const lineType: LineType = item.billing_period
        ? "fixed_fee"
        : item.hours_worked
        ? "aufwand"
        : "cap";

      return {
        invoice_id: invoice.id,
        timesheet_code: item.timesheet_code,
        line_type: lineType,
        line_amount: parseFloat(item.line_amount),
        narrative: item.narrative,
        hours_worked: item.hours_worked
          ? parseFloat(item.hours_worked)
          : null,
        hourly_rate: item.hourly_rate ? parseFloat(item.hourly_rate) : null,
        lawyer_name: item.lawyer_name,
        seniority_level: item.seniority_level,
        billing_period: item.billing_period,
        status: 'pending' as const,
      };
    });

    const { error: lineItemsError } = await supabase
      .from("timesheet_line_items")
      .insert(lineItemsToInsert);

    if (lineItemsError) {
      // Rollback: delete the invoice
      await supabase.from("invoices").delete().eq("id", invoice.id);

      return {
        success: false,
        errors: [lineItemsError.message || "Failed to create line items"],
      };
    }

    return {
      success: true,
      invoiceId: invoice.id,
      lineItemsImported: lineItems.length,
    };
  }

  /**
   * Get all invoices (optionally filtered by mandate)
   */
  static async getInvoices(
    mandateId?: string
  ): Promise<{ data: InvoiceWithDetails[] | null; error: any }> {
    let query = supabase
      .from("invoices")
      .select(
        `
        *,
        mandate:mandates(id, title),
        anbieter(id, name),
        line_items:timesheet_line_items(*)
      `
      )
      .order("submitted_at", { ascending: false });

    // Apply mandate filter if provided
    if (mandateId) {
      query = query.eq("mandate_id", mandateId);
    }

    const { data: invoices, error } = await query;

    if (error) {
      return { data: null, error };
    }

    return { data: invoices as any, error: null };
  }

  /**
   * @deprecated Use getInvoices() instead
   * Get all invoices for a mandate
   */
  static async getInvoicesForMandate(
    mandateId: string
  ): Promise<{ data: InvoiceWithDetails[] | null; error: any }> {
    return this.getInvoices(mandateId);
  }

  /**
   * Get invoice rejection reasons
   */
  static async getRejectionReasons(): Promise<{
    data: InvoiceRejectionReason[] | null;
    error: any;
  }> {
    const { data, error } = await supabase
      .from("invoice_rejection_reasons")
      .select("*")
      .eq("is_active", true)
      .order("display_order");

    return { data, error };
  }

  /**
   * Review invoice line item
   */
  static async reviewLineItem(
    lineItemId: string,
    action: "approve" | "reject",
    rejectionReason?: string,
    comments?: string
  ): Promise<{ success: boolean; error?: any }> {
    const { error } = await supabase
      .from("timesheet_line_items")
      .update({
        status: action === "approve" ? "approved" : "rejected",
        rejection_reason: rejectionReason,
        reviewer_comments: comments,
      })
      .eq("id", lineItemId);

    if (error) {
      return { success: false, error };
    }

    return { success: true };
  }

  /**
   * Update invoice status after review
   */
  static async updateInvoiceStatus(
    invoiceId: string,
    status: "approved" | "rejected" | "corrections_required",
    rejectionReason?: string,
    comments?: string
  ): Promise<{ success: boolean; error?: any }> {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error } = await supabase
      .from("invoices")
      .update({
        status,
        reviewed_by: user?.id,
        reviewed_at: new Date().toISOString(),
        rejection_reason: rejectionReason,
        reviewer_comments: comments,
      })
      .eq("id", invoiceId);

    if (error) {
      return { success: false, error };
    }

    return { success: true };
  }

  /**
   * Get single invoice with details
   */
  static async getInvoiceById(
    invoiceId: string
  ): Promise<{ data: InvoiceWithDetails | null; error: any }> {
    const { data, error } = await supabase
      .from("invoices")
      .select(
        `
        *,
        mandate:mandates(id, title),
        anbieter(id, name),
        line_items:timesheet_line_items(*)
      `
      )
      .eq("id", invoiceId)
      .single();

    if (error) {
      return { data: null, error };
    }

    return { data: data as any, error: null };
  }

  /**
   * Delete an invoice and all related data (cascade delete)
   * @param invoiceId - UUID of the invoice to delete
   * @returns Success status and optional error message
   */
  static async deleteInvoice(invoiceId: string): Promise<{ 
    success: boolean; 
    error?: string 
  }> {
    try {
      const { error } = await supabase
        .from("invoices")
        .delete()
        .eq("id", invoiceId);

      if (error) {
        console.error("Error deleting invoice:", error);
        return {
          success: false,
          error: error.message
        };
      }

      return { success: true };
    } catch (error) {
      console.error("Error deleting invoice:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error occurred"
      };
    }
  }
}
