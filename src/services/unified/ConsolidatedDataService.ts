/**
 * Consolidated Data Service - Phase 1: Service Layer Consolidation
 * 
 * Provides generic CRUD operations for all Supabase tables
 * with unified error handling and response format
 */

import { supabase } from '@/integrations/supabase/client';
import { SafeDatabaseOperations } from './SafeDatabaseOperations';

export interface QueryOptions {
  select?: string;
  filters?: Record<string, any>;
  limit?: number;
  orderBy?: { column: string; ascending?: boolean };
}

export interface ConsolidatedResponse<T = any> {
  data?: T;
  error?: string;
  success: boolean;
}

export class ConsolidatedDataService {
  
  /**
   * Get a single record by ID
   */
  static async getSingle<T = any>(
    table: string, 
    id: string, 
    select: string = '*'
  ): Promise<ConsolidatedResponse<T>> {
    console.log('🔗 [CONSOLIDATED_DATA] Getting single record:', { table, id, select });
    
    try {
      const { data, error } = await supabase
        .from(table as any)
        .select(select)
        .eq('id', id)
        .maybeSingle();

      if (error) {
        return {
          success: false,
          error: error.message
        };
      }

      return {
        success: true,
        data: data as T
      };
    } catch (error) {
      console.error('🔗 [CONSOLIDATED_DATA] Error in getSingle:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Query records with filters and options
   */
  static async query<T = any>(
    table: string,
    options: QueryOptions = {}
  ): Promise<ConsolidatedResponse<T[]>> {
    console.log('🔗 [CONSOLIDATED_DATA] Querying records:', { table, options });
    
    try {
      let query = supabase
        .from(table as any)
        .select(options.select || '*');

      // Apply filters
      if (options.filters) {
        Object.entries(options.filters).forEach(([key, value]) => {
          query = query.eq(key, value);
        });
      }

      // Apply ordering
      if (options.orderBy) {
        query = query.order(options.orderBy.column, { 
          ascending: options.orderBy.ascending ?? true 
        });
      }

      // Apply limit
      if (options.limit) {
        query = query.limit(options.limit);
      }

      const { data, error } = await query;

      if (error) {
        return {
          success: false,
          error: error.message
        };
      }

      return {
        success: true,
        data: data as T[]
      };
    } catch (error) {
      console.error('🔗 [CONSOLIDATED_DATA] Error in query:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Insert a new record
   */
  static async insert<T = any>(
    table: string,
    data: any
  ): Promise<ConsolidatedResponse<T>> {
    console.log('🔗 [CONSOLIDATED_DATA] Inserting record:', { table });
    
    try {
      const { data: insertedData, error } = await supabase
        .from(table as any)
        .insert(data)
        .select()
        .single();

      if (error) {
        return {
          success: false,
          error: error.message
        };
      }

      return {
        success: true,
        data: insertedData as T
      };
    } catch (error) {
      console.error('🔗 [CONSOLIDATED_DATA] Error in insert:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Update a record by ID
   */
  static async update<T = any>(
    table: string,
    id: string,
    updates: any
  ): Promise<ConsolidatedResponse<T>> {
    console.log('🔗 [CONSOLIDATED_DATA] Updating record:', { table, id });
    
    try {
      const { data, error } = await supabase
        .from(table as any)
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        return {
          success: false,
          error: error.message
        };
      }

      return {
        success: true,
        data: data as T
      };
    } catch (error) {
      console.error('🔗 [CONSOLIDATED_DATA] Error in update:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Delete a record by ID
   */
  static async delete(
    table: string,
    id: string
  ): Promise<ConsolidatedResponse<void>> {
    console.log('🔗 [CONSOLIDATED_DATA] Deleting record:', { table, id });
    
    try {
      const { error } = await supabase
        .from(table as any)
        .delete()
        .eq('id', id);

      if (error) {
        return {
          success: false,
          error: error.message
        };
      }

      return { success: true };
    } catch (error) {
      console.error('🔗 [CONSOLIDATED_DATA] Error in delete:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Upsert (insert or update) a record
   */
  static async upsert<T = any>(
    table: string,
    data: any,
    options: { onConflict?: string } = {}
  ): Promise<ConsolidatedResponse<T>> {
    console.log('🔗 [CONSOLIDATED_DATA] Upserting record:', { table });
    
    try {
      const { data: upsertedData, error } = await supabase
        .from(table as any)
        .upsert(data, { onConflict: options.onConflict })
        .select()
        .single();

      if (error) {
        return {
          success: false,
          error: error.message
        };
      }

      return {
        success: true,
        data: upsertedData as T
      };
    } catch (error) {
      console.error('🔗 [CONSOLIDATED_DATA] Error in upsert:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }
}