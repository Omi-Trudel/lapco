/**
 * WIP Tracking Service
 * Manages Work In Progress billing data from timesheet imports
 */

import { supabase } from '@/integrations/supabase/client';
import type { TimesheetItem, WIPSummary, TimesheetFilters } from '@/types/timesheet';

export class WIPTrackingService {
  /**
   * Get WIP summary for a specific work package
   */
  static async getWIPForWorkPackage(
    mandateId: string,
    workPackageId: string
  ): Promise<WIPSummary | null> {
    const { data, error } = await supabase
      .from('timesheet_items')
      .select('billing_amount, imported_at, entry_date')
      .eq('mandate_id', mandateId)
      .eq('work_package_id', workPackageId);

    if (error) {
      console.error('Error fetching WIP for work package:', error);
      return null;
    }

    if (!data || data.length === 0) {
      return {
        work_package_id: workPackageId,
        total_billed: 0,
        item_count: 0,
        last_entry_date: null,
        last_import_date: null,
      };
    }

    const totalBilled = data.reduce((sum, item) => sum + (item.billing_amount || 0), 0);
    const lastImport = data.reduce((latest, item) => {
      const importDate = new Date(item.imported_at);
      return importDate > latest ? importDate : latest;
    }, new Date(0));
    const lastEntry = data.reduce((latest, item) => {
      const entryDate = new Date(item.entry_date);
      return entryDate > latest ? entryDate : latest;
    }, new Date(0));

    return {
      work_package_id: workPackageId,
      total_billed: totalBilled,
      item_count: data.length,
      last_entry_date: lastEntry.toISOString(),
      last_import_date: lastImport.toISOString(),
    };
  }

  /**
   * Get all WIP summaries for a mandate
   */
  static async getWIPForMandate(mandateId: string): Promise<Map<string, WIPSummary>> {
    const { data, error } = await supabase
      .from('timesheet_items')
      .select('work_package_id, billing_amount, imported_at, entry_date')
      .eq('mandate_id', mandateId);

    if (error) {
      console.error('Error fetching WIP for mandate:', error);
      return new Map();
    }

    // Group by work package
    const summaryMap = new Map<string, WIPSummary>();
    
    data?.forEach(item => {
      const wpId = item.work_package_id;
      const existing = summaryMap.get(wpId);
      
      if (!existing) {
        summaryMap.set(wpId, {
          work_package_id: wpId,
          total_billed: item.billing_amount || 0,
          item_count: 1,
          last_entry_date: item.entry_date,
          last_import_date: item.imported_at,
        });
      } else {
        existing.total_billed += item.billing_amount || 0;
        existing.item_count += 1;
        if (new Date(item.entry_date) > new Date(existing.last_entry_date || 0)) {
          existing.last_entry_date = item.entry_date;
        }
        if (new Date(item.imported_at) > new Date(existing.last_import_date || 0)) {
          existing.last_import_date = item.imported_at;
        }
      }
    });

    return summaryMap;
  }

  /**
   * Get detailed timesheet items for a work package with filters
   */
  static async getTimesheetItems(
    mandateId: string,
    workPackageId: string,
    filters?: TimesheetFilters
  ): Promise<TimesheetItem[]> {
    let query = supabase
      .from('timesheet_items')
      .select('*')
      .eq('mandate_id', mandateId)
      .eq('work_package_id', workPackageId)
      .order('entry_date', { ascending: false });

    // Apply filters
    if (filters?.startDate) {
      query = query.gte('entry_date', filters.startDate);
    }
    if (filters?.endDate) {
      query = query.lte('entry_date', filters.endDate);
    }
    if (filters?.lawyerNames && filters.lawyerNames.length > 0) {
      query = query.in('lawyer_name', filters.lawyerNames);
    }
    if (filters?.seniorityLevels && filters.seniorityLevels.length > 0) {
      query = query.in('seniority_level', filters.seniorityLevels);
    }
    if (filters?.minHours !== undefined) {
      query = query.gte('hours_worked', filters.minHours);
    }
    if (filters?.maxHours !== undefined) {
      query = query.lte('hours_worked', filters.maxHours);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching timesheet items:', error);
      return [];
    }

    return data || [];
  }

  /**
   * Get latest import date for a mandate
   */
  static async getLatestImportDate(mandateId: string): Promise<string | null> {
    const { data, error } = await supabase
      .from('timesheet_items')
      .select('imported_at')
      .eq('mandate_id', mandateId)
      .order('imported_at', { ascending: false })
      .limit(1)
      .single();

    if (error || !data) {
      return null;
    }

    return data.imported_at;
  }

  /**
   * Force update WIP totals for a mandate (calls database function)
   */
  static async updateWIPTotals(mandateId: string): Promise<boolean> {
    const { error } = await supabase.rpc('update_mandate_wip_totals', {
      _mandate_id: mandateId,
    });

    if (error) {
      console.error('Error updating WIP totals:', error);
      return false;
    }

    return true;
  }

  /**
   * Get unique lawyer names for filtering
   */
  static async getLawyerNames(mandateId: string, workPackageId: string): Promise<string[]> {
    const { data, error } = await supabase
      .from('timesheet_items')
      .select('lawyer_name')
      .eq('mandate_id', mandateId)
      .eq('work_package_id', workPackageId);

    if (error || !data) {
      return [];
    }

    const uniqueNames = [...new Set(data.map(item => item.lawyer_name))];
    return uniqueNames.sort();
  }

  /**
   * Get unique seniority levels for filtering
   */
  static async getSeniorityLevels(mandateId: string, workPackageId: string): Promise<string[]> {
    const { data, error } = await supabase
      .from('timesheet_items')
      .select('seniority_level')
      .eq('mandate_id', mandateId)
      .eq('work_package_id', workPackageId);

    if (error || !data) {
      return [];
    }

    const uniqueLevels = [...new Set(data.map(item => item.seniority_level))];
    return uniqueLevels.sort();
  }
}
