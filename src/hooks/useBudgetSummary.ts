import { useQuery } from '@tanstack/react-query';
import { BudgetService } from '@/services/budgetService';

export function useBudgetSummary(budgetId?: string) {
  return useQuery({
    queryKey: ['budget-summary', budgetId],
    queryFn: async () => {
      if (!budgetId) return null;
      return BudgetService.getBudgetSummary(budgetId);
    },
    enabled: !!budgetId
  });
}
