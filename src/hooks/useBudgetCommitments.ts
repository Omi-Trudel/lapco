import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { BudgetCommitment } from '@/types/budget';

export function useBudgetCommitments(allocationId?: string) {
  return useQuery({
    queryKey: ['budget-commitments', allocationId],
    queryFn: async () => {
      if (!allocationId) return [];

      const { data, error } = await supabase
        .from('budget_commitments')
        .select(`
          *,
          mandate:mandates(title, status)
        `)
        .eq('budget_allocation_id', allocationId)
        .order('commitment_date', { ascending: false });

      if (error) throw error;

      return (data || []).map(commitment => ({
        ...commitment,
        mandate_title: commitment.mandate?.title
      })) as BudgetCommitment[];
    },
    enabled: !!allocationId
  });
}
