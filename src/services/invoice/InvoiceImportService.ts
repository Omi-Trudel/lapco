import { supabase } from "@/integrations/supabase/client";
import { z } from "zod";
import type {
  Invoice,
  TimesheetLineItem,
  LineType,
  CSVInvoiceRow,
} from "@/types/invoice";
import crypto from "crypto-js";

/**
 * Enhanced CSV row schema with all required fields
 */
const csvRowSchema = z.object({
  invoice_number: z.string().trim().min(1, "Invoice number is required").max(100),
  invoice_date: z.string().trim().min(1, "Invoice date is required"),
  line_item_id: z.string().trim().max(100).optional(),
  timesheet_code: z.string().trim().min(1, "Timesheet code is required").max(50),
  line_amount: z.string().trim().min(1, "Line amount is required"),
  entry_date: z.string().trim().optional(),
  currency: z.string().trim().max(3).optional().default("EUR"),
  // Aufwand/Cap fields
  narrative: z.string().trim().max(2000).optional(),
  hours_worked: z.string().trim().optional(),
  hourly_rate: z.string().trim().optional(),
  lawyer_name: z.string().trim().max(200).optional(),
  seniority_level: z.string().trim().max(100).optional(),
  // Fixed Fee fields
  billing_period: z.string().trim().max(100).optional(),
  // Optional invoice header fields
  project_name: z.string().trim().max(500).optional(),
  purchasing_number: z.string().trim().max(100).optional(),
  billing_period_from: z.string().trim().optional(),
  billing_period_to: z.string().trim().optional(),
});

export interface ImportValidationError {
  row: number;
  field: string;
  message: string;
  value?: string;
}

export interface InvoiceImportResult {
  success: boolean;
  invoiceId?: string;
  isResubmission: boolean;
  previousVersion?: number;
  newVersion?: number;
  lineItemsProcessed: number;
  lineItemsChanged?: number;
  lineItemsAdded?: number;
  lineItemsRemoved?: number;
  errors?: ImportValidationError[];
  warnings?: string[];
}

export interface ParsedInvoiceData {
  header: {
    invoice_number: string;
    invoice_date: string;
    currency: string;
    project_name?: string;
    purchasing_number?: string;
    billing_period_from?: string;
    billing_period_to?: string;
  };
  lineItems: Array<{
    line_item_id: string;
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
    line_hash: string;
  }>;
}

/**
 * Enhanced Invoice Import Service with version tracking and line hashing
 */
export class InvoiceImportService {
  /**
   * Parse and import CSV file with full validation and version tracking
   */
  static async importFromCSV(
    file: File,
    mandateId: string,
    anbieterId: string
  ): Promise<InvoiceImportResult> {
    try {
      // Step 1: Parse CSV file
      const text = await file.text();
      const rows = this.parseCSV(text);

      if (rows.length === 0) {
        return {
          success: false,
          isResubmission: false,
          lineItemsProcessed: 0,
          errors: [{ row: 0, field: "file", message: "CSV file is empty" }],
        };
      }

      // Step 2: Validate CSV structure and data
      const validationResult = this.validateCSVData(rows);
      if (!validationResult.valid) {
        return {
          success: false,
          isResubmission: false,
          lineItemsProcessed: 0,
          errors: validationResult.errors,
        };
      }

      // Step 3: Parse and structure invoice data
      const invoiceData = this.parseInvoiceData(rows);

      // Step 4: Get project name from mandate
      const { data: mandate } = await supabase
        .from("mandates")
        .select("title")
        .eq("id", mandateId)
        .maybeSingle();

      if (mandate?.title && !invoiceData.header.project_name) {
        invoiceData.header.project_name = mandate.title;
      }

      // Step 5: Check for existing invoice (resubmission detection)
      const existingInvoice = await this.findExistingInvoice(
        invoiceData.header.invoice_number,
        mandateId,
        anbieterId
      );

      // Step 6: Process invoice (create new or update existing)
      if (existingInvoice) {
        // Auto-detect: Use the mandate/anbieter from the existing invoice
        // This ensures all versions are linked to the same context
        return await this.processResubmission(
          existingInvoice,
          invoiceData,
          existingInvoice.mandate_id,
          existingInvoice.anbieter_id
        );
      } else {
        return await this.processNewInvoice(
          invoiceData,
          mandateId,
          anbieterId
        );
      }
    } catch (error) {
      console.error("Error importing invoice:", error);
      return {
        success: false,
        isResubmission: false,
        lineItemsProcessed: 0,
        errors: [
          {
            row: 0,
            field: "system",
            message: error instanceof Error ? error.message : "Unknown error",
          },
        ],
      };
    }
  }

