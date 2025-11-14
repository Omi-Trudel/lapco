import { supabase } from "@/integrations/supabase/client";
import CryptoJS from "crypto-js";

export interface DiagnosticResult {
  checkName: string;
  status: 'pass' | 'fail' | 'warning';
  issueCount: number;
  details: any[];
  recommendation: string;
}

interface HashMismatch {
  line_item_id: string;
  stored_hash: string;
  calculated_hash: string;
  fields: any;
}

interface DuplicateLineItem {
  line_item_id: string;
  duplicate_count: number;
  affected_record_ids: string[];
  amounts: number[];
}

interface PrecisionIssue {
  line_item_id: string;
  field_name: string;
  value: any;
  text_representation: string;
}

export class InvoiceDiagnosticService {
  
  /**
   * Check if invoice history records exist for previous versions
   */
  static async checkHistoryIntegrity(invoiceId: string): Promise<DiagnosticResult> {
    try {
      // Get current invoice version and parent_invoice_id
      const { data: invoice, error: invoiceError } = await supabase
        .from('invoices')
        .select('invoice_number, version_number, parent_invoice_id')
        .eq('id', invoiceId)
        .single();

      if (invoiceError) throw invoiceError;

      const currentVersion = invoice.version_number;
      // CRITICAL: Use parent_invoice_id to find archived items from original invoice
      const historyInvoiceId = invoice.parent_invoice_id || invoiceId;
      const details: any[] = [];
      let issueCount = 0;

      console.log(`[InvoiceDiagnostic] Checking history: current_invoice=${invoiceId}, history_invoice=${historyInvoiceId}, version=${currentVersion}`);

      // Check if previous versions exist in history
      if (currentVersion > 1) {
        for (let v = 1; v < currentVersion; v++) {
          const { data: historyRecords, error: historyError } = await supabase
            .from('timesheet_line_items_history')
            .select('id')
            .eq('invoice_id', historyInvoiceId)
            .eq('version_number', v);

          if (historyError) throw historyError;

          const historyCount = historyRecords?.length || 0;
          
          if (historyCount === 0) {
            issueCount++;
            details.push({
              version: v,
              expected: 'History records should exist',
              found: historyCount,
              status: 'MISSING',
              impact: 'All line items in v' + (v + 1) + ' will appear as ADDED instead of MODIFIED'
            });
          } else {
            details.push({
              version: v,
              expected: 'History records exist',
              found: historyCount,
              status: 'OK',
              impact: 'None'
            });
          }
        }
      }

      return {
        checkName: 'History Integrity',
        status: issueCount === 0 ? 'pass' : 'fail',
        issueCount,
        details,
        recommendation: issueCount > 0 
          ? 'Re-upload previous versions to populate history table, then re-upload current version'
          : 'History records are properly maintained'
      };
    } catch (error) {
      console.error('[InvoiceDiagnosticService] History integrity check error:', error);
      return {
        checkName: 'History Integrity',
        status: 'fail',
        issueCount: 1,
        details: [{ error: error.message }],
        recommendation: 'Unable to perform check due to error'
      };
    }
  }

