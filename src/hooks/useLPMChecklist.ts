import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { LPMChecklistItem } from '@/types/lpm';

const sb: any = supabase;

export function useLPMChecklist(taskId: string | undefined) {
  const queryClient = useQueryClient();
  const queryKey = ['lpm-checklist', taskId];

  const query = useQuery({
    queryKey,
    queryFn: async (): Promise<LPMChecklistItem[]> => {
      if (!taskId) return [];
      const { data, error } = await sb
        .from('lpm_checklist_items')
        .select('*')
        .eq('task_id', taskId)
        .order('sort_order', { ascending: true });
      if (error) throw error;
      return (data || []) as LPMChecklistItem[];
    },
    enabled: !!taskId,
  });

  const addItem = useMutation({
    mutationFn: async (item: Partial<LPMChecklistItem>) => {
      const { data, error } = await sb
        .from('lpm_checklist_items')
        .insert(item)
        .select()
        .single();
      if (error) throw error;
      return data as LPMChecklistItem;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  const updateItem = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<LPMChecklistItem> & { id: string }) => {
      const { data, error } = await sb
        .from('lpm_checklist_items')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as LPMChecklistItem;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  const deleteItem = useMutation({
    mutationFn: async (itemId: string) => {
      const { error } = await sb
        .from('lpm_checklist_items')
        .delete()
        .eq('id', itemId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  return {
    items: query.data || [],
    isLoading: query.isLoading,
    addItem,
    updateItem,
    deleteItem,
  };
}
