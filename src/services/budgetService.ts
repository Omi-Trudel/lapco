import { supabase } from '@/integrations/supabase/client';
import type {
  AnnualBudget,
  BudgetAllocation,
  BudgetCommitment,
  BudgetAdjustment,
  CreateBudgetParams,
  CreateAllocationParams,
  CreateAdjustmentParams,
  BudgetSummary
} from '@/types/budget';

export class BudgetService {
  // Annual Budget CRUD
  static async createAnnualBudget(data: CreateBudgetParams): Promise<AnnualBudget> {
    const { data: budget, error } = await supabase
      .from('annual_budgets')
      .insert({
        ...data,
        created_by: (await supabase.auth.getUser()).data.user?.id || '',
        status: 'draft'
      })
      .select()
      .single();

    if (error) throw error;
    return budget as AnnualBudget;
  }

  static async getAnnualBudgets(orgId: string, fiscalYear?: number): Promise<AnnualBudget[]> {
    let query = supabase
      .from('annual_budgets')
      .select('*')
      .eq('organization_id', orgId)
      .order('fiscal_year', { ascending: false });

    if (fiscalYear) {
      query = query.eq('fiscal_year', fiscalYear);
    }

    const { data, error } = await query;
    if (error) throw error;
    return (data || []) as AnnualBudget[];
  }

  static async updateAnnualBudget(id: string, updates: Partial<AnnualBudget>): Promise<AnnualBudget> {
    const { data, error } = await supabase
      .from('annual_budgets')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as AnnualBudget;
  }

