import type { Database } from '@/integrations/supabase/types';

export type AnnualBudget = Database['public']['Tables']['annual_budgets']['Row'];
export type BudgetAllocation = Database['public']['Tables']['budget_allocations']['Row'];
export type BudgetCommitment = Database['public']['Tables']['budget_commitments']['Row'] & {
  mandate_title?: string;
};
export type BudgetAdjustment = Database['public']['Tables']['budget_adjustments']['Row'];
export type BudgetForecast = Database['public']['Tables']['budget_forecasts']['Row'];

export interface CreateBudgetParams {
  fiscal_year: number;
  total_budget: number;
  organization_id: string;
  notes?: string;
}

export interface CreateAllocationParams {
  annual_budget_id: string;
  allocation_type: 'matter_type' | 'region' | 'department' | 'entity' | 'other';
  allocation_key: string;
  allocated_amount: number;
  notes?: string;
}

export interface CreateAdjustmentParams {
  budget_allocation_id: string;
  adjustment_type: 'increase' | 'decrease' | 'transfer';
  amount: number;
  reason: string;
  transfer_to_allocation_id?: string;
}

export interface BudgetSummary {
  total_allocated: number;
  total_reserved: number;
  total_consumed: number;
  total_available: number;
  utilization_pct: number;
  alert_count: number;
}
