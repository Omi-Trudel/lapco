import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MandateService, type Mandate, type CreateMandateData } from '@/services/mandateService';
import { useAuth } from '@/hooks/useAuth';
import { useOrganizationContext } from '@/hooks/useOrganizationContext';
import { ErrorHandler } from '@/utils/errorHandler';
import { toast } from '@/hooks/use-toast';
import { useMemo, useEffect } from 'react';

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

  // Handle errors with useEffect to prevent infinite loops
  useEffect(() => {
    if (error) {
      ErrorHandler.handle(error, {
        title: 'Fehler beim Laden der Mandate',
        description: 'Die Mandate konnten nicht geladen werden.',
      });
    }
  }, [error]);

  // Memoized filtered mandates
  const { activeMandates, archivedMandates } = useMemo(() => ({
    activeMandates: (mandates as Mandate[]).filter(m => m.status === 'active'),
    archivedMandates: (mandates as Mandate[]).filter(m => m.status === 'archived'),
  }), [mandates]);

  // Create mandate mutation
  const createMandateMutation = useMutation({
    mutationFn: (mandateData: CreateMandateData) => {
      if (!user) throw new Error('User not authenticated');
      if (!activeOrgId) throw new Error('No active organization');
      const dataWithOrg = { ...mandateData, organization_id: activeOrgId };
      return MandateService.createMandate(dataWithOrg, user);
    },
    onSuccess: (newMandate) => {
      queryClient.invalidateQueries({ queryKey: MANDATE_QUERY_KEYS.all });
      toast({
        title: 'Mandat erstellt',
        description: `Das Mandat "${newMandate.title}" wurde erfolgreich erstellt.`,
      });
    },
    onError: (error: any) => {
      ErrorHandler.handle(error, {
        title: 'Mandat konnte nicht erstellt werden',
      });
    },
  });

  // Update mandate mutation
  const updateMandateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Mandate> }) =>
      MandateService.updateMandate(id, data),
    onSuccess: (updatedMandate) => {
      queryClient.invalidateQueries({ queryKey: MANDATE_QUERY_KEYS.all });
      toast({
        title: 'Mandat aktualisiert',
        description: `Das Mandat "${updatedMandate.title}" wurde erfolgreich aktualisiert.`,
      });
    },
    onError: (error: any) => {
      ErrorHandler.handle(error, {
        title: 'Mandat konnte nicht aktualisiert werden',
      });
    },
  });

  // Delete mandate mutation
  const deleteMandateMutation = useMutation({
    mutationFn: (mandateId: string) => MandateService.deleteMandate(mandateId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MANDATE_QUERY_KEYS.all });
      toast({
        title: 'Mandat gelöscht',
        description: 'Das Mandat wurde erfolgreich gelöscht.',
      });
    },
    onError: (error: any) => {
      ErrorHandler.handle(error, {
        title: 'Mandat konnte nicht gelöscht werden',
      });
    },
  });

  // Archive/Unarchive mutations
  const archiveMandateMutation = useMutation({
    mutationFn: (mandateId: string) => 
      MandateService.toggleMandateStatus(mandateId, 'archived'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MANDATE_QUERY_KEYS.all });
      toast({
        title: 'Mandat archiviert',
        description: 'Das Mandat wurde erfolgreich archiviert.',
      });
    },
    onError: (error: any) => {
      ErrorHandler.handle(error, {
        title: 'Mandat konnte nicht archiviert werden',
      });
    },
  });

  const unarchiveMandateMutation = useMutation({
    mutationFn: (mandateId: string) => 
      MandateService.toggleMandateStatus(mandateId, 'active'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MANDATE_QUERY_KEYS.all });
      toast({
        title: 'Mandat wiederhergestellt',
        description: 'Das Mandat wurde erfolgreich wiederhergestellt.',
      });
    },
    onError: (error: any) => {
      ErrorHandler.handle(error, {
        title: 'Mandat konnte nicht wiederhergestellt werden',
      });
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
    createMandate: createMandateMutation.mutate,
    updateMandate: (id: string, data: Partial<Mandate>) =>
      updateMandateMutation.mutate({ id, data }),
    deleteMandate: deleteMandateMutation.mutate,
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