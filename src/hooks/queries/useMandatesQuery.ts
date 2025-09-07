import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MandateService, type Mandate, type CreateMandateData } from '@/services/mandateService';
import { useAuth } from '@/hooks/useAuth';
import { useOrganizationContext } from '@/hooks/useOrganizationContext';
import { useMemo } from 'react';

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
  } = useQuery({
    queryKey,
    queryFn: () => {
      if (!user?.id) throw new Error('User not authenticated');
      if (!activeOrgId) throw new Error('No active organization');
      return MandateService.getMandatesForUser(user.id, activeOrgId);
    },
    enabled: !!user?.id && !!activeOrgId,
    staleTime: 2 * 60 * 1000, // 2 minutes for more frequent updates
  });

  // Note: Error handling is now done at the component level to prevent infinite loops

  // Memoized filtered mandates
  const { activeMandates, archivedMandates } = useMemo(() => ({
    activeMandates: (mandates as Mandate[]).filter(m => m.status === 'active'),
    archivedMandates: (mandates as Mandate[]).filter(m => m.status === 'archived'),
  }), [mandates]);

  // Create mandate mutation
  const createMandateMutation = useMutation({
    mutationFn: (mandateData: CreateMandateData) => {
      console.log('Creating mandate with data:', mandateData);
      
      if (!user) throw new Error('Benutzer nicht authentifiziert');
      if (!activeOrgId) throw new Error('Keine aktive Organisation verfügbar');
      
      // Validate organization_id is properly set
      const finalData = { 
        ...mandateData, 
        organization_id: mandateData.organization_id || activeOrgId 
      };
      
      console.log('Final mandate data:', finalData);
      return MandateService.createMandate(finalData, user);
    },
    onSuccess: (newMandate) => {
      queryClient.invalidateQueries({ queryKey: MANDATE_QUERY_KEYS.all });
      console.log('Mandate created successfully:', newMandate.title);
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
      console.log('Mandate updated successfully:', updatedMandate.title);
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
      console.log('Mandate deleted successfully');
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
      console.log('Mandate archived successfully');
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
      console.log('Mandate unarchived successfully');
    },
    onError: (error: any) => {
      console.error('Failed to unarchive mandate:', error);
    },
  });

  return {
    // Data
    mandates,
    activeMandates,
    archivedMandates,
    
    // Loading states
    isLoading,
    isCreating: createMandateMutation.isPending,
    isUpdating: updateMandateMutation.isPending,
    isDeleting: deleteMandateMutation.isPending,
    
    // Error state
    error: error as Error | null,
    
    // Actions
    refetch,
    createMandate: createMandateMutation.mutateAsync,
    updateMandate: (id: string, data: Partial<Mandate>) =>
      updateMandateMutation.mutate({ id, data }),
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