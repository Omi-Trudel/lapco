import { useQuery } from '@tanstack/react-query';
import { BudgetService } from '@/services/budgetService';
import type { BudgetAllocation } from '@/types/budget';
import { isSuccess } from '@/types/result';

export function useBudgetAllocations(budgetId?: string, allocationType?: string) {
  return useQuery<BudgetAllocation[]>({
    queryKey: ['budget-allocations', budgetId, allocationType],
    queryFn: async (): Promise<BudgetAllocation[]> => {
      if (!budgetId) return [];
      const result = await BudgetService.getAllocations(budgetId, allocationType);
      if (isSuccess(result)) {
        return result.data;
      }
      throw new Error(result.error.message);
    },
    enabled: !!budgetId
  });
}
