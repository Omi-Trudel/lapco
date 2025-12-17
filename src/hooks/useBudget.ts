import { useQuery } from '@tanstack/react-query';
import { BudgetService } from '@/services/budgetService';
import { useOrganization } from '@/providers/OrganizationProvider';
import { isSuccess } from '@/types/result';
import type { AnnualBudget } from '@/types/budget';

export function useBudget(fiscalYear?: number) {
  const { activeOrgId } = useOrganization();

  return useQuery<AnnualBudget[]>({
    queryKey: ['annual-budgets', activeOrgId, fiscalYear],
    queryFn: async (): Promise<AnnualBudget[]> => {
      if (!activeOrgId) return [];
      const result = await BudgetService.getAnnualBudgets(activeOrgId, fiscalYear);
      if (isSuccess(result)) {
        return result.data;
      }
      throw new Error(result.error.message);
    },
    enabled: !!activeOrgId
  });
}
