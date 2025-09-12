import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useOrganizationContext } from '@/hooks/useOrganizationContext';
import { KPICard } from './KPICard';
import { FileText } from 'lucide-react';

export function ActiveRFPsCard() {
  const { user } = useAuth();
  const { activeOrg } = useOrganizationContext();

  const { data: activeRFPCount, isLoading } = useQuery({
    queryKey: ['active-rfps-count', user?.id, activeOrg?.org_id],
    queryFn: async () => {
      if (!user?.id) return 0;
      
      // Query RFPs that are active (either with "sent" status or mandate rfp_status "active")
      if (activeOrg?.org_id) {
        // Filter by organization through mandates
        const { count } = await supabase
          .from('rfps')
          .select('id, mandates!inner(organization_id, rfp_status)', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .eq('mandates.organization_id', activeOrg.org_id)
          .or('status.eq.sent,mandates.rfp_status.eq.active');
        
        return count || 0;
      }

      // If no organization selected, count all user's active RFPs
      const { count } = await supabase
        .from('rfps')
        .select('id, mandates(rfp_status)', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .or('status.eq.sent,mandates.rfp_status.eq.active');
      
      return count || 0;
    },
    enabled: !!user?.id,
  });

  return (
    <KPICard
      title="Active RFPs"
      value={isLoading ? "..." : activeRFPCount?.toString() || "0"}
      icon={FileText}
      change={activeOrg ? `for ${activeOrg.org_name}` : "total"}
      changeType="neutral"
    />
  );
}