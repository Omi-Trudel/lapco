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
  matter_type: string;  // Required - matter type code
  region?: string | null;  // Optional - geographic region
  organizational_unit_id?: string | null;  // Optional - FK to organizational_units
  allocated_amount: number;  // Required
  notes?: string | null;  // Optional
}

export interface OrganizationalUnit {
  id: string;
  organization_id: string;
  unit_type: 'department' | 'entity';
  unit_name: string;
  unit_code?: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  created_by?: string;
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

export interface BurnRateData {
  date: string;  // Month name (e.g., "Jan", "Feb")
  consumed: number;  // Cumulative consumed amount
  reserved: number;  // Cumulative reserved amount
  forecast: number;  // Forecasted amount
  allocated: number;  // Total allocated budget (constant reference line)
}
