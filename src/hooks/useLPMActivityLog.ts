import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { LPMActivityLogEntry } from '@/types/lpm';

const sb: any = supabase;

export function useLPMActivityLog(taskId: string | undefined, limit = 10) {
  const query = useQuery({
    queryKey: ['lpm-activity', taskId, limit],
    queryFn: async (): Promise<LPMActivityLogEntry[]> => {
      if (!taskId) return [];
      const { data, error } = await sb
        .from('lpm_activity_log')
        .select('*')
        .eq('task_id', taskId)
        .order('created_at', { ascending: false })
        .limit(limit);
      if (error) throw error;
      return (data || []) as LPMActivityLogEntry[];
    },
    enabled: !!taskId,
  });

  return {
    entries: query.data || [],
    isLoading: query.isLoading,
  };
}
