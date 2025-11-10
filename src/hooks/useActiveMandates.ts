import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useOrganization } from '@/providers/OrganizationProvider';

export function useActiveMandates() {
  const { activeOrgId } = useOrganization();

  return useQuery({
    queryKey: ['active-mandates', activeOrgId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('mandates')
        .select('id, title, matter_type, created_at')
        .eq('status', 'active')
        .eq('organization_id', activeOrgId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!activeOrgId,
    staleTime: 1000 * 60 * 5,
  });
}
