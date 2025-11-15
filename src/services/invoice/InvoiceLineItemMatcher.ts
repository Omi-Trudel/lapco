import { supabase } from '@/integrations/supabase/client';
import { TimesheetLineItem } from '@/types/invoice';

/**
 * Service for matching invoice line items across versions
 * Uses line_item_id as stable identifier
 */
export class InvoiceLineItemMatcher {
  /**
   * Find corresponding line item in current version
   * Uses line_item_id (stable identifier across versions)
   */
  static async findInCurrentVersion(
    invoiceId: string,
    historicalLineItemId: string,
    currentVersion: number
  ): Promise<TimesheetLineItem | null> {
    // First get the line_item_id from historical item
    const { data: historicalItem } = await supabase
      .from('timesheet_line_items_history')
      .select('line_item_id')
      .eq('id', historicalLineItemId)
      .single();

    if (!historicalItem?.line_item_id) {
      console.warn(`[LineItemMatcher] No line_item_id found for historical item ${historicalLineItemId}`);
      return null;
    }

    // Find in current version using line_item_id
    const { data, error } = await supabase
      .from('timesheet_line_items')
      .select('*')
      .eq('invoice_id', invoiceId)
      .eq('version_number', currentVersion)
      .eq('line_item_id', historicalItem.line_item_id)
      .maybeSingle();

    if (error) {
      console.error('[LineItemMatcher] Error finding item in current version:', error);
      return null;
    }

    return data as TimesheetLineItem | null;
  }

  /**
   * Check if a rejected item is still present in current version
   */
  static async isItemStillPresent(
    invoiceId: string,
    historicalLineItemId: string,
    currentVersion: number
  ): Promise<boolean> {
    const item = await this.findInCurrentVersion(
      invoiceId,
      historicalLineItemId,
      currentVersion
    );
    return !!item;
  }

  /**
   * Batch check presence of multiple items
   */
  static async checkMultipleItemsPresence(
    invoiceId: string,
    historicalLineItemIds: string[],
    currentVersion: number
  ): Promise<Map<string, boolean>> {
    const results = new Map<string, boolean>();

    await Promise.all(
      historicalLineItemIds.map(async (itemId) => {
        const isPresent = await this.isItemStillPresent(
          invoiceId,
          itemId,
          currentVersion
        );
        results.set(itemId, isPresent);
      })
    );

    return results;
  }
}
