import { useQuery } from '@tanstack/react-query';
import { BudgetService } from '@/services/budgetService';
import type { BurnRateData } from '@/types/budget';
import { isSuccess } from '@/types/result';

export function useBudgetBurnRate(budgetId?: string) {
  return useQuery<BurnRateData[]>({
    queryKey: ['budget-burn-rate', budgetId],
    queryFn: async (): Promise<BurnRateData[]> => {
      if (!budgetId) return [];
      const result = await BudgetService.getBurnRateData(budgetId);
      if (isSuccess(result)) {
        return result.data as BurnRateData[];
      }
      throw new Error(result.error.message);
    },
    enabled: !!budgetId,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}
