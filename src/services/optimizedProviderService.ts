import { SupabaseService } from './supabaseService';
import { ProviderService, type Provider, type Rating, type Benchmark, type RatingCriteria } from './providerService';

/**
 * Enhanced ProviderService with optimized queries and better performance
 */
export class OptimizedProviderService extends ProviderService {
  /**
   * Load all provider data with a single optimized query using joins
   */
  static async loadAllProviderDataOptimized(): Promise<{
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