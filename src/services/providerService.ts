import { SupabaseService } from './supabaseService';

export interface Provider {
  id: string;
  name: string;
  logo_url?: string;
  description?: string;
  size_desc?: string;
  category?: any;
  specialties: any[];
  afa_rate: number;
  mandate_count: number;
  ansprechpartner?: string;
}

export interface Rating {
  id: string;
  anbieter_id: string;
  category: string;
  stars: number;
  comment?: string;
}

export interface Benchmark {
  category: string;
  average_stars: number;
  peer_group_avg?: number;
}

export interface RatingCriteria {
  name: string;
  weight: number;
  is_active: boolean;
}

export class ProviderService {
  /**
   * Load all providers with transformed data
   */
  static async getProviders(): Promise<Provider[]> {
    const { data, error } = await SupabaseService.query<Provider>(
      'anbieter',
      {
        select: 'id, name, logo_url, description, size_desc, category, specialties, afa_rate, mandate_count, ansprechpartner'
      }
    );

    if (error) {
      throw error;
    }

    // Transform provider data to handle JSON specialties
    return (data || []).map(provider => ({
      ...provider,
      specialties: Array.isArray(provider.specialties) ? provider.specialties : []
    }));
  }

  /**
   * Load all ratings
   */
  static async getRatings(): Promise<Rating[]> {
    const { data, error } = await SupabaseService.query<Rating>('bewertungen');
    
    if (error) {
      throw error;
    }

    return data || [];
  }

  /**
   * Load all benchmarks
   */
  static async getBenchmarks(): Promise<Benchmark[]> {
    const { data, error } = await SupabaseService.query<Benchmark>('benchmark');
    
    if (error) {
      throw error;
    }

    return data || [];
  }

  /**
   * Load active rating criteria with weights
   */
  static async getRatingCriteria(): Promise<Record<string, number>> {
    const { data, error } = await SupabaseService.query<RatingCriteria>(
      'rating_criteria',
      {
        select: 'name, weight',
        filters: { is_active: true }
      }
    );

    if (error) {
      throw error;
    }

    // Create weights map
    const weightsMap: Record<string, number> = {};
    (data || []).forEach(criteria => {
      weightsMap[criteria.name] = criteria.weight;
    });

    return weightsMap;
  }

  /**
   * Calculate provider score based on weighted ratings
   */
  static calculateProviderScore(
    providerId: string,
    ratings: Rating[],
    criteriaWeights: Record<string, number>
  ): number {
    const providerRatings = ratings.filter(r => r.anbieter_id === providerId);
    if (providerRatings.length === 0) return 0;

    let totalScore = 0;
    let totalWeight = 0;

    providerRatings.forEach(rating => {
      const weight = criteriaWeights[rating.category] || 0;
      totalScore += rating.stars * weight;
      totalWeight += weight;
    });

    return totalWeight > 0 ? totalScore / totalWeight : 0;
  }

  /**
   * Get provider rank based on scores
   */
  static getProviderRank(
    providerId: string,
    providers: Provider[],
    ratings: Rating[],
    criteriaWeights: Record<string, number>
  ): number {
    const sortedByScore = [...providers].sort((a, b) => 
      this.calculateProviderScore(b.id, ratings, criteriaWeights) - 
      this.calculateProviderScore(a.id, ratings, criteriaWeights)
    );
    
    return sortedByScore.findIndex(p => p.id === providerId) + 1;
  }

  /**
   * Filter providers based on criteria
   */
  static filterProviders(
    providers: Provider[],
    filters: {
      size?: string;
      category?: string;
      specialties?: string[];
      minAfa?: number;
    }
  ): Provider[] {
    return providers.filter(provider => {
      if (filters.size && filters.size !== "all" && 
          !provider.size_desc?.toLowerCase().includes(filters.size.toLowerCase())) {
        return false;
      }
      
      if (filters.category && filters.category !== "all" && 
          provider.category !== filters.category) {
        return false;
      }
      
      if (filters.specialties && filters.specialties.length > 0 && 
          !provider.specialties.some(s => 
            filters.specialties!.some(filter => 
              s.toLowerCase().includes(filter.toLowerCase())
            )
          )) {
        return false;
      }
      
      if (filters.minAfa && provider.afa_rate < filters.minAfa) {
        return false;
      }
      
      return true;
    });
  }

  /**
   * Sort providers by specified criteria
   */
  static sortProviders(
    providers: Provider[],
    sortBy: string,
    ratings: Rating[],
    criteriaWeights: Record<string, number>
  ): Provider[] {
    return [...providers].sort((a, b) => {
      if (sortBy === "score") {
        return this.calculateProviderScore(b.id, ratings, criteriaWeights) - 
               this.calculateProviderScore(a.id, ratings, criteriaWeights);
      }
      if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      }
      if (sortBy === "afa_rate") {
        return b.afa_rate - a.afa_rate;
      }
      return 0;
    });
  }

  /**
   * Load all provider data in one operation
   */
  static async loadAllProviderData(): Promise<{
    providers: Provider[];
    ratings: Rating[];
    benchmarks: Benchmark[];
    criteriaWeights: Record<string, number>;
  }> {
    const [providers, ratings, benchmarks, criteriaWeights] = await Promise.all([
      this.getProviders(),
      this.getRatings(),
      this.getBenchmarks(),
      this.getRatingCriteria()
    ]);

    return {
      providers,
      ratings,
      benchmarks,
      criteriaWeights
    };
  }
}