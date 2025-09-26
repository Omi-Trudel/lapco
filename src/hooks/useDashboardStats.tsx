import { useQuery } from '@tanstack/react-query';
import { DashboardService, type DashboardStats } from '@/services/dashboardService';
import { useAuth } from '@/hooks/useAuth';
import { useOrganizationContext } from '@/providers/OrganizationProvider';
import { useMemo } from 'react';

// Query keys for cache management
export const DASHBOARD_QUERY_KEYS = {
  all: ['dashboard'] as const,
  stats: (userId: string, orgId?: string) => [...DASHBOARD_QUERY_KEYS.all, 'stats', userId, orgId] as const,
};

/**
 * Hook for loading dashboard statistics including total accepted fixed fees
 */
export function useDashboardStats() {
  const { user } = useAuth();
  const { activeOrg } = useOrganizationContext();

  // Create stable query key
  const queryKey = useMemo(() => {
    if (!user?.id) {
      return ['dashboard', 'disabled'] as const;
    }
    return DASHBOARD_QUERY_KEYS.stats(user.id, activeOrg?.org_id);
  }, [user?.id, activeOrg?.org_id]);

  const {
    data: dashboardStats,
    isLoading,
    error,
    refetch,
    isError,
  } = useQuery({
    queryKey,
    queryFn: async (): Promise<DashboardStats> => {
      if (!user?.id) throw new Error('User not authenticated');
      
      return await DashboardService.getAcceptedFixedFeesTotal(user.id, activeOrg?.org_id);
    },
    enabled: !!user?.id,
    staleTime: 2 * 60 * 1000, // 2 minutes - fresh data for financial metrics
    gcTime: 5 * 60 * 1000, // 5 minutes cache time
    retry: (failureCount, error: any) => {
      // Don't retry auth errors
      if (error?.message?.includes('not authenticated')) {
        return false;
      }
      return failureCount < 2;
    },
    refetchOnWindowFocus: false,
    refetchOnMount: true,
  });

  return {
    // Data
    dashboardStats: dashboardStats || { 
      totalAcceptedFixedFees: 0, 
      formattedTotalAcceptedFixedFees: "€0" 
    },
    
    // Loading states
    isLoading,
    isError,
    
    // Error state
    error: error as Error | null,
    
    // Actions
    refetch,
  };
}