import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { BudgetAdjustment } from '@/types/budget';

export function useBudgetApprovals(orgId?: string) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: pendingApprovals = [], isLoading } = useQuery({
    queryKey: ['budget-approvals', orgId],
    queryFn: async () => {
      if (!orgId) return [];

      const { data, error } = await supabase
        .from('budget_adjustments')
        .select(`
          *,
          budget_allocation:budget_allocations!budget_adjustments_budget_allocation_id_fkey(
            id,
            allocation_key,
            allocation_type,
            allocated_amount,
            annual_budget:annual_budgets(
              id,
              fiscal_year,
              organization_id
            )
          ),
          transfer_to:budget_allocations!budget_adjustments_transfer_to_allocation_id_fkey(
            allocation_key
          )
        `)
        .eq('budget_allocation.annual_budget.organization_id', orgId)
        .eq('approval_status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as (BudgetAdjustment & { 
        budget_allocation: any;
        transfer_to: any;
      })[];
    },
    enabled: !!orgId
  });

  const approveMutation = useMutation({
    mutationFn: async (adjustmentId: string) => {
      const { data, error } = await supabase
        .from('budget_adjustments')
        .update({
          approval_status: 'approved',
          approved_at: new Date().toISOString(),
          approved_by: (await supabase.auth.getUser()).data.user?.id
        })
        .eq('id', adjustmentId)
        .select()
        .single();

      if (error) throw error;

      // Apply the adjustment
      await applyAdjustment(data);

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budget-approvals'] });
      queryClient.invalidateQueries({ queryKey: ['budget-allocations'] });
      queryClient.invalidateQueries({ queryKey: ['budget-summary'] });
      toast({
        title: 'Genehmigt',
        description: 'Die Budgetanpassung wurde erfolgreich genehmigt.'
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Fehler',
        description: error.message,
        variant: 'destructive'
      });
    }
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ adjustmentId, reason }: { adjustmentId: string; reason: string }) => {
      const { data, error } = await supabase
        .from('budget_adjustments')
        .update({
          approval_status: 'rejected',
          rejection_reason: reason,
          approved_by: (await supabase.auth.getUser()).data.user?.id
        })
        .eq('id', adjustmentId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budget-approvals'] });
      toast({
        title: 'Abgelehnt',
        description: 'Die Budgetanpassung wurde abgelehnt.'
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Fehler',
        description: error.message,
        variant: 'destructive'
      });
    }
  });

  return {
    pendingApprovals,
    isLoading,
    approve: approveMutation.mutate,
    reject: rejectMutation.mutate,
    isApproving: approveMutation.isPending,
    isRejecting: rejectMutation.isPending
  };
}

async function applyAdjustment(adjustment: BudgetAdjustment) {
  const { data: allocation, error: fetchError } = await supabase
    .from('budget_allocations')
    .select('*')
    .eq('id', adjustment.budget_allocation_id)
    .single();

  if (fetchError) throw fetchError;

  let newAllocated = allocation.allocated_amount;

  if (adjustment.adjustment_type === 'increase') {
    newAllocated += adjustment.amount;
  } else if (adjustment.adjustment_type === 'decrease') {
    newAllocated -= adjustment.amount;
  } else if (adjustment.adjustment_type === 'transfer') {
    // Decrease source
    newAllocated -= adjustment.amount;

    // Increase target
    if (adjustment.transfer_to_allocation_id) {
      const { data: targetAllocation, error: targetError } = await supabase
        .from('budget_allocations')
        .select('allocated_amount')
        .eq('id', adjustment.transfer_to_allocation_id)
        .single();

      if (targetError) throw targetError;

      await supabase
        .from('budget_allocations')
        .update({
          allocated_amount: targetAllocation.allocated_amount + adjustment.amount
        })
        .eq('id', adjustment.transfer_to_allocation_id);
    }
  }

  const { error: updateError } = await supabase
    .from('budget_allocations')
    .update({ allocated_amount: newAllocated })
    .eq('id', adjustment.budget_allocation_id);

  if (updateError) throw updateError;
}