  /**
   * Parse CSV text into structured rows
   */
  private static parseCSV(text: string): any[] {
    const lines = text.split(/\r?\n/).filter((line) => line.trim());
    if (lines.length < 2) return [];

    const headers = lines[0]
      .split(",")
      .map((h) => h.trim().replace(/^"|"$/g, ""));
    const rows: any[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = this.parseCSVLine(lines[i]);
      const row: any = {};

      headers.forEach((header, index) => {
        row[header] = values[index]?.trim() || "";
      });

      rows.push(row);
    }

    return rows;
  }

  /**
   * Parse a single CSV line handling quoted values
   */
  private static parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = "";
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === "," && !inQuotes) {
        result.push(current);
        current = "";
      } else {
        current += char;
      }
    }

    result.push(current);
    return result;
  }

  /**
   * Validate CSV data using zod schema
   */
  private static validateCSVData(rows: any[]): {
    valid: boolean;
    errors?: ImportValidationError[];
  } {
    const errors: ImportValidationError[] = [];

    rows.forEach((row, index) => {
      const result = csvRowSchema.safeParse(row);

      if (!result.success) {
        result.error.errors.forEach((err) => {
          errors.push({
            row: index + 2, // +2 because index is 0-based and we skip header
            field: err.path.join("."),
            message: err.message,
            value: row[err.path[0]],
          });
        });
      }

      // Additional business logic validation
      const lineAmount = parseFloat(row.line_amount);
      if (isNaN(lineAmount) || lineAmount < 0) {
        errors.push({
          row: index + 2,
          field: "line_amount",
          message: "Line amount must be a valid positive number",
          value: row.line_amount,
        });
      }

      if (row.hours_worked) {
        const hours = parseFloat(row.hours_worked);
        if (isNaN(hours) || hours < 0 || hours > 24) {
          errors.push({
            row: index + 2,
            field: "hours_worked",
            message: "Hours worked must be between 0 and 24",
            value: row.hours_worked,
          });
        }
      }

      if (row.hourly_rate) {
        const rate = parseFloat(row.hourly_rate);
        if (isNaN(rate) || rate < 0) {
          errors.push({
            row: index + 2,
            field: "hourly_rate",
            message: "Hourly rate must be a valid positive number",
            value: row.hourly_rate,
          });
        }
      }
    });

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined,
    };
  }

  /**
   * Parse validated CSV rows into structured invoice data
   */
  private static parseInvoiceData(rows: any[]): ParsedInvoiceData {
    const firstRow = rows[0];

    const header = {
      invoice_number: firstRow.invoice_number,
      invoice_date: firstRow.invoice_date,
      currency: firstRow.currency || "EUR",
      project_name: firstRow.project_name,
      purchasing_number: firstRow.purchasing_number,
      billing_period_from: firstRow.billing_period_from,
      billing_period_to: firstRow.billing_period_to,
    };

    const lineItems = rows.map((row) => {
      const lineType: LineType = row.billing_period
        ? "fixed_fee"
        : row.hours_worked
        ? "aufwand"
        : "cap";

      const lineData = {
        line_item_id: row.line_item_id || this.generateLineItemId(row),
        timesheet_code: row.timesheet_code,
        line_type: lineType,
        line_amount: parseFloat(row.line_amount),
        entry_date: row.entry_date || undefined,
        narrative: row.narrative || undefined,
        hours_worked: row.hours_worked ? parseFloat(row.hours_worked) : undefined,
        hourly_rate: row.hourly_rate ? parseFloat(row.hourly_rate) : undefined,
        lawyer_name: row.lawyer_name || undefined,
        seniority_level: row.seniority_level || undefined,
        billing_period: row.billing_period || undefined,
      };

      return {
        ...lineData,
        line_hash: this.generateLineHash(lineData),
      };
    });

    return { header, lineItems };
  }

  /**
   * Generate a composite line_item_id from timesheet fields
   * This allows matching line items across versions even without original IDs
   */
  private static generateLineItemId(row: any): string {
    const parts = [
      row.timesheet_code || 'UNKNOWN',
      row.entry_date || new Date().toISOString().split('T')[0],
      (row.lawyer_name || 'UNKNOWN').replace(/\s+/g, '_')
    ];
    
    return parts.join('_').substring(0, 100); // Ensure max length
  }

  /**
   * Generate SHA-256 hash of line item data for change detection
   * Excludes line_item_id since it's generated, not source data
   */
  private static generateLineHash(lineData: any): string {
    const hashableData = {
      timesheet_code: lineData.timesheet_code,
      line_type: lineData.line_type,
      line_amount: lineData.line_amount,
      entry_date: lineData.entry_date,
      narrative: lineData.narrative,
      hours_worked: lineData.hours_worked,
      hourly_rate: lineData.hourly_rate,
      lawyer_name: lineData.lawyer_name,
      seniority_level: lineData.seniority_level,
      billing_period: lineData.billing_period,
    };

    const dataString = JSON.stringify(hashableData);
    return crypto.SHA256(dataString).toString();
  }

  /**
   * Find existing invoice by exact invoice number match within same mandate/anbieter context
   * RLS-compatible: Filters by mandate_id and anbieter_id to pass RLS policies
   * This allows re-uploading the same invoice number to create new versions
   */
  private static async findExistingInvoice(
    invoiceNumber: string,
    mandateId: string,
    anbieterId: string
  ): Promise<Invoice | null> {
    // Find the latest version of this invoice number within the same context
    // Must filter by mandate_id and anbieter_id for RLS compatibility
    const { data } = await supabase
      .from("invoices")
      .select("*")
      .eq("invoice_number", invoiceNumber)
      .eq("mandate_id", mandateId)
      .eq("anbieter_id", anbieterId)
      .order("version_number", { ascending: false })
      .limit(1)
      .maybeSingle();

    return data;
  }

  /**
   * Process new invoice submission
   */
  private static async processNewInvoice(
    invoiceData: ParsedInvoiceData,
    mandateId: string,
    anbieterId: string
  ): Promise<InvoiceImportResult> {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        success: false,
        isResubmission: false,
        lineItemsProcessed: 0,
        errors: [
          { row: 0, field: "auth", message: "User not authenticated" },
        ],
      };
    }

    const totalAmount = invoiceData.lineItems.reduce(
      (sum, item) => sum + item.line_amount,
      0
    );

    // Create invoice
    const { data: invoice, error: invoiceError } = await supabase
      .from("invoices")
      .insert({
        invoice_number: invoiceData.header.invoice_number,
        mandate_id: mandateId,
        anbieter_id: anbieterId,
        invoice_date: invoiceData.header.invoice_date,
        currency: invoiceData.header.currency,
        total_amount: totalAmount,
        project_name: invoiceData.header.project_name,
        purchasing_number: invoiceData.header.purchasing_number,
        billing_period_from: invoiceData.header.billing_period_from,
        billing_period_to: invoiceData.header.billing_period_to,
        status: "pending_review" as any,
        version_number: 1,
        submitted_by: user.id,
      } as any)
      .select()
      .single();

    if (invoiceError || !invoice) {
      return {
        success: false,
        isResubmission: false,
        lineItemsProcessed: 0,
        errors: [
          {
            row: 0,
            field: "invoice",
            message: invoiceError?.message || "Failed to create invoice",
          },
        ],
      };
    }

    // Create timesheet line items
    const lineItemsToInsert = invoiceData.lineItems.map((item) => ({
      invoice_id: invoice.id,
      line_item_id: item.line_item_id,
      timesheet_code: item.timesheet_code,
      line_type: item.line_type,
      line_amount: item.line_amount,
      entry_date: item.entry_date,
      narrative: item.narrative,
      hours_worked: item.hours_worked,
      hourly_rate: item.hourly_rate,
      lawyer_name: item.lawyer_name,
      seniority_level: item.seniority_level,
      billing_period: item.billing_period,
      status: "pending",
      version_number: 1,
      line_hash: item.line_hash,
    }));

    const { error: lineItemsError } = await (supabase as any)
      .from("timesheet_line_items")
      .insert(lineItemsToInsert);

    if (lineItemsError) {
      // Rollback: delete the invoice
      await supabase.from("invoices").delete().eq("id", invoice.id);

      return {
        success: false,
        isResubmission: false,
        lineItemsProcessed: 0,
        errors: [
          {
            row: 0,
            field: "line_items",
            message: lineItemsError.message || "Failed to create line items",
          },
        ],
      };
    }

    return {
      success: true,
      isResubmission: false,
      invoiceId: invoice.id,
      newVersion: 1,
      lineItemsProcessed: invoiceData.lineItems.length,
      lineItemsAdded: invoiceData.lineItems.length,
    };
  }

  /**
   * Process invoice resubmission with version tracking
   * Creates a NEW invoice record for each version instead of updating
   */
  private static async processResubmission(
    existingInvoice: Invoice,
    invoiceData: ParsedInvoiceData,
    mandateId: string,
    anbieterId: string
  ): Promise<InvoiceImportResult> {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        success: false,
        isResubmission: true,
        lineItemsProcessed: 0,
        errors: [
          { row: 0, field: "auth", message: "User not authenticated" },
        ],
      };
    }

    const newVersion = existingInvoice.version_number + 1;

    // Get existing line items for archival
    const { data: existingLineItems } = await (supabase as any)
      .from("timesheet_line_items")
      .select("*")
      .eq("invoice_id", existingInvoice.id);

    // Archive existing line items to history (keep old version intact)
    if (existingLineItems && existingLineItems.length > 0) {
      const historyItems = existingLineItems.map((item: any) => ({
        original_line_item_id: item.id,
        invoice_id: item.invoice_id,
        line_item_id: item.line_item_id,
        version_number: item.version_number || existingInvoice.version_number,
        timesheet_code: item.timesheet_code,
        line_type: item.line_type,
        line_amount: item.line_amount,
        entry_date: item.entry_date,
        narrative: item.narrative,
        hours_worked: item.hours_worked,
        hourly_rate: item.hourly_rate,
        lawyer_name: item.lawyer_name,
        seniority_level: item.seniority_level,
        billing_period: item.billing_period,
        status: item.status,
        rejection_reason_id: item.rejection_reason_id,
        rejection_comments: item.rejection_comments,
        reviewer_comments: item.reviewer_comments,
        line_hash: item.line_hash,
        ai_confidence_score: item.ai_confidence_score,
        ai_predicted_reasons: item.ai_predicted_reasons,
      }));

      const { data: archivedData, error: archiveError } = await (supabase as any)
        .from("timesheet_line_items_history")
        .insert(historyItems)
        .select();

      if (archiveError) {
        console.error('[InvoiceImportService] CRITICAL: Failed to archive line items:', archiveError);
        
        // Check if it's an RLS error
        if (archiveError.message?.includes('row-level security') || archiveError.code === '42501') {
          throw new Error(
            'Permission denied: Cannot archive invoice history. ' +
            'Missing RLS policies on timesheet_line_items_history table. ' +
            'Please contact system administrator.'
          );
        }
        
        throw new Error(`Failed to archive old version: ${archiveError.message}`);
      }

      if (!archivedData || archivedData.length === 0) {
        console.warn('[InvoiceImportService] WARNING: Archive insert returned no data');
        throw new Error('Failed to verify history archival. Invoice version may not be properly tracked.');
      }

      // Verify archival count matches expected count
      if (archivedData.length !== existingLineItems.length) {
        throw new Error(
          `History archival verification failed. ` +
          `Expected ${existingLineItems.length} items, got ${archivedData.length}. ` +
          `This may indicate RLS policy issues.`
        );
      }

      console.log(`[InvoiceImportService] Successfully archived ${archivedData.length} line items to history`);

      // Delete old line items from current table after successful archival
      const { error: deleteError } = await supabase
        .from('timesheet_line_items')
        .delete()
        .eq('invoice_id', existingInvoice.id);

      if (deleteError) {
        console.error('[InvoiceImportService] Failed to delete old line items:', deleteError);
        throw new Error(`Failed to clean up old version: ${deleteError.message}`);
      }

      console.log(`[InvoiceImportService] Deleted ${existingLineItems.length} old line items from current table`);

      // Update old invoice status to 'superseded'
      const { error: statusError } = await supabase
        .from('invoices')
        .update({ status: 'superseded' as any })
        .eq('id', existingInvoice.id);

      if (statusError) {
        console.warn('[InvoiceImportService] Failed to update old invoice status:', statusError);
        // Don't throw - this is not critical
      }
    }

    // Calculate total for new version
    const totalAmount = invoiceData.lineItems.reduce(
      (sum, item) => sum + item.line_amount,
      0
    );

    // Create NEW invoice record for this version (instead of updating)
    const { data: newInvoice, error: createError } = await supabase
      .from("invoices")
      .insert({
        invoice_number: invoiceData.header.invoice_number,
        mandate_id: existingInvoice.mandate_id, // Keep same mandate
        anbieter_id: existingInvoice.anbieter_id, // Keep same anbieter
        invoice_date: invoiceData.header.invoice_date,
        currency: invoiceData.header.currency,
        total_amount: totalAmount,
        project_name: invoiceData.header.project_name,
        purchasing_number: invoiceData.header.purchasing_number,
        billing_period_from: invoiceData.header.billing_period_from,
        billing_period_to: invoiceData.header.billing_period_to,
        status: "pending_review" as any,
        version_number: newVersion,
        parent_invoice_id: existingInvoice.parent_invoice_id || existingInvoice.id,
        submitted_by: user.id,
        submitted_at: new Date().toISOString(),
      } as any)
      .select()
      .single();

    if (createError || !newInvoice) {
      return {
        success: false,
        isResubmission: true,
        previousVersion: existingInvoice.version_number,
        lineItemsProcessed: 0,
        errors: [
          {
            row: 0,
            field: "invoice",
            message: createError?.message || "Failed to create new invoice version",
          },
        ],
      };
    }

    // Insert new line items for the NEW invoice version
    const lineItemsToInsert = invoiceData.lineItems.map((item) => ({
      invoice_id: newInvoice.id, // Link to NEW invoice record
      line_item_id: item.line_item_id,
      timesheet_code: item.timesheet_code,
      line_type: item.line_type,
      line_amount: item.line_amount,
      entry_date: item.entry_date,
      narrative: item.narrative,
      hours_worked: item.hours_worked,
      hourly_rate: item.hourly_rate,
      lawyer_name: item.lawyer_name,
      seniority_level: item.seniority_level,
      billing_period: item.billing_period,
      status: "resubmitted",
      version_number: newVersion,
      line_hash: item.line_hash,
    }));

    const { error: lineItemsError } = await (supabase as any)
      .from("timesheet_line_items")
      .insert(lineItemsToInsert);

    if (lineItemsError) {
      return {
        success: false,
        isResubmission: true,
        previousVersion: existingInvoice.version_number,
        lineItemsProcessed: 0,
        errors: [
          {
            row: 0,
            field: "line_items",
            message: lineItemsError.message || "Failed to create line items",
          },
        ],
      };
    }

    // Calculate changes
    const existingHashes = new Set(
      existingLineItems?.map((item: any) => item.line_hash) || []
    );
    const newHashes = new Set(invoiceData.lineItems.map((item) => item.line_hash));

    const lineItemsChanged = invoiceData.lineItems.filter(
      (item) => !existingHashes.has(item.line_hash)
    ).length;

    const lineItemsRemoved =
      (existingLineItems?.length || 0) - lineItemsChanged;

    return {
      success: true,
      isResubmission: true,
      invoiceId: newInvoice.id, // Return NEW invoice ID
      previousVersion: existingInvoice.version_number,
      newVersion,
      lineItemsProcessed: invoiceData.lineItems.length,
      lineItemsChanged,
      lineItemsAdded: newHashes.size - existingHashes.size,
      lineItemsRemoved: lineItemsRemoved > 0 ? lineItemsRemoved : 0,
    };
  }
}
