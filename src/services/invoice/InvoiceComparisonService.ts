import { supabase } from '@/integrations/supabase/client';
import { TimesheetLineItem, Invoice } from '@/types/invoice';

export interface LineItemChange {
  type: 'added' | 'removed' | 'modified';
  lineItem: TimesheetLineItem;
  previousVersion?: TimesheetLineItem;
  changes?: FieldChange[];
}

export interface FieldChange {
  field: string;
  oldValue: any;
  newValue: any;
  label: string;
}

export interface RejectedLineItemHistory {
  lineItem: TimesheetLineItem;
  rejectionReason: {
    id: string;
    reason_code: string;
    reason_label: string;
  } | null;
  rejection_comments: string | null;
  reviewer_comments: string | null;
  version_number: number;
  archived_at: string;
  stillPresentInCurrentVersion: boolean;
  currentVersionLineItemId?: string;
}

export interface ComparisonResult {
  invoiceId: string;
  invoiceNumber: string;
  currentVersion: number;
  previousVersion: number;
  totalChanges: number;
  addedCount: number;
  removedCount: number;
  modifiedCount: number;
  unchangedCount: number;
  changes: LineItemChange[];
  rejectedItemsFromPreviousVersion: RejectedLineItemHistory[];
  financialImpact: {
    previousTotal: number;
    currentTotal: number;
    delta: number;
    deltaPercentage: number;
  };
  generatedAt: Date;
}

export interface DeltaReport {
  summary: {
    invoiceNumber: string;
    versions: string;
    totalChanges: number;
    financialImpact: string;
  };
  sections: {
    added: LineItemChange[];
    removed: LineItemChange[];
    modified: LineItemChange[];
  };
  details: {
    significantChanges: FieldChange[];
    riskFlags: string[];
  };
}

export class InvoiceComparisonService {
  /**
   * Compare two versions of an invoice
   */
  static async compareInvoiceVersions(
    invoiceId: string,
    currentVersion?: number,
    previousVersion?: number
  ): Promise<ComparisonResult> {
    // Get invoice details
    const { data: invoice, error: invoiceError } = await (supabase as any)
      .from('invoices')
      .select('*')
      .eq('id', invoiceId)
      .single();

    if (invoiceError || !invoice) {
      throw new Error(`Invoice not found: ${invoiceError?.message}`);
    }

    // Get current version line items
    const currentVer = currentVersion || invoice.version_number;
    const { data: currentItems, error: currentError } = await (supabase as any)
      .from('timesheet_line_items')
      .select('*')
      .eq('invoice_id', invoiceId)
      .eq('version_number', currentVer);

    if (currentError) {
      throw new Error(`Error fetching current items: ${currentError.message}`);
    }

    // Get previous version line items from history
    // CRITICAL: Use parent_invoice_id to find archived items from the original invoice
    const prevVer = previousVersion || (currentVer - 1);
    const historyInvoiceId = invoice.parent_invoice_id || invoiceId;
    
    console.log(`[InvoiceComparison] Looking for history items: invoice_id=${historyInvoiceId}, version=${prevVer}`);
    
    const { data: previousItems, error: prevError } = await (supabase as any)
      .from('timesheet_line_items_history')
      .select('*')
      .eq('invoice_id', historyInvoiceId)
      .eq('version_number', prevVer);

    if (prevError) {
      console.error('Error fetching previous items:', prevError);
    }

    // Check if history is missing for non-v1 comparisons
    if (!previousItems || previousItems.length === 0) {
      console.warn(`[InvoiceComparison] No history found for version ${prevVer}`);
      
      // If this is v1, there's no previous version - all items are "added"
      if (prevVer === 1 || currentVer === 1) {
        console.log('[InvoiceComparison] Comparing v1 to nothing - all items marked as ADDED');
      } else {
        // This is a problem - we're comparing v2+ but have no history
        throw new Error(
          `Cannot compare versions: History for version ${prevVer} is missing. ` +
          `This indicates the previous version was not properly archived. ` +
          `Please delete existing invoices and re-upload version ${prevVer} first, then version ${prevVer + 1}.`
        );
      }
    }

    // Get rejected items from previous version
    const rejectedItems = await this.getRejectedItemsFromPreviousVersion(
      invoiceId,
      historyInvoiceId,
      prevVer,
      currentVer
    );

    // Perform comparison
    const changes = this.detectChanges(
      (currentItems || []) as any[],
      (previousItems || []) as any[]
    );

    // Calculate financial impact
    const currentTotal = (currentItems || []).reduce(
      (sum: number, item: any) => sum + (item.line_amount || 0),
      0
    );
    const previousTotal = (previousItems || []).reduce(
      (sum: number, item: any) => sum + (item.line_amount || 0),
      0
    );
    const delta = currentTotal - previousTotal;
    const deltaPercentage = previousTotal > 0 
      ? (delta / previousTotal) * 100 
      : 0;

    return {
      invoiceId,
      invoiceNumber: invoice.invoice_number,
      currentVersion: currentVer,
      previousVersion: prevVer,
      totalChanges: changes.length,
      addedCount: changes.filter(c => c.type === 'added').length,
      removedCount: changes.filter(c => c.type === 'removed').length,
      modifiedCount: changes.filter(c => c.type === 'modified').length,
      unchangedCount: (currentItems?.length || 0) - changes.filter(c => c.type !== 'removed').length,
      changes,
      rejectedItemsFromPreviousVersion: rejectedItems,
      financialImpact: {
        previousTotal,
        currentTotal,
        delta,
        deltaPercentage,
      },
      generatedAt: new Date(),
    };
  }