  static async approveBudget(id: string): Promise<AnnualBudget> {
    const userId = (await supabase.auth.getUser()).data.user?.id;
    const { data, error } = await supabase
      .from('annual_budgets')
      .update({
        status: 'approved',
        approved_by: userId,
        approved_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as AnnualBudget;
  }

  // Budget Allocations
  static async createAllocation(data: CreateAllocationParams): Promise<BudgetAllocation> {
    const { data: allocation, error } = await supabase
      .from('budget_allocations')
      .insert({
        annual_budget_id: data.annual_budget_id,
        matter_type: data.matter_type,
        region: data.region || null,
        organizational_unit_id: data.organizational_unit_id || null,
        allocated_amount: data.allocated_amount,
        notes: data.notes || null
      })
      .select()
      .single();

    if (error) throw new Error(`Failed to create allocation: ${error.message}`);
    return allocation;
  }

  static async getAllocations(budgetId: string, matterType?: string): Promise<BudgetAllocation[]> {
    let query = supabase
      .from('budget_allocations')
      .select(`
        *,
        organizational_units(*)
      `)
      .eq('annual_budget_id', budgetId)
      .order('created_at', { ascending: false });

    if (matterType) {
      query = query.eq('matter_type', matterType);
    }

    const { data, error } = await query;
    if (error) throw new Error(`Failed to fetch allocations: ${error.message}`);
    return data || [];
  }

  static async updateAllocation(id: string, updates: Partial<BudgetAllocation>): Promise<BudgetAllocation> {
    const { data, error } = await supabase
      .from('budget_allocations')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as BudgetAllocation;
  }

  static async deleteAllocation(id: string): Promise<void> {
    const { error } = await supabase
      .from('budget_allocations')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // Budget Adjustments
  static async requestAdjustment(data: CreateAdjustmentParams): Promise<BudgetAdjustment> {
    const userId = (await supabase.auth.getUser()).data.user?.id || '';
    
    const { data: adjustment, error } = await supabase
      .from('budget_adjustments')
      .insert({
        ...data,
        requested_by: userId,
        approval_status: data.amount >= 50000 ? 'pending' : 'approved',
        approved_by: data.amount < 50000 ? userId : undefined,
        approved_at: data.amount < 50000 ? new Date().toISOString() : undefined
      })
      .select()
      .single();

    if (error) throw error;

    // If auto-approved, update allocation immediately
    if (data.amount < 50000) {
      await this.applyAdjustment(adjustment as BudgetAdjustment);
    }

    return adjustment as BudgetAdjustment;
  }

  private static async applyAdjustment(adjustment: BudgetAdjustment): Promise<void> {
    const { data: allocation, error: fetchError } = await supabase
      .from('budget_allocations')
      .select('*')
      .eq('id', adjustment.budget_allocation_id)
      .single();

    if (fetchError) throw fetchError;

    let updates: Partial<BudgetAllocation> = {};

    if (adjustment.adjustment_type === 'increase') {
      updates.allocated_amount = (allocation?.allocated_amount || 0) + adjustment.amount;
    } else if (adjustment.adjustment_type === 'decrease') {
      updates.allocated_amount = (allocation?.allocated_amount || 0) - adjustment.amount;
    } else if (adjustment.adjustment_type === 'transfer' && adjustment.transfer_to_allocation_id) {
      // Decrease source
      updates.allocated_amount = (allocation?.allocated_amount || 0) - adjustment.amount;
      await this.updateAllocation(adjustment.budget_allocation_id, updates);

      // Increase target
      const { data: targetAllocation } = await supabase
        .from('budget_allocations')
        .select('*')
        .eq('id', adjustment.transfer_to_allocation_id)
        .single();

      await this.updateAllocation(adjustment.transfer_to_allocation_id, {
        allocated_amount: (targetAllocation?.allocated_amount || 0) + adjustment.amount
      });
      return;
    }

    await this.updateAllocation(adjustment.budget_allocation_id, updates);
  }

  static async getBudgetSummary(budgetId: string): Promise<BudgetSummary> {
    // Get the annual budget
    const { data: budget, error: budgetError } = await supabase
      .from('annual_budgets')
      .select('*')
      .eq('id', budgetId)
      .single();
    
    if (budgetError) throw budgetError;
    if (!budget) throw new Error('Budget not found');

    // Get allocations summary
    const { data: allocations, error: allocError } = await supabase
      .from('budget_allocations')
      .select('id, allocated_amount, reserved_amount, consumed_amount')
      .eq('annual_budget_id', budgetId);
    
    if (allocError) throw allocError;

    const totalAllocated = allocations?.reduce((sum, a) => sum + (a.allocated_amount || 0), 0) || 0;
    const totalConsumed = allocations?.reduce((sum, a) => sum + (a.consumed_amount || 0), 0) || 0;

    // Get commitments for TBV calculation
    const allocationIds = allocations?.map(a => a.id) || [];
    const { data: commitments, error: commitError } = await supabase
      .from('budget_commitments')
      .select('commitment_amount, mandate_id')
      .in('budget_allocation_id', allocationIds)
      .eq('status', 'active');
    
    if (commitError) throw commitError;

    const totalCommitted = commitments?.reduce((sum, c) => sum + (c.commitment_amount || 0), 0) || 0;

    // Get mandate IDs from active commitments
    const mandateIds = commitments?.map(c => c.mandate_id).filter(Boolean) || [];

    // Sum approved billed amounts for these mandates
    let totalBilled = 0;
    if (mandateIds.length > 0) {
      const { data: billedData, error: billedError } = await supabase
        .from('timesheet_line_items')
        .select(`
          line_amount,
          invoices!inner (mandate_id)
        `)
        .eq('status', 'approved')
        .in('invoices.mandate_id', mandateIds);
      
      if (billedError) throw billedError;
      totalBilled = billedData?.reduce((sum, item) => sum + (item.line_amount || 0), 0) || 0;
    }

    const totalAvailable = budget.total_budget - totalAllocated;
    const utilizationPct = budget.total_budget > 0 ? (totalConsumed / budget.total_budget) * 100 : 0;
    const billedPct = totalCommitted > 0 ? (totalBilled / totalCommitted) * 100 : 0;

    // Count budget alerts
    const { count: alertCount } = await supabase
      .from('budget_alert_history')
      .select('*', { count: 'exact', head: true })
      .in('allocation_id', allocationIds)
      .gte('sent_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

    return {
      total_budget: budget.total_budget,
      total_allocated: totalAllocated,
      total_committed: totalCommitted,
      total_consumed: totalConsumed,
      total_billed: totalBilled,
      total_available: totalAvailable,
      utilization_pct: utilizationPct,
      billed_pct: billedPct,
      alert_count: alertCount || 0
    };
  }

  /**
   * Get monthly burn rate data for a budget
   * Uses budget_allocations for allocated amounts and timesheet_line_items for billed amounts
   */
  static async getBurnRateData(budgetId: string) {
    // 1. Get fiscal year and total budget
    const { data: budget, error: budgetError } = await supabase
      .from('annual_budgets')
      .select('fiscal_year, total_budget')
      .eq('id', budgetId)
      .single();
      
    if (budgetError) throw budgetError;
    
    const fiscalYear = budget.fiscal_year;
    
    // 2. Get allocation summary
    const { data: allocations, error: allocError } = await supabase
      .from('budget_allocations')
      .select('id, allocated_amount')
      .eq('annual_budget_id', budgetId);
      
    if (allocError) throw allocError;
    
    if (!allocations || allocations.length === 0) {
      return this.generateEmptyBurnRateData(fiscalYear, budget.total_budget);
    }
    
    const totalAllocated = allocations.reduce(
      (sum, a) => sum + (a.allocated_amount || 0), 0
    );
    
    // 3. Get commitments for cumulative TBV tracking
    const allocationIds = allocations.map(a => a.id);
    const { data: commitments, error: commitError } = await supabase
      .from('budget_commitments')
      .select('commitment_amount, commitment_date, mandate_id, status')
      .in('budget_allocation_id', allocationIds)
      .eq('status', 'active');
      
    if (commitError) throw commitError;
    
    const cumulativeCommitments = this.calculateCumulativeAllocations(
      commitments || [],
      fiscalYear
    );

    // 4. Get mandate IDs from commitments
    const mandateIds = commitments?.map(c => c.mandate_id).filter(Boolean) || [];

    // 5. Get approved billed amounts by invoice month
    let billedByMonth = Array(12).fill(0);
    if (mandateIds.length > 0) {
      const { data: billedData, error: billedError } = await supabase
        .from('timesheet_line_items')
        .select(`
          line_amount,
          invoices!inner (mandate_id, invoice_date)
        `)
        .eq('status', 'approved')
        .in('invoices.mandate_id', mandateIds);
      
      if (billedError) throw billedError;
      
      // Group by invoice month
      billedData?.forEach(item => {
        const date = new Date(item.invoices.invoice_date);
        if (date.getFullYear() === fiscalYear) {
          const month = date.getMonth();
          billedByMonth[month] += (item.line_amount || 0);
        }
      });
    }

    // Calculate cumulative billed amounts
    const cumulativeBilled = billedByMonth.reduce((acc, val, idx) => {
      acc[idx] = (acc[idx - 1] || 0) + val;
      return acc;
    }, [] as number[]);
    
    // 6. Aggregate by month
    return this.aggregateBurnRateByMonth(
      fiscalYear,
      totalAllocated,
      budget.total_budget,
      cumulativeCommitments,
      cumulativeBilled
    );
  }

  /**
   * Calculate cumulative allocations per month based on commitment dates
   */
  private static calculateCumulativeAllocations(
    commitments: Array<{ commitment_amount: number; commitment_date: string }>,
    fiscalYear: number
  ): number[] {
    const monthlyTotals = Array(12).fill(0);
    
    commitments.forEach(c => {
      const date = new Date(c.commitment_date);
      if (date.getFullYear() === fiscalYear) {
        const month = date.getMonth();
        // Add to current and all following months
        for (let m = month; m < 12; m++) {
          monthlyTotals[m] += c.commitment_amount;
        }
      }
    });
    
    return monthlyTotals;
  }

  /**
   * Aggregate allocation data into monthly display data
   * Uses actual billed amounts from approved invoices
   */
  private static aggregateBurnRateByMonth(
    fiscalYear: number,
    totalAllocated: number,
    totalBudget: number,
    cumulativeCommitments: number[],
    cumulativeBilled: number[]
  ) {
    const months = [
      'Jan', 'Feb', 'Mrz', 'Apr', 'Mai', 'Jun',
      'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'
    ];
    
    const monthlyData: any[] = [];
    
    for (let monthIndex = 0; monthIndex < 12; monthIndex++) {
      monthlyData.push({
        date: months[monthIndex],
        totalBudget: totalBudget,
        allocated: totalAllocated,
        committed: cumulativeCommitments[monthIndex],
        billed: Math.round((cumulativeBilled[monthIndex] || 0) * 100) / 100
      });
    }
    
    return monthlyData;
  }

  /**
   * Generate empty data when no allocations exist
   */
  private static generateEmptyBurnRateData(fiscalYear: number, totalBudget: number) {
    const months = [
      'Jan', 'Feb', 'Mrz', 'Apr', 'Mai', 'Jun',
      'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'
    ];
    
    return months.map(month => ({
      date: month,
      totalBudget: totalBudget,
      allocated: 0,
      committed: 0,
      billed: 0
    }));
  }
}
