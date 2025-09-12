import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useOrganizationContext } from '@/providers/OrganizationProvider';
import { toast } from 'sonner';
import type { MandateMember } from '@/types/mandate';

export function useMandateMembers(mandateId?: string) {
  const { activeOrgId } = useOrganizationContext();
  const queryClient = useQueryClient();

  const {
    data: members = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['mandate-members', mandateId],
    enabled: !!mandateId,
    queryFn: async () => {
      if (!mandateId) throw new Error('No mandate ID provided');
      
      const { data, error } = await supabase.rpc('get_mandate_members', {
        _mandate_id: mandateId,
      });
      
      if (error) throw error;
      return data as MandateMember[];
    },
  });

  const addMember = useMutation({
    mutationFn: async ({ userId, role = 'viewer' }: { userId: string; role?: 'viewer' | 'editor' }) => {
      if (!mandateId) throw new Error('No mandate ID provided');
      
      const { data, error } = await supabase.rpc('add_mandate_member', {
        _mandate_id: mandateId,
        _user_id: userId,
        _role: role,
      });
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mandate-members', mandateId] });
      toast.success('Zugriff erfolgreich gewährt');
    },
    onError: (error: any) => {
      toast.error(`Fehler beim Gewähren des Zugriffs: ${error.message}`);
    },
  });

  const removeMember = useMutation({
    mutationFn: async (userId: string) => {
      if (!mandateId) throw new Error('No mandate ID provided');
      
      const { data, error } = await supabase.rpc('remove_mandate_member', {
        _mandate_id: mandateId,
        _user_id: userId,
      });
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mandate-members', mandateId] });
      toast.success('Zugriff erfolgreich entfernt');
    },
    onError: (error: any) => {
      toast.error(`Fehler beim Entfernen des Zugriffs: ${error.message}`);
    },
  });

  return {
    members,
    isLoading,
    error,
    addMember,
    removeMember,
  };
}