  /**
   * Get rejected line items from previous version with details
   */
  private static async getRejectedItemsFromPreviousVersion(
    currentInvoiceId: string,
    historyInvoiceId: string,
    previousVersion: number,
    currentVersion: number
  ): Promise<RejectedLineItemHistory[]> {
    // Get rejected items from history
    const { data: rejectedItems, error } = await (supabase as any)
      .from('timesheet_line_items_history')
      .select('*')
      .eq('invoice_id', historyInvoiceId)
      .eq('version_number', previousVersion)
      .eq('status', 'rejected');

    if (error || !rejectedItems || rejectedItems.length === 0) {
      return [];
    }

    // Get rejection reasons
    const reasonIds = rejectedItems
      .map((item: any) => item.rejection_reason_id)
      .filter(Boolean);

    const { data: rejectionReasons } = await (supabase as any)
      .from('invoice_rejection_reasons')
      .select('id, reason_code, reason_label')
      .in('id', reasonIds);

    const reasonsMap = new Map(
      (rejectionReasons || []).map((r: any) => [r.id, r])
    );

    // Check which items are still present in current version
    const results: RejectedLineItemHistory[] = [];

    for (const item of rejectedItems) {
      // Find in current version using line_item_id
      const { data: currentItem } = await (supabase as any)
        .from('timesheet_line_items')
        .select('id')
        .eq('invoice_id', currentInvoiceId)
        .eq('version_number', currentVersion)
        .eq('line_item_id', item.line_item_id)
        .maybeSingle();

      results.push({
        lineItem: item as TimesheetLineItem,
        rejectionReason: item.rejection_reason_id 
          ? (reasonsMap.get(item.rejection_reason_id) as { id: string; reason_code: string; reason_label: string } || null)
          : null,
        rejection_comments: item.rejection_comments,
        reviewer_comments: item.reviewer_comments,
        version_number: item.version_number,
        archived_at: item.archived_at,
        stillPresentInCurrentVersion: !!currentItem,
        currentVersionLineItemId: currentItem?.id,
      });
    }

    return results;
  }