  /**
   * Find duplicate line_item_id values within the same invoice
   */
  static async findDuplicateLineItemIds(invoiceId: string): Promise<DiagnosticResult> {
    try {
      const { data: lineItems, error } = await supabase
        .from('timesheet_line_items')
        .select('id, line_item_id, line_amount, lawyer_name')
        .eq('invoice_id', invoiceId);

      if (error) throw error;

      // Group by line_item_id
      const grouped = new Map<string, any[]>();
      lineItems?.forEach(item => {
        const key = item.line_item_id;
        if (!grouped.has(key)) {
          grouped.set(key, []);
        }
        grouped.get(key)!.push(item);
      });

      // Find duplicates
      const duplicates: DuplicateLineItem[] = [];
      grouped.forEach((items, line_item_id) => {
        if (items.length > 1) {
          duplicates.push({
            line_item_id,
            duplicate_count: items.length,
            affected_record_ids: items.map(i => i.id),
            amounts: items.map(i => i.line_amount)
          });
        }
      });

      return {
        checkName: 'Duplicate Line Item IDs',
        status: duplicates.length === 0 ? 'pass' : 'warning',
        issueCount: duplicates.length,
        details: duplicates,
        recommendation: duplicates.length > 0
          ? 'Review composite key generation logic - ensure uniqueness within invoice'
          : 'No duplicate line_item_id values found'
      };
    } catch (error) {
      console.error('[InvoiceDiagnosticService] Duplicate check error:', error);
      return {
        checkName: 'Duplicate Line Item IDs',
        status: 'fail',
        issueCount: 1,
        details: [{ error: error.message }],
        recommendation: 'Unable to perform check due to error'
      };
    }
  }

  /**
   * Verify that stored line_hash matches recalculated hash
   */
  static async verifyHashCalculations(invoiceId: string): Promise<DiagnosticResult> {
    try {
      const { data: lineItems, error } = await supabase
        .from('timesheet_line_items')
        .select('*')
        .eq('invoice_id', invoiceId);

      if (error) throw error;

      const mismatches: HashMismatch[] = [];

      lineItems?.forEach(item => {
        // Recalculate hash using same logic as InvoiceImportService
        const hashFields = {
          timesheet_code: item.timesheet_code || '',
          line_type: item.line_type || '',
          line_amount: item.line_amount || 0,
          entry_date: item.entry_date || '',
          narrative: item.narrative || '',
          hours_worked: item.hours_worked || 0,
          hourly_rate: item.hourly_rate || 0,
          lawyer_name: item.lawyer_name || '',
          seniority_level: item.seniority_level || '',
          billing_period: item.billing_period || ''
        };

        const calculatedHash = CryptoJS.SHA256(JSON.stringify(hashFields)).toString();

        if (calculatedHash !== item.line_hash) {
          mismatches.push({
            line_item_id: item.line_item_id,
            stored_hash: item.line_hash,
            calculated_hash: calculatedHash,
            fields: hashFields
          });
        }
      });

      return {
        checkName: 'Hash Calculation Verification',
        status: mismatches.length === 0 ? 'pass' : 'fail',
        issueCount: mismatches.length,
        details: mismatches.slice(0, 20), // Limit to first 20 for performance
        recommendation: mismatches.length > 0
          ? 'Hash mismatches detected - check field types and normalization logic'
          : 'All hashes match calculated values'
      };
    } catch (error) {
      console.error('[InvoiceDiagnosticService] Hash verification error:', error);
      return {
        checkName: 'Hash Calculation Verification',
        status: 'fail',
        issueCount: 1,
        details: [{ error: error.message }],
        recommendation: 'Unable to perform check due to error'
      };
    }
  }

  /**
   * Check for numeric precision issues (trailing zeros)
   */
  static async analyzeNumericPrecision(invoiceId: string): Promise<DiagnosticResult> {
    try {
      const { data: lineItems, error } = await supabase
        .from('timesheet_line_items')
        .select('line_item_id, hours_worked, hourly_rate, line_amount')
        .eq('invoice_id', invoiceId);

      if (error) throw error;

      const precisionIssues: PrecisionIssue[] = [];

      lineItems?.forEach(item => {
        // Check each numeric field for precision issues
        ['hours_worked', 'hourly_rate', 'line_amount'].forEach(fieldName => {
          const value = item[fieldName];
          if (value != null) {
            const textRep = String(value);
            // Check if there are trailing zeros after decimal
            if (textRep.includes('.') && /\..*0$/.test(textRep)) {
              precisionIssues.push({
                line_item_id: item.line_item_id,
                field_name: fieldName,
                value: value,
                text_representation: textRep
              });
            }
          }
        });
      });

      return {
        checkName: 'Numeric Precision Analysis',
        status: precisionIssues.length === 0 ? 'pass' : 'warning',
        issueCount: precisionIssues.length,
        details: precisionIssues.slice(0, 20),
        recommendation: precisionIssues.length > 0
          ? 'Normalize decimal formatting before hash calculation to avoid false differences'
          : 'No precision issues detected'
      };
    } catch (error) {
      console.error('[InvoiceDiagnosticService] Precision analysis error:', error);
      return {
        checkName: 'Numeric Precision Analysis',
        status: 'fail',
        issueCount: 1,
        details: [{ error: error.message }],
        recommendation: 'Unable to perform check due to error'
      };
    }
  }

