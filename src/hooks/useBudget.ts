import { useQuery } from '@tanstack/react-query';
import { BudgetService } from '@/services/budgetService';
import { useOrganization } from '@/providers/OrganizationProvider';

export function useBudget(fiscalYear?: number) {
  const { activeOrgId } = useOrganization();

  return useQuery({
    queryKey: ['annual-budgets', activeOrgId, fiscalYear],
    queryFn: async () => {
      if (!activeOrgId) return [];
      return BudgetService.getAnnualBudgets(activeOrgId, fiscalYear);
    },
    enabled: !!activeOrgId
  });
}
