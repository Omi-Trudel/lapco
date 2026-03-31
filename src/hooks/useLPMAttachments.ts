import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { LPMTaskAttachment } from '@/types/lpm';

const sb: any = supabase;

export function useLPMAttachments(taskId: string | undefined) {
  const queryClient = useQueryClient();
  const queryKey = ['lpm-attachments', taskId];

  const query = useQuery({
    queryKey,
    queryFn: async (): Promise<LPMTaskAttachment[]> => {
      if (!taskId) return [];
      const { data, error } = await sb
        .from('lpm_task_attachments')
        .select('*')
        .eq('task_id', taskId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as LPMTaskAttachment[];
    },
    enabled: !!taskId,
  });

  const addAttachment = useMutation({
    mutationFn: async (attachment: Partial<LPMTaskAttachment>) => {
      const { data, error } = await sb
        .from('lpm_task_attachments')
        .insert(attachment)
        .select()
        .single();
      if (error) throw error;
      return data as LPMTaskAttachment;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  const deleteAttachment = useMutation({
    mutationFn: async (attachmentId: string) => {
      const { error } = await sb
        .from('lpm_task_attachments')
        .delete()
        .eq('id', attachmentId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  return {
    attachments: query.data || [],
    isLoading: query.isLoading,
    addAttachment,
    deleteAttachment,
  };
}
