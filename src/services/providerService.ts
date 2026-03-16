import { SupabaseService } from './supabaseService';
import { ErrorHandler } from '@/utils/errorHandler';
import { supabase } from '@/integrations/supabase/client';
import type { Provider, Rating, Benchmark, RatingCriteria } from '@/types/provider';

export class ProviderService {
  /**
   * Load all providers with transformed data and RFP statistics
   */
  static async getProviders(): Promise<Provider[]> {
    try {
      const { data, error } = await SupabaseService.query<Provider>(
        'anbieter',
        {
          select: 'id, name, logo_url, description, size_desc, category, specialties, afa_rate, mandate_count, ansprechpartner'
        }
      );

      if (error) {
        throw ErrorHandler.handleSupabaseError(error);
      }

      // Transform provider data and add RFP statistics
      const providers = (data || []).map(provider => ({
        ...provider,
        specialties: Array.isArray(provider.specialties) ? provider.specialties : []
      }));

      // Get RFP statistics for all providers
      console.log('🔄 DEBUG: Getting RFP stats for', providers.length, 'providers');
      const providersWithStats = await Promise.all(
        providers.map(async (provider) => {
          const stats = await this.getProviderRFPStats(provider.id);
          const providerWithStats = {
            ...provider,
            ...stats
          };
          console.log('✅ DEBUG: Provider with stats:', provider.name, providerWithStats);
          return providerWithStats;
        })
      );

      return providersWithStats;
    } catch (error) {
      throw ErrorHandler.handle(error, ErrorHandler.getOperationErrorMessage('load', 'Anbieter'));
    }
  }

