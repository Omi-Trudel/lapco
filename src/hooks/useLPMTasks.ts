import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { LPMTask, LPMTaskStatus, LPMTaskPriority } from '@/types/lpm';

const sb: any = supabase;

export function useLPMTasks(mandateId: string | undefined) {
  const queryClient = useQueryClient();
  const queryKey = ['lpm-tasks', mandateId];

  const tasksQuery = useQuery({
    queryKey,
    queryFn: async (): Promise<LPMTask[]> => {
      if (!mandateId) return [];

      const { data, error } = await sb
        .from('lpm_tasks')
        .select('*')
        .eq('mandate_id', mandateId)
        .order('sort_order', { ascending: true });

      if (error) throw error;
      return (data || []) as LPMTask[];
    },
    enabled: !!mandateId,
  });

  const createTask = useMutation({
    mutationFn: async (task: Partial<LPMTask>) => {
      const { data, error } = await sb
        .from('lpm_tasks')
        .insert(task)
        .select()
        .single();
      if (error) throw error;
      return data as LPMTask;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  const updateTask = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<LPMTask> & { id: string }) => {
      const { data, error } = await sb
        .from('lpm_tasks')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as LPMTask;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  const deleteTask = useMutation({
    mutationFn: async (taskId: string) => {
      const { error } = await sb
        .from('lpm_tasks')
        .delete()
        .eq('id', taskId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  return {
    tasks: tasksQuery.data || [],
    isLoading: tasksQuery.isLoading,
    error: tasksQuery.error,
    createTask,
    updateTask,
    deleteTask,
    refetch: tasksQuery.refetch,
  };
}
