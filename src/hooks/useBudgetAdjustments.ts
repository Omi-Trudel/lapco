import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { BudgetAdjustment } from '@/types/budget';

export function useBudgetAdjustments(budgetId?: string) {
  return useQuery({
    queryKey: ['budget-adjustments', budgetId],
    queryFn: async () => {
      if (!budgetId) return [];

      const { data, error } = await supabase
        .from('budget_adjustments')
        .select(`
          *,
          budget_allocation:budget_allocations!budget_adjustments_budget_allocation_id_fkey(
            allocation_key,
            annual_budget_id
          )
        `)
        .eq('budget_allocation.annual_budget_id', budgetId)
        .eq('approval_status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as BudgetAdjustment[];
    },
    enabled: !!budgetId
  });
}
