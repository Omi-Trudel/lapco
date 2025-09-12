import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ProviderService } from '@/services/providerService';
import type { Provider, Rating, Benchmark } from '@/types/provider';
import { useOrganizationContext } from '@/providers/OrganizationProvider';
import { ErrorHandler } from '@/utils/errorHandler';
import { useMemo } from 'react';

// Query keys for better cache management
export const PROVIDER_QUERY_KEYS = {
  all: ['providers'] as const,
  providers: () => [...PROVIDER_QUERY_KEYS.all, 'list'] as const,
  ratings: () => [...PROVIDER_QUERY_KEYS.all, 'ratings'] as const,
  benchmarks: () => [...PROVIDER_QUERY_KEYS.all, 'benchmarks'] as const,
  criteria: () => [...PROVIDER_QUERY_KEYS.all, 'criteria'] as const,
  combined: () => [...PROVIDER_QUERY_KEYS.all, 'combined'] as const,
};

export interface ProviderFilters {
  size?: string;
  category?: string;
  specialties?: string[];
  minAfa?: number;
}

export interface UseProvidersQueryOptions {
  filters?: ProviderFilters;
  sortBy?: string;
}

/**
 * Optimized hook for loading all provider data with React Query caching
 */
export function useProvidersQuery(options: UseProvidersQueryOptions = {}) {
  const { filters = { size: "all", category: "all", specialties: [], minAfa: 0 }, sortBy = "score" } = options;
  const { activeOrgId } = useOrganizationContext();

  // Load all provider data with a single query
  const {
    data: combinedData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: [...PROVIDER_QUERY_KEYS.combined(), activeOrgId],
    queryFn: () => ProviderService.loadAllProviderData(),
    enabled: !!activeOrgId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Handle errors separately
  if (error) {
    ErrorHandler.handle(error, {
      title: 'Fehler beim Laden der Anbieter',
      description: 'Die Anbieterübersicht konnte nicht geladen werden.',
    });
  }

  // Memoized calculations to prevent unnecessary recalculations
  const computedData = useMemo(() => {
    if (!combinedData) {
      return {
        providers: [],
        ratings: [],
        benchmarks: [],
        criteriaWeights: {},
        filteredProviders: [],
        getProviderScore: () => 0,
        getProviderRank: () => 0,
      };
    }

    const { providers, ratings, benchmarks, criteriaWeights } = combinedData;

    // Filter and sort providers
    const filteredProviders = ProviderService.sortProviders(
      ProviderService.filterProviders(providers, filters),
      sortBy,
      ratings,
      criteriaWeights
    );

    const getProviderScore = (providerId: string): number => {
      return ProviderService.calculateProviderScore(providerId, ratings, criteriaWeights);
    };

    const getProviderRank = (providerId: string): number => {
      return ProviderService.getProviderRank(providerId, providers, ratings, criteriaWeights);
    };

    return {
      providers,
      ratings,
      benchmarks,
      criteriaWeights,
      filteredProviders,
      getProviderScore,
      getProviderRank,
    };
  }, [combinedData, filters, sortBy]);

  return {
    ...computedData,
    isLoading,
    error: error as Error | null,
    refetch,
  };
}

/**
 * Mutation hook for creating provider ratings
 */
export function useCreateRatingMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (ratingData: Omit<Rating, 'id'>) => {
      // This would be implemented when we have a rating creation service
      throw new Error('Rating creation not implemented yet');
    },
    onSuccess: () => {
      // Invalidate and refetch provider data
      queryClient.invalidateQueries({ queryKey: PROVIDER_QUERY_KEYS.all });
    },
    onError: (error: any) => {
      ErrorHandler.handle(error, {
        title: 'Bewertung konnte nicht erstellt werden',
      });
    },
  });
}

/**
 * Hook for shortlist management
 */
export function useShortlistMutation() {
  const queryClient = useQueryClient();

  const addToShortlist = useMutation({
    mutationFn: async (providerId: string) => {
      // This would call a shortlist service
      throw new Error('Shortlist functionality not implemented yet');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROVIDER_QUERY_KEYS.all });
    },
  });

  const removeFromShortlist = useMutation({
    mutationFn: async (providerId: string) => {
      // This would call a shortlist service
      throw new Error('Shortlist functionality not implemented yet');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROVIDER_QUERY_KEYS.all });
    },
  });

  return { addToShortlist, removeFromShortlist };
}