  /**
   * Detect changes between two sets of line items
   */
  private static detectChanges(
    currentItems: any[],
    previousItems: any[]
  ): LineItemChange[] {
    const changes: LineItemChange[] = [];
    
    // Create maps for efficient lookup
    const currentMap = new Map(currentItems.map(item => [item.line_hash, item]));
    const previousMap = new Map(previousItems.map(item => [item.line_hash, item]));

    // Find added items
    for (const [hash, item] of currentMap) {
      if (!previousMap.has(hash)) {
        // Check if it's truly new or modified
        const similarPrevItem = this.findSimilarItem(item, previousItems);
        if (similarPrevItem) {
          // It's a modification
          const fieldChanges = this.compareFields(similarPrevItem, item);
          if (fieldChanges.length > 0) {
            changes.push({
              type: 'modified',
              lineItem: item as TimesheetLineItem,
              previousVersion: similarPrevItem as TimesheetLineItem,
              changes: fieldChanges,
            });
          }
        } else {
          // It's a new item
          changes.push({
            type: 'added',
            lineItem: item as TimesheetLineItem,
          });
        }
      }
    }

    // Find removed items
    for (const [hash, item] of previousMap) {
      if (!currentMap.has(hash)) {
        // Check if it was modified rather than removed
        const similarCurrentItem = this.findSimilarItem(item, currentItems);
        if (!similarCurrentItem) {
          changes.push({
            type: 'removed',
            lineItem: item as TimesheetLineItem,
          });
        }
      }
    }

    return changes;
  }

  /**
   * Find a similar item based on key fields (lawyer, date, timesheet code)
   */
  private static findSimilarItem(
    target: any,
    items: any[]
  ): any | undefined {
    return items.find(item => 
      item.lawyer_name === target.lawyer_name &&
      item.entry_date === target.entry_date &&
      item.timesheet_code === target.timesheet_code &&
      item.line_hash !== target.line_hash // Different hash = modified
    );
  }

  /**
   * Compare individual fields between two line items
   */
  private static compareFields(
    oldItem: any,
    newItem: any
  ): FieldChange[] {
    const changes: FieldChange[] = [];
    const fieldsToCompare = [
      { key: 'hours_worked', label: 'Hours Worked' },
      { key: 'hourly_rate', label: 'Hourly Rate' },
      { key: 'line_amount', label: 'Line Amount' },
      { key: 'narrative', label: 'Narrative' },
      { key: 'seniority_level', label: 'Seniority Level' },
      { key: 'line_type', label: 'Line Type' },
    ];

    for (const field of fieldsToCompare) {
      const oldValue = oldItem[field.key];
      const newValue = newItem[field.key];
      
      if (oldValue !== newValue) {
        changes.push({
          field: field.key,
          oldValue,
          newValue,
          label: field.label,
        });
      }
    }

    return changes;
  }

  /**
   * Generate a delta report for an invoice comparison
   */
  static async generateDeltaReport(
    invoiceId: string,
    currentVersion?: number,
    previousVersion?: number
  ): Promise<DeltaReport> {
    const comparison = await this.compareInvoiceVersions(
      invoiceId,
      currentVersion,
      previousVersion
    );

    // Categorize changes
    const added = comparison.changes.filter(c => c.type === 'added');
    const removed = comparison.changes.filter(c => c.type === 'removed');
    const modified = comparison.changes.filter(c => c.type === 'modified');

    // Identify significant changes
    const significantChanges: FieldChange[] = [];
    for (const change of modified) {
      if (change.changes) {
        for (const fieldChange of change.changes) {
          // Flag rate or amount changes over 10%
          if (
            (fieldChange.field === 'hourly_rate' || fieldChange.field === 'line_amount') &&
            typeof fieldChange.oldValue === 'number' &&
            typeof fieldChange.newValue === 'number'
          ) {
            const percentChange = Math.abs(
              ((fieldChange.newValue - fieldChange.oldValue) / fieldChange.oldValue) * 100
            );
            if (percentChange > 10) {
              significantChanges.push(fieldChange);
            }
          }
        }
      }
    }

    // Generate risk flags
    const riskFlags: string[] = [];
    if (added.length > removed.length * 2) {
      riskFlags.push('High number of new line items added');
    }
    if (Math.abs(comparison.financialImpact.deltaPercentage) > 20) {
      riskFlags.push(`Significant financial change: ${comparison.financialImpact.deltaPercentage.toFixed(1)}%`);
    }
    if (significantChanges.length > 5) {
      riskFlags.push('Multiple significant field changes detected');
    }
    if (removed.length > 0 && added.length > 0) {
      riskFlags.push('Line items both added and removed - verify accuracy');
    }

    return {
      summary: {
        invoiceNumber: comparison.invoiceNumber,
        versions: `v${comparison.previousVersion} → v${comparison.currentVersion}`,
        totalChanges: comparison.totalChanges,
        financialImpact: this.formatCurrency(comparison.financialImpact.delta),
      },
      sections: {
        added,
        removed,
        modified,
      },
      details: {
        significantChanges,
        riskFlags,
      },
    };
  }

