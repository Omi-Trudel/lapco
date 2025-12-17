import { supabase } from '@/integrations/supabase/client';
import type {
  AnnualBudget,
  BudgetAllocation,
  BudgetAdjustment,
  CreateBudgetParams,
  CreateAllocationParams,
  CreateAdjustmentParams,
  BudgetSummary
} from '@/types/budget';
import { Result, success, failure, ErrorCode, isFailure } from '@/types/result';
import { mapSupabaseError } from '@/utils/errorMapper';

export class BudgetService {
  // Annual Budget CRUD
  static async createAnnualBudget(data: CreateBudgetParams): Promise<Result<AnnualBudget>> {
    const { data: budget, error } = await supabase
      .from('annual_budgets')
      .insert({
        ...data,
        created_by: (await supabase.auth.getUser()).data.user?.id || '',
        status: 'draft'
      })
      .select()
      .single();

    if (error) {
      return failure(mapSupabaseError(error).code, mapSupabaseError(error).message);
    }
    return success(budget as AnnualBudget);
  }

  static async getAnnualBudgets(orgId: string, fiscalYear?: number): Promise<Result<AnnualBudget[]>> {
    let query = supabase
      .from('annual_budgets')
      .select('*')
      .eq('organization_id', orgId)
      .order('fiscal_year', { ascending: false });

    if (fiscalYear) {
      query = query.eq('fiscal_year', fiscalYear);
    }

    const { data, error } = await query;
    if (error) {
      return failure(mapSupabaseError(error).code, mapSupabaseError(error).message);
    }
    return success((data || []) as AnnualBudget[]);
  }

