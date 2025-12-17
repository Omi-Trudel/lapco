import { useQuery } from '@tanstack/react-query';
import { BudgetService } from '@/services/budgetService';
import type { BudgetSummary } from '@/types/budget';
import { isSuccess } from '@/types/result';

export function useBudgetSummary(budgetId?: string) {
  return useQuery<BudgetSummary | null>({
    queryKey: ['budget-summary', budgetId],
    queryFn: async (): Promise<BudgetSummary | null> => {
      if (!budgetId) return null;
      const result = await BudgetService.getBudgetSummary(budgetId);
      if (isSuccess(result)) {
        return result.data;
      }
      throw new Error(result.error.message);
    },
    enabled: !!budgetId
  });
}
