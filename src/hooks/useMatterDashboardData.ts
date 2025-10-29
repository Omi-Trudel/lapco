import { useQuery } from '@tanstack/react-query';
import { MatterDashboardService } from '@/services/matterDashboardService';
import type { MatterDashboardFilters } from '@/types/matterDashboard';
import { useOrganization } from '@/providers/OrganizationProvider';

export function useMatterDashboardData(filters: MatterDashboardFilters) {
  const { activeOrgId } = useOrganization();

  return useQuery({
    queryKey: ['matter-dashboard', activeOrgId, filters],
    queryFn: () => MatterDashboardService.fetchMatterDashboardData(activeOrgId!, filters),
    enabled: !!activeOrgId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}