  static async updateAnnualBudget(id: string, updates: Partial<AnnualBudget>): Promise<Result<AnnualBudget>> {
    const { data, error } = await supabase
      .from('annual_budgets')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return failure(mapSupabaseError(error).code, mapSupabaseError(error).message);
    }
    return success(data as AnnualBudget);
  }

  static async approveBudget(id: string): Promise<Result<AnnualBudget>> {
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

    if (error) {
      return failure(mapSupabaseError(error).code, mapSupabaseError(error).message);
    }
    return success(data as AnnualBudget);
  }

  // Budget Allocations
  static async createAllocation(data: CreateAllocationParams): Promise<Result<BudgetAllocation>> {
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

    if (error) {
      return failure(ErrorCode.DATABASE_ERROR, `Failed to create allocation: ${error.message}`);
    }
    return success(allocation);
  }

  static async getAllocations(budgetId: string, matterType?: string): Promise<Result<BudgetAllocation[]>> {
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
    if (error) {
      return failure(ErrorCode.DATABASE_ERROR, `Failed to fetch allocations: ${error.message}`);
    }
    return success(data || []);
  }

  static async updateAllocation(id: string, updates: Partial<BudgetAllocation>): Promise<Result<BudgetAllocation>> {
    const { data, error } = await supabase
      .from('budget_allocations')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return failure(mapSupabaseError(error).code, mapSupabaseError(error).message);
    }
    return success(data as BudgetAllocation);
  }

  static async deleteAllocation(id: string): Promise<Result<void>> {
    const { error } = await supabase
      .from('budget_allocations')
      .delete()
      .eq('id', id);

    if (error) {
      return failure(mapSupabaseError(error).code, mapSupabaseError(error).message);
    }
    return success(undefined);
  }

  // Budget Adjustments
  static async requestAdjustment(data: CreateAdjustmentParams): Promise<Result<BudgetAdjustment>> {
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

    if (error) {
      return failure(mapSupabaseError(error).code, mapSupabaseError(error).message);
    }

    // If auto-approved, apply adjustment immediately
    if (data.amount < 50000) {
      const applyResult = await this.applyAdjustment(adjustment as BudgetAdjustment);
      if (isFailure(applyResult)) {
        return failure(applyResult.error.code, applyResult.error.message);
      }
    }

    return success(adjustment as BudgetAdjustment);
  }

  private static async applyAdjustment(adjustment: BudgetAdjustment): Promise<Result<void>> {
    const { data: allocation, error: fetchError } = await supabase
      .from('budget_allocations')
      .select('*')
      .eq('id', adjustment.budget_allocation_id)
      .single();

    if (fetchError) {
      return failure(mapSupabaseError(fetchError).code, mapSupabaseError(fetchError).message);
    }

    let updates: Partial<BudgetAllocation> = {};

    if (adjustment.adjustment_type === 'increase') {
      updates.allocated_amount = (allocation?.allocated_amount || 0) + adjustment.amount;
    } else if (adjustment.adjustment_type === 'decrease') {
      updates.allocated_amount = (allocation?.allocated_amount || 0) - adjustment.amount;
    } else if (adjustment.adjustment_type === 'transfer' && adjustment.transfer_to_allocation_id) {
      updates.allocated_amount = (allocation?.allocated_amount || 0) - adjustment.amount;
      const updateResult = await this.updateAllocation(adjustment.budget_allocation_id, updates);
      if (isFailure(updateResult)) {
        return failure(updateResult.error.code, updateResult.error.message);
      }

      const { data: targetAllocation } = await supabase
        .from('budget_allocations')
        .select('*')
        .eq('id', adjustment.transfer_to_allocation_id)
        .single();

      const targetResult = await this.updateAllocation(adjustment.transfer_to_allocation_id, {
        allocated_amount: (targetAllocation?.allocated_amount || 0) + adjustment.amount
      });
      if (isFailure(targetResult)) {
        return failure(targetResult.error.code, targetResult.error.message);
      }
      
      return success(undefined);
    }

    const result = await this.updateAllocation(adjustment.budget_allocation_id, updates);
    if (isFailure(result)) {
      return failure(result.error.code, result.error.message);
    }
    
    return success(undefined);
  }

  static async getBudgetSummary(budgetId: string): Promise<Result<BudgetSummary>> {
    // Get the annual budget
    const { data: budget, error: budgetError } = await supabase
      .from('annual_budgets')
      .select('*')
      .eq('id', budgetId)
      .single();
    
    if (budgetError) {
      return failure(mapSupabaseError(budgetError).code, mapSupabaseError(budgetError).message);
    }
    if (!budget) {
      return failure(ErrorCode.NOT_FOUND, 'Budget not found');
    }

    // Get allocations summary
    const { data: allocations, error: allocError } = await supabase
      .from('budget_allocations')
      .select('id, allocated_amount, reserved_amount, consumed_amount')
      .eq('annual_budget_id', budgetId);
    
    if (allocError) {
      return failure(mapSupabaseError(allocError).code, mapSupabaseError(allocError).message);
    }

    const totalAllocated = allocations?.reduce((sum, a) => sum + (a.allocated_amount || 0), 0) || 0;
    const totalConsumed = allocations?.reduce((sum, a) => sum + (a.consumed_amount || 0), 0) || 0;

    // Get commitments for TBV calculation
    const allocationIds = allocations?.map(a => a.id) || [];
    const { data: commitments, error: commitError } = await supabase
      .from('budget_commitments')
      .select('commitment_amount, mandate_id')
      .in('budget_allocation_id', allocationIds)
      .eq('status', 'active');
    
    if (commitError) {
      return failure(mapSupabaseError(commitError).code, mapSupabaseError(commitError).message);
    }

    const totalCommitted = commitments?.reduce((sum, c) => sum + (c.commitment_amount || 0), 0) || 0;
    const mandateIds = commitments?.map(c => c.mandate_id).filter(Boolean) || [];

    // Sum approved billed amounts
    let totalBilled = 0;
    if (mandateIds.length > 0) {
      const { data: billedData, error: billedError } = await supabase
        .from('timesheet_line_items')
        .select(`line_amount, invoices!inner (mandate_id)`)
        .eq('status', 'approved')
        .in('invoices.mandate_id', mandateIds);
      
      if (billedError) {
        return failure(mapSupabaseError(billedError).code, mapSupabaseError(billedError).message);
      }
      totalBilled = billedData?.reduce((sum, item) => sum + (item.line_amount || 0), 0) || 0;
    }

    const totalAvailable = budget.total_budget - totalAllocated;
    const utilizationPct = budget.total_budget > 0 ? (totalConsumed / budget.total_budget) * 100 : 0;
    const billedPct = totalCommitted > 0 ? (totalBilled / totalCommitted) * 100 : 0;

    const { count: alertCount } = await supabase
      .from('budget_alert_history')
      .select('*', { count: 'exact', head: true })
      .in('allocation_id', allocationIds)
      .gte('sent_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

    return success({
      total_budget: budget.total_budget,
      total_allocated: totalAllocated,
      total_committed: totalCommitted,
      total_consumed: totalConsumed,
      total_billed: totalBilled,
      total_available: totalAvailable,
      utilization_pct: utilizationPct,
      billed_pct: billedPct,
      alert_count: alertCount || 0
    });
  }

  static async getBurnRateData(budgetId: string): Promise<Result<any[]>> {
    const { data: budget, error: budgetError } = await supabase
      .from('annual_budgets')
      .select('fiscal_year, total_budget')
      .eq('id', budgetId)
      .single();
      
    if (budgetError) {
      return failure(mapSupabaseError(budgetError).code, mapSupabaseError(budgetError).message);
    }
    
    const fiscalYear = budget.fiscal_year;
    
    const { data: allocations, error: allocError } = await supabase
      .from('budget_allocations')
      .select('id, allocated_amount')
      .eq('annual_budget_id', budgetId);
      
    if (allocError) {
      return failure(mapSupabaseError(allocError).code, mapSupabaseError(allocError).message);
    }
    
    if (!allocations || allocations.length === 0) {
      return success(this.generateEmptyBurnRateData(fiscalYear, budget.total_budget));
    }
    
    const totalAllocated = allocations.reduce((sum, a) => sum + (a.allocated_amount || 0), 0);
    
    const allocationIds = allocations.map(a => a.id);
    const { data: commitments, error: commitError } = await supabase
      .from('budget_commitments')
      .select('commitment_amount, commitment_date, mandate_id, status')
      .in('budget_allocation_id', allocationIds)
      .eq('status', 'active');
      
    if (commitError) {
      return failure(mapSupabaseError(commitError).code, mapSupabaseError(commitError).message);
    }
    
    const cumulativeCommitments = this.calculateCumulativeAllocations(commitments || [], fiscalYear);
    const mandateIds = commitments?.map(c => c.mandate_id).filter(Boolean) || [];

    let billedByMonth = Array(12).fill(0);
    if (mandateIds.length > 0) {
      const { data: billedData, error: billedError } = await supabase
        .from('timesheet_line_items')
        .select(`line_amount, invoices!inner (mandate_id, invoice_date)`)
        .eq('status', 'approved')
        .in('invoices.mandate_id', mandateIds);
      
      if (billedError) {
        return failure(mapSupabaseError(billedError).code, mapSupabaseError(billedError).message);
      }
      
      billedData?.forEach(item => {
        const date = new Date((item.invoices as any).invoice_date);
        if (date.getFullYear() === fiscalYear) {
          const month = date.getMonth();
          billedByMonth[month] += (item.line_amount || 0);
        }
      });
    }

    const cumulativeBilled = billedByMonth.reduce((acc, val, idx) => {
      acc[idx] = (acc[idx - 1] || 0) + val;
      return acc;
    }, [] as number[]);
    
    return success(this.aggregateBurnRateByMonth(fiscalYear, totalAllocated, budget.total_budget, cumulativeCommitments, cumulativeBilled));
  }

  private static calculateCumulativeAllocations(
    commitments: Array<{ commitment_amount: number; commitment_date: string }>,
    fiscalYear: number
  ): number[] {
    const monthlyTotals = Array(12).fill(0);
    
    commitments.forEach(c => {
      const date = new Date(c.commitment_date);
      if (date.getFullYear() === fiscalYear) {
        const month = date.getMonth();
        for (let m = month; m < 12; m++) {
          monthlyTotals[m] += c.commitment_amount;
        }
      }
    });
    
    return monthlyTotals;
  }

  private static aggregateBurnRateByMonth(
    fiscalYear: number,
    totalAllocated: number,
    totalBudget: number,
    cumulativeCommitments: number[],
    cumulativeBilled: number[]
  ) {
    const months = ['Jan', 'Feb', 'Mrz', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
    
    return months.map((month, idx) => ({
      date: month,
      totalBudget: totalBudget,
      allocated: totalAllocated,
      committed: cumulativeCommitments[idx],
      billed: Math.round((cumulativeBilled[idx] || 0) * 100) / 100
    }));
  }

  private static generateEmptyBurnRateData(fiscalYear: number, totalBudget: number) {
    const months = ['Jan', 'Feb', 'Mrz', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
    return months.map(month => ({
      date: month,
      totalBudget: totalBudget,
      allocated: 0,
      committed: 0,
      billed: 0
    }));
  }
}