  /**
   * Get comparison history for an invoice
   */
  static async getComparisonHistory(
    invoiceId: string
  ): Promise<ComparisonResult[]> {
    // Get all versions
    const { data: invoice } = await (supabase as any)
      .from('invoices')
      .select('version_number')
      .eq('id', invoiceId)
      .single();

    if (!invoice) {
      return [];
    }

    const comparisons: ComparisonResult[] = [];
    
    // Compare each version with its predecessor
    for (let v = 2; v <= invoice.version_number; v++) {
      try {
        const comparison = await this.compareInvoiceVersions(
          invoiceId,
          v,
          v - 1
        );
        comparisons.push(comparison);
      } catch (error) {
        console.error(`Error comparing versions ${v-1} and ${v}:`, error);
      }
    }

    return comparisons;
  }

  /**
   * Export comparison as CSV
   */
  static exportComparisonAsCSV(comparison: ComparisonResult): string {
    const lines: string[] = [];
    
    // Header
    lines.push('Invoice Comparison Report');
    lines.push(`Invoice Number: ${comparison.invoiceNumber}`);
    lines.push(`Versions: v${comparison.previousVersion} → v${comparison.currentVersion}`);
    lines.push(`Generated: ${comparison.generatedAt.toISOString()}`);
    lines.push('');
    
    // Summary
    lines.push('Summary');
    lines.push(`Total Changes,${comparison.totalChanges}`);
    lines.push(`Added,${comparison.addedCount}`);
    lines.push(`Removed,${comparison.removedCount}`);
    lines.push(`Modified,${comparison.modifiedCount}`);
    lines.push(`Unchanged,${comparison.unchangedCount}`);
    lines.push('');
    
    // Financial Impact
    lines.push('Financial Impact');
    lines.push(`Previous Total,${comparison.financialImpact.previousTotal}`);
    lines.push(`Current Total,${comparison.financialImpact.currentTotal}`);
    lines.push(`Delta,${comparison.financialImpact.delta}`);
    lines.push(`Delta %,${comparison.financialImpact.deltaPercentage.toFixed(2)}%`);
    lines.push('');
    
    // Changes Detail
    lines.push('Change Type,Lawyer,Date,Hours,Rate,Amount,Narrative');
    for (const change of comparison.changes) {
      const item = change.lineItem;
      lines.push([
        change.type.toUpperCase(),
        item.lawyer_name || '',
        item.entry_date || '',
        item.hours_worked || '',
        item.hourly_rate || '',
        item.line_amount || '',
        `"${(item.narrative || '').replace(/"/g, '""')}"`,
      ].join(','));
      
      // Add field changes for modified items
      if (change.type === 'modified' && change.changes) {
        for (const fieldChange of change.changes) {
          lines.push([
            '  CHANGE',
            fieldChange.label,
            `"${fieldChange.oldValue}"`,
            '→',
            `"${fieldChange.newValue}"`,
            '',
            '',
          ].join(','));
        }
      }
    }
    
    return lines.join('\n');
  }

  private static formatCurrency(amount: number): string {
    const sign = amount >= 0 ? '+' : '';
    return `${sign}€${Math.abs(amount).toFixed(2)}`;
  }
}
