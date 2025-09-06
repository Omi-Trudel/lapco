import { useState, useEffect } from 'react';
import { ProviderService, type Provider, type Rating, type Benchmark } from '@/services/providerService';
import { toast } from '@/hooks/use-toast';

export interface UseProvidersReturn {
  providers: Provider[];
  ratings: Rating[];
  benchmarks: Benchmark[];
  criteriaWeights: Record<string, number>;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  getProviderScore: (providerId: string) => number;
  getProviderRank: (providerId: string) => number;
  filteredProviders: Provider[];
  setFilters: (filters: ProviderFilters) => void;
  setSortBy: (sortBy: string) => void;
}

export interface ProviderFilters {
  size?: string;
  category?: string;
  specialties?: string[];
  minAfa?: number;
}

export function useProviders() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [benchmarks, setBenchmarks] = useState<Benchmark[]>([]);
  const [criteriaWeights, setCriteriaWeights] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  
  // Filter and sort state
  const [filters, setFilters] = useState<ProviderFilters>({
    size: "all",
    category: "all",
    specialties: [],
    minAfa: 0
  });
  const [sortBy, setSortBy] = useState<string>("score");

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await ProviderService.loadAllProviderData();
      
      setProviders(data.providers);
      setRatings(data.ratings);
      setBenchmarks(data.benchmarks);
      setCriteriaWeights(data.criteriaWeights);
    } catch (err) {
      const error = err as Error;
      setError(error);
      toast({
        title: "Fehler beim Laden der Daten",
        description: "Die Anbieterübersicht konnte nicht geladen werden.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getProviderScore = (providerId: string): number => {
    return ProviderService.calculateProviderScore(providerId, ratings, criteriaWeights);
  };

  const getProviderRank = (providerId: string): number => {
    return ProviderService.getProviderRank(providerId, providers, ratings, criteriaWeights);
  };

  // Calculate filtered and sorted providers
  const filteredProviders = ProviderService.sortProviders(
    ProviderService.filterProviders(providers, filters),
    sortBy,
    ratings,
    criteriaWeights
  );

  return {
    providers,
    ratings,
    benchmarks,
    criteriaWeights,
    loading,
    error,
    refetch: loadData,
    getProviderScore,
    getProviderRank,
    filteredProviders,
    setFilters,
    setSortBy
  };
}