  /**
   * Check field type consistency
   */
  static async checkFieldTypes(invoiceId: string): Promise<DiagnosticResult> {
    try {
      // Perform basic type checking using JavaScript typeof
      const { data: sample } = await supabase
        .from('timesheet_line_items')
        .select('hours_worked, hourly_rate, line_amount')
        .eq('invoice_id', invoiceId)
        .limit(1)
        .single();

      const details = sample ? [{
        field: 'hours_worked',
        type: typeof sample.hours_worked,
        expected: 'number'
      }, {
        field: 'hourly_rate',
        type: typeof sample.hourly_rate,
        expected: 'number'
      }, {
        field: 'line_amount',
        type: typeof sample.line_amount,
        expected: 'number'
      }] : [];

      const typeIssues = details.filter(d => d.type !== d.expected).length;

      return {
        checkName: 'Field Type Consistency',
        status: typeIssues === 0 ? 'pass' : 'warning',
        issueCount: typeIssues,
        details,
        recommendation: typeIssues > 0
          ? 'Numeric fields should be stored as numbers, not text'
          : 'Field types are consistent'
      };
    } catch (error) {
      console.error('[InvoiceDiagnosticService] Field type check error:', error);
      return {
        checkName: 'Field Type Consistency',
        status: 'warning',
        issueCount: 0,
        details: [{ note: 'Basic type check performed', error: String(error) }],
        recommendation: 'Unable to perform full type check'
      };
    }
  }

  /**
   * Analyze which fields are in hash but not in comparison
   */
  static async analyzeComparisonCoverage(invoiceId: string): Promise<DiagnosticResult> {
    const hashFields = [
      'timesheet_code',
      'line_type',
      'line_amount',
      'entry_date',
      'narrative',
      'hours_worked',
      'hourly_rate',
      'lawyer_name',
      'seniority_level',
      'billing_period'
    ];

    const comparisonFields = [
      'hours_worked',
      'hourly_rate',
      'line_amount',
      'narrative',
      'seniority_level',
      'line_type'
    ];

    const missingFromComparison = hashFields.filter(
      f => !comparisonFields.includes(f)
    );

    return {
      checkName: 'Comparison Coverage Analysis',
      status: missingFromComparison.length === 0 ? 'pass' : 'warning',
      issueCount: missingFromComparison.length,
      details: missingFromComparison.map(field => ({
        field,
        status: 'In hash calculation',
        coverage: 'Not in field-by-field comparison',
        impact: 'Changes to this field only detected via hash mismatch'
      })),
      recommendation: missingFromComparison.length > 0
        ? `Add ${missingFromComparison.join(', ')} to field-by-field comparison in InvoiceComparisonService`
        : 'All hash fields are checked in comparison'
    };
  }

  /**
   * Run all diagnostic checks
   */
  static async runFullDiagnostics(invoiceId: string): Promise<DiagnosticResult[]> {
    const results = await Promise.all([
      this.checkHistoryIntegrity(invoiceId),
      this.findDuplicateLineItemIds(invoiceId),
      this.verifyHashCalculations(invoiceId),
      this.analyzeNumericPrecision(invoiceId),
      this.checkFieldTypes(invoiceId),
      this.analyzeComparisonCoverage(invoiceId)
    ]);

    return results;
  }
}
