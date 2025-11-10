import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MandateService, type Mandate, type CreateMandateData } from '@/services/mandateService';
import { useAuth } from '@/hooks/useAuth';
import { useOrganizationContext } from '@/providers/OrganizationProvider';
import { useMemo } from 'react';
import { toast } from '@/hooks/use-toast';
import { ErrorHandler } from '@/utils/errorHandler';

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

  // Create stable query key that doesn't cause infinite loops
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
    queryFn: async () => {
      if (!user?.id) throw new Error('User not authenticated');
      if (!activeOrgId) throw new Error('No active organization');
      
      try {
        return await MandateService.getMandatesForUser(user.id, activeOrgId);
      } catch (error) {
        // Enhanced error handling with user feedback
        const handledError = ErrorHandler.handleSupabaseError(error);
        toast({
          title: 'Fehler beim Laden der Mandate',
          description: handledError.message,
          variant: 'destructive'
        });
        throw handledError;
      }
    },
    enabled: !!user?.id && !!activeOrgId,
    staleTime: 1 * 60 * 1000, // 1 minute for faster updates
    gcTime: 5 * 60 * 1000, // 5 minutes cache time
    retry: (failureCount, error: any) => {
      // Don't retry auth errors
      if (error?.message?.includes('not authenticated') || error?.message?.includes('No active organization')) {
        return false;
      }
      return failureCount < 2;
    },
    refetchOnWindowFocus: false,
    refetchOnMount: true,
  });

  // Enhanced status filtering to include 'open' mandates in a separate category
  // NOTE: Proposal templates (is_proposal_template = true) are already filtered out in MandateService
  const { activeMandates, rfpdMandates, archivedMandates, openMandates } = useMemo(() => ({
    activeMandates: (mandates as Mandate[]).filter(m => m.status === 'active'),
    rfpdMandates: (mandates as Mandate[]).filter(m => m.status === 'rfpd'),
    archivedMandates: (mandates as Mandate[]).filter(m => m.status === 'archived'),
    openMandates: (mandates as Mandate[]).filter(m => m.status === 'open'),
  }), [mandates]);

  // Create mandate mutation
  const createMandateMutation = useMutation({
    mutationFn: (mandateData: CreateMandateData) => {
      // Create mandate with validated data
      
      if (!user) throw new Error('Benutzer nicht authentifiziert');
      if (!activeOrgId) throw new Error('Keine aktive Organisation verfügbar');
      
      // Validate organization_id is properly set
      const finalData = { 
        ...mandateData, 
        organization_id: mandateData.organization_id || activeOrgId 
      };
      
      // Finalize mandate data with organization
      return MandateService.createMandate(finalData, user);
    },
    onSuccess: (newMandate) => {
      queryClient.invalidateQueries({ queryKey: MANDATE_QUERY_KEYS.all });
      // Mandate created successfully
    },
    onError: (error: any) => {
      console.error('Failed to create mandate in mutation:', error);
      throw error; // Re-throw to propagate to UI
    },
  });

  // Update mandate mutation
  const updateMandateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Mandate> }) =>
      MandateService.updateMandate(id, data),
    onSuccess: (updatedMandate) => {
      queryClient.invalidateQueries({ queryKey: MANDATE_QUERY_KEYS.all });
      // Mandate updated successfully
    },
    onError: (error: any) => {
      console.error('Failed to update mandate:', error);
    },
  });

  // Delete mandate mutation
  const deleteMandateMutation = useMutation({
    mutationFn: (mandateId: string) => MandateService.deleteMandate(mandateId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MANDATE_QUERY_KEYS.all });
      // Mandate deleted successfully
    },
    onError: (error: any) => {
      console.error('Failed to delete mandate:', error);
      throw error; // Re-throw for better error handling
    },
  });

  // Archive/Unarchive mutations
  const archiveMandateMutation = useMutation({
    mutationFn: (mandateId: string) => 
      MandateService.toggleMandateStatus(mandateId, 'archived'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MANDATE_QUERY_KEYS.all });
      // Mandate archived successfully
    },
    onError: (error: any) => {
      console.error('Failed to archive mandate:', error);
    },
  });

  const unarchiveMandateMutation = useMutation({
    mutationFn: (mandateId: string) => 
      MandateService.toggleMandateStatus(mandateId, 'active'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MANDATE_QUERY_KEYS.all });
      // Mandate unarchived successfully
    },
    onError: (error: any) => {
      console.error('Failed to unarchive mandate:', error);
    },
  });

  // Prefetch function for sidebar hover
  const prefetchMandates = () => {
    if (user?.id && activeOrgId) {
      queryClient.prefetchQuery({
        queryKey: MANDATE_QUERY_KEYS.byUser(user.id, activeOrgId),
        queryFn: () => MandateService.getMandatesForUser(user.id, activeOrgId),
        staleTime: 1 * 60 * 1000,
      });
    }
  };

  return {
    // Data
    mandates,
    activeMandates,
    rfpdMandates,
    archivedMandates,
    openMandates,
    
    // Loading states
    isLoading,
    isError,
    isRefetching,
    isCreating: createMandateMutation.isPending,
    isUpdating: updateMandateMutation.isPending,
    isDeleting: deleteMandateMutation.isPending,
    
    // Error state
    error: error as Error | null,
    
    // Actions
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
      // This would be implemented when we have a detailed mandate service
      throw new Error('Detailed mandate loading not implemented yet');
    },
    enabled: !!mandateId,
    staleTime: 5 * 60 * 1000,
  });
}