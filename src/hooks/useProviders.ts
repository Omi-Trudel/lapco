import { useState } from 'react';
import { useProvidersQuery, type ProviderFilters, type UseProvidersQueryOptions } from './queries/useProvidersQuery';
import { Provider, Rating } from "@/types/provider";

/**
 * @deprecated Use useProvidersQuery instead for better performance and caching
 * This hook is kept for backward compatibility
 */
export interface UseProvidersReturn {
  providers: Provider[];
  ratings: Rating[];
  benchmarks: any[]; // Keep as any[] for now to avoid conflicts
  criteriaWeights: Record<string, number>;
  loading: boolean;
  error: Error | null;
  refetch: () => void;
  getProviderScore: (providerId: string) => number;
  getProviderRank: (providerId: string) => number;
  filteredProviders: Provider[];
  setFilters: (filters: ProviderFilters) => void;
  setSortBy: (sortBy: string) => void;
}

export { type ProviderFilters };

/**
 * @deprecated Use useProvidersQuery instead for better performance and caching
 */
export function useProviders(): UseProvidersReturn {
  // Filter and sort state
  const [filters, setFilters] = useState<ProviderFilters>({
    size: "all",
    category: "all",
    specialties: [],
    minAfa: 0
  });
  const [sortBy, setSortBy] = useState<string>("score");

  // Use the new optimized query hook
  const queryResult = useProvidersQuery({ filters, sortBy });

  return {
    providers: queryResult.providers,
    ratings: queryResult.ratings,
    benchmarks: queryResult.benchmarks,
    criteriaWeights: queryResult.criteriaWeights,
    loading: queryResult.isLoading,
    error: queryResult.error,
    refetch: () => { queryResult.refetch(); },
    getProviderScore: queryResult.getProviderScore,
    getProviderRank: queryResult.getProviderRank,
    filteredProviders: queryResult.filteredProviders,
    setFilters,
    setSortBy
  };
}