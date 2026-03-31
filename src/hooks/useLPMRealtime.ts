import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';

const sb: any = supabase;

/**
 * Subscribes to Supabase Realtime changes on LPM tables
 * and invalidates relevant TanStack Query caches.
 */
export function useLPMRealtime(mandateId: string | undefined) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!mandateId) return;

    const channel = sb
      .channel(`lpm-realtime-${mandateId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'lpm_tasks', filter: `mandate_id=eq.${mandateId}` },
        () => {
          queryClient.invalidateQueries({ queryKey: ['lpm-tasks', mandateId] });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'lpm_checklist_items' },
        () => {
          queryClient.invalidateQueries({ queryKey: ['lpm-checklist'] });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'lpm_task_comments' },
        () => {
          queryClient.invalidateQueries({ queryKey: ['lpm-comments'] });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'lpm_task_attachments' },
        () => {
          queryClient.invalidateQueries({ queryKey: ['lpm-attachments'] });
        }
      )
      .subscribe();

    return () => {
      sb.removeChannel(channel);
    };
  }, [mandateId, queryClient]);
}
