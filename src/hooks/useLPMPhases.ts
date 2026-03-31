import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { LPMPhase } from '@/types/lpm';

const sb: any = supabase;

export function useLPMPhases(mandateId: string | undefined) {
  const queryClient = useQueryClient();
  const queryKey = ['lpm-phases', mandateId];

  const phasesQuery = useQuery({
    queryKey,
    queryFn: async (): Promise<LPMPhase[]> => {
      if (!mandateId) return [];

      const { data, error } = await sb
        .from('lpm_phases')
        .select('*')
        .eq('mandate_id', mandateId)
        .order('sort_order', { ascending: true });

      if (error) throw error;
      return (data || []) as LPMPhase[];
    },
    enabled: !!mandateId,
  });

  const createPhase = useMutation({
    mutationFn: async (phase: Partial<LPMPhase>) => {
      const { data, error } = await sb
        .from('lpm_phases')
        .insert(phase)
        .select()
        .single();
      if (error) throw error;
      return data as LPMPhase;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  const updatePhase = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<LPMPhase> & { id: string }) => {
      const { data, error } = await sb
        .from('lpm_phases')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as LPMPhase;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  const deletePhase = useMutation({
    mutationFn: async (phaseId: string) => {
      const { error } = await sb
        .from('lpm_phases')
        .delete()
        .eq('id', phaseId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  return {
    phases: phasesQuery.data || [],
    isLoading: phasesQuery.isLoading,
    error: phasesQuery.error,
    createPhase,
    updatePhase,
    deletePhase,
    refetch: phasesQuery.refetch,
  };
}
