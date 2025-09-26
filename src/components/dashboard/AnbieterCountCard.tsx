import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useOrganizationContext } from '@/providers/OrganizationProvider';
import { KPICard } from './KPICard';
import { Building2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function AnbieterCountCard() {
  const { user } = useAuth();
  const { activeOrg } = useOrganizationContext();
  const navigate = useNavigate();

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
    <div onClick={() => navigate('/providers')} className="cursor-pointer">
      <KPICard
        title="Law Firms on Panel"
        value={isLoading ? "..." : anbieterCount?.toString() || "0"}
        icon={Building2}
        change={activeOrg ? `für ${activeOrg.org_name}` : "gesamt"}
        changeType="neutral"
      />
    </div>
  );
}