import { useQuery } from '@tanstack/react-query';
import { SavingsCalculationService, type SavingsStats } from '@/services/savingsCalculationService';
import { useAuth } from '@/hooks/useAuth';
import { useOrganizationContext } from '@/providers/OrganizationProvider';
import { useMemo } from 'react';

// Query keys for cache management
export const SAVINGS_QUERY_KEYS = {
  all: ['savings'] as const,
  stats: (userId: string, orgId?: string) => [...SAVINGS_QUERY_KEYS.all, 'stats', userId, orgId] as const,
};

/**
 * Hook for loading savings statistics including total savings on fixed fees and caps
 */
export function useSavingsStats() {
  const { user } = useAuth();
  const { activeOrg } = useOrganizationContext();

  // Create stable query key
  const queryKey = useMemo(() => {
    if (!user?.id) {
      return ['savings', 'disabled'] as const;
    }
    return SAVINGS_QUERY_KEYS.stats(user.id, activeOrg?.org_id);
  }, [user?.id, activeOrg?.org_id]);

  const {
    data: savingsStats,
    isLoading,
    error,
    refetch,
    isError,
  } = useQuery({
    queryKey,
    queryFn: async (): Promise<SavingsStats> => {
      if (!user?.id) throw new Error('User not authenticated');
      
      return await SavingsCalculationService.getUserSavings(user.id, activeOrg?.org_id);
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
    savingsStats: savingsStats || { 
      totalSavings: 0, 
      formattedTotalSavings: "€0",
      savingsCount: 0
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