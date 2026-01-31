import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useOrganizationContext } from '@/providers/OrganizationProvider';
import { KPICard } from './KPICard';
import { Building2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export function AnbieterCountCard() {
  const { user } = useAuth();
  const { activeOrg } = useOrganizationContext();
  const navigate = useNavigate();
  const { t } = useTranslation(['dashboard', 'common']);

  const { data: anbieterCount, isLoading } = useQuery({
    queryKey: ['anbieter-count', user?.id, activeOrg?.org_id],
    queryFn: async () => {
      if (!user?.id) return 0;
      
      // For now, count all anbieter since there's no direct organization filter on anbieter table
      // This could be enhanced later with organization-specific anbieter relationships
      const { count } = await supabase
        .from('anbieter')
        .select('id', { count: 'exact', head: true });
      
      return count || 0;
    },
    enabled: !!user?.id,
  });

  return (
    <KPICard
      title={t('dashboard:lawFirmsOnPanel')}
      value={isLoading ? "..." : anbieterCount?.toString() || "0"}
      icon={Building2}
      change={activeOrg ? `${t('common:for')} ${activeOrg.org_name}` : t('common:total_lowercase')}
      changeType="neutral"
      onClick={() => navigate('/providers')}
    />
  );
}