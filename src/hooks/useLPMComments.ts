import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { LPMTaskComment } from '@/types/lpm';

const sb: any = supabase;

export function useLPMComments(taskId: string | undefined) {
  const queryClient = useQueryClient();
  const queryKey = ['lpm-comments', taskId];

  const query = useQuery({
    queryKey,
    queryFn: async (): Promise<LPMTaskComment[]> => {
      if (!taskId) return [];
      const { data, error } = await sb
        .from('lpm_task_comments')
        .select('*, user:profiles!lpm_task_comments_user_id_fkey(display_name)')
        .eq('task_id', taskId)
        .order('created_at', { ascending: true });
      if (error) {
        // Fallback without join if FK name doesn't match
        const { data: fallback, error: err2 } = await sb
          .from('lpm_task_comments')
          .select('*')
          .eq('task_id', taskId)
          .order('created_at', { ascending: true });
        if (err2) throw err2;
        return (fallback || []) as LPMTaskComment[];
      }
      return (data || []) as LPMTaskComment[];
    },
    enabled: !!taskId,
  });

  const addComment = useMutation({
    mutationFn: async (comment: Partial<LPMTaskComment>) => {
      const { data, error } = await sb
        .from('lpm_task_comments')
        .insert(comment)
        .select()
        .single();
      if (error) throw error;
      return data as LPMTaskComment;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  const deleteComment = useMutation({
    mutationFn: async (commentId: string) => {
      const { error } = await sb
        .from('lpm_task_comments')
        .delete()
        .eq('id', commentId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  return {
    comments: query.data || [],
    isLoading: query.isLoading,
    addComment,
    deleteComment,
  };
}
