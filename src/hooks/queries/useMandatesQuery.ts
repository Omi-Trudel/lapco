import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MandateService, type Mandate, type CreateMandateData } from '@/services/mandateService';
import { useAuth } from '@/hooks/useAuth';
import { useOrganizationContext } from '@/providers/OrganizationProvider';
import { useMemo } from 'react';
import { toast } from '@/hooks/use-toast';
import { ErrorHandler } from '@/utils/errorHandler';
import { isSuccess } from '@/types/result';

// Query keys for cache management
export const MANDATE_QUERY_KEYS = {
  all: ['mandates'] as const,
  byUser: (userId: string, orgId?: string) => [...MANDATE_QUERY_KEYS.all, 'user', userId, orgId] as const,
  byId: (mandateId: string) => [...MANDATE_QUERY_KEYS.all, 'detail', mandateId] as const,
};

/**
 * Optimized hook for loading user mandates with React Query
 */
export function useMandatesQuery() {
  const { user } = useAuth();
  const { activeOrgId } = useOrganizationContext();
  const queryClient = useQueryClient();

  const queryKey = useMemo(() => {
    if (!user?.id || !activeOrgId) {
      return ['mandates', 'disabled'] as const;
    }
    return MANDATE_QUERY_KEYS.byUser(user.id, activeOrgId);
  }, [user?.id, activeOrgId]);

  const {
    data: mandates = [],
    isLoading,
    error,
    refetch,
    isError,
    isRefetching,
  } = useQuery({
    queryKey,
    queryFn: async (): Promise<Mandate[]> => {
      if (!user?.id) throw new Error('User not authenticated');
      if (!activeOrgId) throw new Error('No active organization');
      
      const result = await MandateService.getMandatesForUser(user.id, activeOrgId);
      if (isSuccess(result)) {
        return result.data;
      }
      
      toast({
        title: 'Fehler beim Laden der Mandate',
        description: result.error.message,
        variant: 'destructive'
      });
      throw new Error(result.error.message);
    },
    enabled: !!user?.id && !!activeOrgId,
    staleTime: 1 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: (failureCount, error: any) => {
      if (error?.message?.includes('not authenticated') || error?.message?.includes('No active organization')) {
        return false;
      }
      return failureCount < 2;
    },
    refetchOnWindowFocus: false,
    refetchOnMount: true,
  });

  const { activeMandates, instructedMandates, rfpdMandates, archivedMandates } = useMemo(() => ({
    activeMandates: (mandates as Mandate[]).filter(m => m.status === 'active'),
    instructedMandates: (mandates as Mandate[]).filter(m => m.status === 'instructed'),
    rfpdMandates: (mandates as Mandate[]).filter(m => m.status === 'rfpd'),
    archivedMandates: (mandates as Mandate[]).filter(m => m.status === 'archived'),
  }), [mandates]);

  const createMandateMutation = useMutation({
    mutationFn: async (mandateData: CreateMandateData): Promise<Mandate> => {
      if (!user) throw new Error('Benutzer nicht authentifiziert');
      if (!activeOrgId) throw new Error('Keine aktive Organisation verfügbar');
      
      const finalData = { 
        ...mandateData, 
        organization_id: mandateData.organization_id || activeOrgId 
      };
      
      const result = await MandateService.createMandate(finalData, user);
      if (isSuccess(result)) {
        return result.data;
      }
      throw new Error(result.error.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MANDATE_QUERY_KEYS.all });
    },
    onError: (error: any) => {
      console.error('Failed to create mandate in mutation:', error);
      throw error;
    },
  });

  const updateMandateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Mandate> }): Promise<Mandate> => {
      const result = await MandateService.updateMandate(id, data);
      if (isSuccess(result)) {
        return result.data;
      }
      throw new Error(result.error.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MANDATE_QUERY_KEYS.all });
    },
    onError: (error: any) => {
      console.error('Failed to update mandate:', error);
    },
  });

  const deleteMandateMutation = useMutation({
    mutationFn: async (mandateId: string): Promise<void> => {
      const result = await MandateService.deleteMandate(mandateId);
      if (isSuccess(result)) {
        return;
      }
      throw new Error(result.error.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MANDATE_QUERY_KEYS.all });
    },
    onError: (error: any) => {
      console.error('Failed to delete mandate:', error);
      throw error;
    },
  });

  const archiveMandateMutation = useMutation({
    mutationFn: async (mandateId: string): Promise<Mandate> => {
      const result = await MandateService.toggleMandateStatus(mandateId, 'archived');
      if (isSuccess(result)) {
        return result.data;
      }
      throw new Error(result.error.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MANDATE_QUERY_KEYS.all });
    },
    onError: (error: any) => {
      console.error('Failed to archive mandate:', error);
    },
  });

  const unarchiveMandateMutation = useMutation({
    mutationFn: async (mandateId: string): Promise<Mandate> => {
      const result = await MandateService.toggleMandateStatus(mandateId, 'active');
      if (isSuccess(result)) {
        return result.data;
      }
      throw new Error(result.error.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MANDATE_QUERY_KEYS.all });
    },
    onError: (error: any) => {
      console.error('Failed to unarchive mandate:', error);
    },
  });

  const prefetchMandates = () => {
    if (user?.id && activeOrgId) {
      queryClient.prefetchQuery({
        queryKey: MANDATE_QUERY_KEYS.byUser(user.id, activeOrgId),
        queryFn: async () => {
          const result = await MandateService.getMandatesForUser(user.id, activeOrgId);
          if (isSuccess(result)) return result.data;
          throw new Error(result.error.message);
        },
        staleTime: 1 * 60 * 1000,
      });
    }
  };

  return {
    mandates,
    activeMandates,
    instructedMandates,
    rfpdMandates,
    archivedMandates,
    isLoading,
    isError,
    isRefetching,
    isCreating: createMandateMutation.isPending,
    isUpdating: updateMandateMutation.isPending,
    isDeleting: deleteMandateMutation.isPending,
    error: error as Error | null,
    refetch,
    prefetchMandates,
    createMandate: createMandateMutation.mutateAsync,
    updateMandate: updateMandateMutation.mutateAsync,
    deleteMandate: deleteMandateMutation.mutateAsync,
    archiveMandate: archiveMandateMutation.mutate,
    unarchiveMandate: unarchiveMandateMutation.mutate,
  };
}

/**
 * Hook for loading a single mandate with details
 */
export function useMandateQuery(mandateId: string) {
  return useQuery({
    queryKey: MANDATE_QUERY_KEYS.byId(mandateId),
    queryFn: async () => {
      throw new Error('Detailed mandate loading not implemented yet');
    },
    enabled: !!mandateId,
    staleTime: 5 * 60 * 1000,
  });
}
