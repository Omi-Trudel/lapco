import { useQuery } from '@tanstack/react-query';
import { BudgetService } from '@/services/budgetService';

export function useBudgetAllocations(budgetId?: string, allocationType?: string) {
  return useQuery({
    queryKey: ['budget-allocations', budgetId, allocationType],
    queryFn: async () => {
      if (!budgetId) return [];
      return BudgetService.getAllocations(budgetId, allocationType);
    },
    enabled: !!budgetId
  });
}
