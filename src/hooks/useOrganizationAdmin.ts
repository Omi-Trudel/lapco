import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useOrganizationContext } from '@/providers/OrganizationProvider';

/**
 * Hook to check if the current user is an admin of the active organization
 */
export function useOrganizationAdmin() {
  const { user } = useAuth();
  const { activeOrgId } = useOrganizationContext();

  const { data: isAdmin = false, isLoading } = useQuery({
    queryKey: ['is-organization-admin', user?.id, activeOrgId],
    queryFn: async () => {
      if (!user?.id || !activeOrgId) return false;
      
      const { data, error } = await supabase
        .rpc('is_organization_admin', {
          _user_id: user.id,
          _org_id: activeOrgId
        });
      
      if (error) {
        console.error('Error checking admin status:', error);
        return false;
      }
      
      return data || false;
    },
    enabled: !!user?.id && !!activeOrgId,
  });

  return {
    isAdmin,
    isLoading,
    canEdit: isAdmin && !isLoading
  };
}