  /**
   * Get RFP statistics for a specific provider
   */
  static async getProviderRFPStats(providerId: string): Promise<{
    invited_count: number;
    participated_count: number;
    won_count: number;
  }> {
    try {
      console.log('🔍 DEBUG: Getting RFP stats for provider:', providerId);
      
      // Get invited count - all invitations for this anbieter
      const { count: invitedCount, error: invitedError } = await supabase
        .from('rfp_invitations')
        .select('*', { count: 'exact', head: true })
        .eq('anbieter_id', providerId);

      console.log('📊 DEBUG: Invited query result:', { invitedCount, invitedError });

      // Get participated count - invitations with status 'submitted'
      const { count: participatedCount, error: participatedError } = await supabase
        .from('rfp_invitations')
        .select('*', { count: 'exact', head: true })
        .eq('anbieter_id', providerId)
        .eq('status', 'submitted');

      console.log('📊 DEBUG: Participated query result:', { participatedCount, participatedError });

      // Count accepted (won) RFP invitations for this provider
      const { count: wonCount, error: wonError } = await supabase
        .from('rfp_invitations')
        .select('*', { count: 'exact', head: true })
        .eq('anbieter_id', providerId)
        .eq('status', 'accepted');

      console.log('📊 DEBUG: Won query result:', { wonCount, wonError });

      const stats = {
        invited_count: invitedCount || 0,
        participated_count: participatedCount || 0,
        won_count: wonCount
      };

      console.log('📊 DEBUG: Final stats for provider', providerId, ':', stats);

      return stats;
    } catch (error) {
      console.error('❌ ERROR getting provider RFP stats:', error);
      return {
        invited_count: 0,
        participated_count: 0,
        won_count: 0
      };
    }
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
   * Load all provider data with optimized queries for better performance
   */
  static async loadAllProviderData(): Promise<{
    providers: Provider[];
    ratings: Rating[];
    benchmarks: Benchmark[];
    criteriaWeights: Record<string, number>;
  }> {
    try {
      // Load all data in parallel with optimized queries
      const [
        providersResult,
        ratingsResult,
        benchmarksResult,
        criteriaResult
      ] = await Promise.all([
        // Optimized provider query with better selection
        SupabaseService.query<Provider>('anbieter', {
          select: `
            id, name, logo_url, description, size_desc, category, 
            specialties, afa_rate, mandate_count, ansprechpartner
          `,
          orderBy: { column: 'name', ascending: true }
        }),
        
        // Load ratings with provider names for better caching
        SupabaseService.query<Rating>('bewertungen', {
          select: 'id, anbieter_id, category, stars, comment',
          orderBy: { column: 'created_at', ascending: false }
        }),
        
        // Load benchmarks
        SupabaseService.query<Benchmark>('benchmark', {
          select: 'category, average_stars, peer_group_avg'
        }),
        
        // Load active criteria only
        SupabaseService.query<RatingCriteria>('rating_criteria', {
          select: 'name, weight',
          filters: { is_active: true },
          orderBy: { column: 'display_order', ascending: true }
        })
      ]);

      // Handle errors
      if (providersResult.error) throw providersResult.error;
      if (ratingsResult.error) throw ratingsResult.error;
      if (benchmarksResult.error) throw benchmarksResult.error;
      if (criteriaResult.error) throw criteriaResult.error;

      // Transform and optimize data
      const providers = (providersResult.data || []).map(provider => ({
        ...provider,
        specialties: Array.isArray(provider.specialties) ? provider.specialties : []
      }));

      const ratings = ratingsResult.data || [];
      const benchmarks = benchmarksResult.data || [];

      // Create optimized criteria weights map
      const criteriaWeights: Record<string, number> = {};
      (criteriaResult.data || []).forEach(criteria => {
        criteriaWeights[criteria.name] = criteria.weight;
      });

      console.log('🚀 DEBUG: loadAllProviderData - NOT getting RFP stats here!');
      console.log('ℹ️ DEBUG: Note - RFP stats are loaded separately in getProviders()');

      return {
        providers,
        ratings,
        benchmarks,
        criteriaWeights
      };
    } catch (error) {
      throw new Error(`Failed to load provider data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get provider statistics for dashboard
   */
  static async getProviderStatistics(): Promise<{
    totalProviders: number;
    averageRating: number;
    topCategories: Array<{ category: string; count: number }>;
    recentlyAdded: number;
  }> {
    try {
      const [providersResult, ratingsResult] = await Promise.all([
        SupabaseService.query<Provider>('anbieter', {
          select: 'id, category, created_at'
        }),
        SupabaseService.query<Rating>('bewertungen', {
          select: 'stars'
        })
      ]);

      if (providersResult.error) throw providersResult.error;
      if (ratingsResult.error) throw ratingsResult.error;

      const providers = providersResult.data || [];
      const ratings = ratingsResult.data || [];

      // Calculate statistics
      const totalProviders = providers.length;
      const averageRating = ratings.length > 0 
        ? ratings.reduce((sum, r) => sum + r.stars, 0) / ratings.length 
        : 0;

      // Count providers by category
      const categoryCount: Record<string, number> = {};
      providers.forEach(p => {
        const category = p.category || 'Unknown';
        categoryCount[category] = (categoryCount[category] || 0) + 1;
      });

      const topCategories = Object.entries(categoryCount)
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      // Count recently added (last 30 days) - simplified for now
      const recentlyAdded = 0; // Would need created_at field in Provider interface

      return {
        totalProviders,
        averageRating,
        topCategories,
        recentlyAdded
      };
    } catch (error) {
      throw new Error(`Failed to load provider statistics: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Search providers with fuzzy matching
   */
  static searchProviders(
    providers: Provider[],
    searchTerm: string
  ): Provider[] {
    if (!searchTerm.trim()) return providers;

    const term = searchTerm.toLowerCase().trim();
    
    return providers.filter(provider => {
      // Search in multiple fields
      const searchableText = [
        provider.name,
        provider.description,
        provider.ansprechpartner,
        ...(provider.specialties || [])
      ].join(' ').toLowerCase();

      // Simple fuzzy matching - could be enhanced with a library like fuse.js
      return searchableText.includes(term) ||
             term.split(' ').some(word => searchableText.includes(word));
    });
  }

  /**
   * Get provider recommendations based on user preferences
   */
  static getProviderRecommendations(
    providers: Provider[],
    ratings: Rating[],
    criteriaWeights: Record<string, number>,
    userPreferences?: {
      preferredCategories?: string[];
      maxAfaRate?: number;
      minRating?: number;
    }
  ): Provider[] {
    let filteredProviders = [...providers];

    if (userPreferences) {
      // Filter by preferences
      if (userPreferences.preferredCategories?.length) {
        filteredProviders = filteredProviders.filter(p =>
          userPreferences.preferredCategories!.includes(p.category)
        );
      }

      if (userPreferences.maxAfaRate) {
        filteredProviders = filteredProviders.filter(p =>
          p.afa_rate <= userPreferences.maxAfaRate!
        );
      }

      if (userPreferences.minRating) {
        filteredProviders = filteredProviders.filter(p => {
          const score = this.calculateProviderScore(p.id, ratings, criteriaWeights);
          return score >= userPreferences.minRating!;
        });
      }
    }

    // Sort by score and return top recommendations
    return this.sortProviders(filteredProviders, 'score', ratings, criteriaWeights)
      .slice(0, 10);
  }
}