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
}
