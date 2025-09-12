import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useOrganizationContext } from '@/providers/OrganizationProvider';
import { toast } from 'sonner';

export interface OrganizationUser {
  user_id: string;
  email: string;
  display_name: string;
  user_type: string;
  org_role: string;
  created_at: string;
  last_sign_in_at: string | null;
  is_active: boolean;
}

export function useOrganizationUsers() {
  const { activeOrgId } = useOrganizationContext();
  const queryClient = useQueryClient();

  const {
    data: users = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['organization-users', activeOrgId],
    enabled: !!activeOrgId,
    queryFn: async () => {
      if (!activeOrgId) throw new Error('No active organization');
      
      const { data, error } = await supabase.rpc('get_organization_users', {
        _org_id: activeOrgId,
      });
      
      if (error) throw error;
      return data as OrganizationUser[];
    },
  });

  const updateUserRole = useMutation({
    mutationFn: async ({ userId, newRole }: { userId: string; newRole: any }) => {
      if (!activeOrgId) throw new Error('No active organization');
      
      const { error } = await supabase
        .from('organization_users')
        .update({ role: newRole })
        .eq('user_id', userId)
        .eq('organization_id', activeOrgId);
        
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organization-users', activeOrgId] });
      toast.success('User role updated successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to update user role: ${error.message}`);
    },
  });

  const removeUser = useMutation({
    mutationFn: async (userId: string) => {
      if (!activeOrgId) throw new Error('No active organization');
      
      const { error } = await supabase
        .from('organization_users')
        .delete()
        .eq('user_id', userId)
        .eq('organization_id', activeOrgId);
        
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organization-users', activeOrgId] });
      toast.success('User removed from organization');
    },
    onError: (error: any) => {
      toast.error(`Failed to remove user: ${error.message}`);
    },
  });

  const inviteUser = useMutation({
    mutationFn: async ({ email, role = 'user' }: { email: string; role?: any }) => {
      if (!activeOrgId) throw new Error('No active organization');
      
      const { data, error } = await supabase.rpc('invite_user_to_organization', {
        _email: email,
        _org_id: activeOrgId,
        _role: role,
      });
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organization-users', activeOrgId] });
      toast.success('User invited successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to invite user: ${error.message}`);
    },
  });

  return {
    users,
    isLoading,
    error,
    updateUserRole,
    removeUser,
    inviteUser,
  };
}