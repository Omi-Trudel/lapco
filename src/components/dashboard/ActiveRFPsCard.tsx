import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useOrganizationContext } from '@/providers/OrganizationProvider';
import { KPICard } from './KPICard';
import { FileText } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function ActiveRFPsCard() {
  const { user } = useAuth();
  const { activeOrg } = useOrganizationContext();
  const { t } = useTranslation(['dashboard', 'common']);

  const { data: activeRFPCount, isLoading } = useQuery({
    queryKey: ['active-rfps-count', user?.id, activeOrg?.org_id],
    queryFn: async () => {
      if (!user?.id) return 0;
      
      // Query RFPs where mandate status is "rfpd"
      if (activeOrg?.org_id) {
        // Filter by organization through mandates
        const { count } = await supabase
          .from('rfps')
          .select('id, mandates!inner(organization_id, status)', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .eq('mandates.organization_id', activeOrg.org_id)
          .eq('mandates.status', 'rfpd');
        
        return count || 0;
      }

      // If no organization selected, count all user's RFPs with mandate status "rfpd"
      const { count } = await supabase
        .from('rfps')
        .select('id, mandates!inner(status)', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('mandates.status', 'rfpd');
      
      return count || 0;
    },
    enabled: !!user?.id,
  });

  return (
    <KPICard
      title={t('dashboard:activeRfps')}
      value={isLoading ? "..." : activeRFPCount?.toString() || "0"}
      icon={FileText}
      change={activeOrg ? `${t('common:for')} ${activeOrg.org_name}` : t('common:total_lowercase')}
      changeType="neutral"
    />
  );
}