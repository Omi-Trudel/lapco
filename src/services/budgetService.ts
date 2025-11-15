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

  // Budget Summary
  static async getBudgetSummary(budgetId: string): Promise<BudgetSummary> {
    const { data: allocations, error } = await supabase
      .from('budget_allocations')
      .select('*')
      .eq('annual_budget_id', budgetId);

    if (error) throw error;

    const summary = (allocations || []).reduce(
      (acc, alloc) => ({
        total_allocated: acc.total_allocated + (alloc.allocated_amount || 0),
        total_reserved: acc.total_reserved + (alloc.reserved_amount || 0),
        total_consumed: acc.total_consumed + (alloc.consumed_amount || 0),
        total_available: 0,
        utilization_pct: 0,
        alert_count: 0
      }),
      {
        total_allocated: 0,
        total_reserved: 0,
        total_consumed: 0,
        total_available: 0,
        utilization_pct: 0,
        alert_count: 0
      }
    );

    summary.total_available = summary.total_allocated - summary.total_reserved - summary.total_consumed;
    summary.utilization_pct = summary.total_allocated > 0 
      ? ((summary.total_reserved + summary.total_consumed) / summary.total_allocated) * 100 
      : 0;
    
    summary.alert_count = (allocations || []).filter(alloc => {
      const utilization = alloc.allocated_amount > 0
        ? ((alloc.reserved_amount || 0) + (alloc.consumed_amount || 0)) / alloc.allocated_amount
        : 0;
      return utilization >= 0.8;
    }).length;

    return summary;
  }

  /**
   * Get monthly burn rate data for a budget
   * Shows cumulative TBV (reserved) and consumed amounts per month
   */
  static async getBurnRateData(budgetId: string) {
    // 1. Get fiscal year
    const { data: budget, error: budgetError } = await supabase
      .from('annual_budgets')
      .select('fiscal_year, total_budget')
      .eq('id', budgetId)
      .single();
      
    if (budgetError) throw budgetError;
    
    const fiscalYear = budget.fiscal_year;
    const startDate = new Date(fiscalYear, 0, 1);
    const endDate = new Date(fiscalYear, 11, 31, 23, 59, 59);
    
    // 2. Get all allocations for this budget
    const { data: allocations, error: allocError } = await supabase
      .from('budget_allocations')
      .select('id')
      .eq('annual_budget_id', budgetId);
      
    if (allocError) throw allocError;
    
    const allocationIds = allocations?.map(a => a.id) || [];
    
    if (allocationIds.length === 0) {
      return this.generateEmptyBurnRateData(fiscalYear);
    }
    
    // 3. Get all commitments with their consumption data
    const { data: commitments, error: commitError } = await supabase
      .from('budget_commitments')
      .select(`
        id,
        mandate_id,
        commitment_amount,
        consumed_amount,
        commitment_date,
        status,
        created_at
      `)
      .in('budget_allocation_id', allocationIds)
      .order('commitment_date', { ascending: true });
      
    if (commitError) throw commitError;
    
    // 4. Get invoice history for consumed tracking
    const mandateIds = commitments?.map(c => c.mandate_id).filter(Boolean) || [];
    
    let invoiceHistory: any[] = [];
    if (mandateIds.length > 0) {
      const { data: invoices, error: invoiceError } = await supabase
        .from('invoices')
        .select('mandate_id, total_amount, reviewed_at, status')
        .in('mandate_id', mandateIds)
        .eq('status', 'approved')
        .gte('reviewed_at', startDate.toISOString())
        .lte('reviewed_at', endDate.toISOString())
        .order('reviewed_at', { ascending: true });
        
      if (!invoiceError && invoices) {
        invoiceHistory = invoices;
      }
    }
    
    // 5. Aggregate by month
    return this.aggregateBurnRateByMonth(
      fiscalYear,
      commitments || [],
      invoiceHistory,
      budget.total_budget
    );
  }

  /**
   * Aggregate commitments and invoices into monthly cumulative data
   */
  private static aggregateBurnRateByMonth(
    fiscalYear: number,
    commitments: any[],
    invoices: any[],
    totalBudget: number
  ) {
    const months = [
      'Jan', 'Feb', 'Mrz', 'Apr', 'Mai', 'Jun',
      'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'
    ];
    
    const monthlyData: any[] = [];
    let cumulativeReserved = 0;
    let cumulativeConsumed = 0;
    
    for (let monthIndex = 0; monthIndex < 12; monthIndex++) {
      const monthStart = new Date(fiscalYear, monthIndex, 1);
      const monthEnd = new Date(fiscalYear, monthIndex + 1, 0, 23, 59, 59);
      
      // Calculate RESERVED for this month
      const newCommitmentsThisMonth = commitments.filter(c => {
        const commitDate = new Date(c.commitment_date || c.created_at);
        return commitDate >= monthStart && commitDate <= monthEnd;
      });
      
      const monthReserved = newCommitmentsThisMonth.reduce(
        (sum, c) => sum + (c.commitment_amount || 0), 
        0
      );
      cumulativeReserved += monthReserved;
      
      // Calculate CONSUMED for this month
      const approvedInvoicesThisMonth = invoices.filter(inv => {
        const approvedDate = new Date(inv.reviewed_at);
        return approvedDate >= monthStart && approvedDate <= monthEnd;
      });
      
      const monthConsumed = approvedInvoicesThisMonth.reduce(
        (sum, inv) => sum + (inv.total_amount || 0),
        0
      );
      cumulativeConsumed += monthConsumed;
      
      // Calculate FORECAST
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();
      const isCurrentOrPastMonth = (
        fiscalYear < currentYear ||
        (fiscalYear === currentYear && monthIndex <= currentMonth)
      );
      
      let forecast: number;
      
      if (isCurrentOrPastMonth) {
        forecast = cumulativeConsumed;
      } else {
        const monthsElapsed = currentYear === fiscalYear 
          ? currentMonth + 1 
          : 12;
        const avgMonthlyBurn = monthsElapsed > 0 
          ? cumulativeConsumed / monthsElapsed 
          : 0;
        
        const monthsToForecast = monthIndex - (currentYear === fiscalYear ? currentMonth : 11);
        forecast = cumulativeConsumed + (avgMonthlyBurn * monthsToForecast);
        
        forecast = Math.min(forecast, totalBudget);
      }
      
      monthlyData.push({
        date: months[monthIndex],
        consumed: Math.round(cumulativeConsumed * 100) / 100,
        reserved: Math.round(cumulativeReserved * 100) / 100,
        forecast: Math.round(forecast * 100) / 100
      });
    }
    
    return monthlyData;
  }

  /**
   * Generate empty data when no commitments exist
   */
  private static generateEmptyBurnRateData(fiscalYear: number) {
    const months = [
      'Jan', 'Feb', 'Mrz', 'Apr', 'Mai', 'Jun',
      'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'
    ];
    
    return months.map(month => ({
      date: month,
      consumed: 0,
      reserved: 0,
      forecast: 0
    }));
  }
}
