import { useQuery } from '@tanstack/react-query';
import { BudgetService } from '@/services/budgetService';
import type { BurnRateData } from '@/types/budget';

export function useBudgetBurnRate(budgetId?: string) {
  return useQuery<BurnRateData[]>({
    queryKey: ['budget-burn-rate', budgetId],
    queryFn: async () => {
      if (!budgetId) return [];
      return BudgetService.getBurnRateData(budgetId);
    },
    enabled: !!budgetId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });
}
