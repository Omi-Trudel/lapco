import { supabase } from "@/integrations/supabase/client";
import { ErrorHandler } from '@/utils/errorHandler';
import type { User } from "@supabase/supabase-js";

/**
 * Centralized service for Supabase operations
 * Provides consistent error handling and data access patterns
 */

export interface QueryOptions {
  select?: string;
  filters?: Record<string, any>;
  orderBy?: { column: string; ascending?: boolean };
  limit?: number;
}

export class SupabaseService {
  /**
   * Generic query method for any table with consistent error handling
   */
  static async query<T>(
    table: string, 
    options: QueryOptions = {}
  ): Promise<{ data: T[] | null; error: any | null }> {
    try {
      let queryBuilder = supabase.from(table as any).select(options.select || '*');
      
      if (options.filters) {
        Object.entries(options.filters).forEach(([key, value]) => {
          queryBuilder = queryBuilder.eq(key, value);
        });
      }
      
      if (options.orderBy) {
        queryBuilder = queryBuilder.order(options.orderBy.column, { 
          ascending: options.orderBy.ascending ?? true 
        });
      }
      
      if (options.limit) {
        queryBuilder = queryBuilder.limit(options.limit);
      }
      
      const { data, error } = await queryBuilder;
      if (error) {
        return { data: null, error: ErrorHandler.handleSupabaseError(error) };
      }
      return { data: data as T[] | null, error: null };
    } catch (error) {
      const formattedError = ErrorHandler.handle(error, {
        logError: true,
        showToast: false
      });
      return { data: null, error: formattedError };
    }
  }

  /**
   * Generic single record fetch
   */
  static async getSingle<T>(
    table: string,
    id: string,
    select: string = '*'
  ): Promise<{ data: T | null; error: any | null }> {
    try {
      const { data, error } = await supabase
        .from(table as any)
        .select(select)
        .eq('id', id)
        .single();
      if (error) {
        return { data: null, error: ErrorHandler.handleSupabaseError(error) };
      }
      return { data: data as T | null, error: null };
    } catch (error) {
      const formattedError = ErrorHandler.handle(error, {
        logError: true,
        showToast: false
      });
      return { data: null, error: formattedError };
    }
  }

  /**
   * Generic insert operation
   */
  static async insert<T>(
    table: string,
    data: any
  ): Promise<{ data: T[] | null; error: any | null }> {
    try {
      const { data: result, error } = await supabase
        .from(table as any)
        .insert(data)
        .select();
      if (error) {
        return { data: null, error: ErrorHandler.handleSupabaseError(error) };
      }
      return { data: result as T[] | null, error: null };
    } catch (error) {
      const formattedError = ErrorHandler.handle(error, {
        logError: true,
        showToast: false
      });
      return { data: null, error: formattedError };
    }
  }

  /**
   * Generic update operation
   */
  static async update<T>(
    table: string,
    id: string,
    data: any
  ): Promise<{ data: T[] | null; error: any | null }> {
    try {
      const { data: result, error } = await supabase
        .from(table as any)
        .update(data)
        .eq('id', id)
        .select();
      if (error) {
        return { data: null, error: ErrorHandler.handleSupabaseError(error) };
      }
      return { data: result as T[] | null, error: null };
    } catch (error) {
      const formattedError = ErrorHandler.handle(error, {
        logError: true,
        showToast: false
      });
      return { data: null, error: formattedError };
    }
  }

  /**
   * Generic upsert operation
   */
  static async upsert<T>(
    table: string,
    data: any,
    onConflict?: string
  ): Promise<{ data: T[] | null; error: any | null }> {
    try {
      const { data: result, error } = await supabase
        .from(table as any)
        .upsert(data, onConflict ? { onConflict } : undefined)
        .select();
      if (error) {
        return { data: null, error: ErrorHandler.handleSupabaseError(error) };
      }
      return { data: result as T[] | null, error: null };
    } catch (error) {
      const formattedError = ErrorHandler.handle(error, {
        logError: true,
        showToast: false
      });
      return { data: null, error: formattedError };
    }
  }

  /**
   * Generic delete operation
   */
  static async delete(
    table: string,
    id: string
  ): Promise<{ error: any | null }> {
    try {
      const { error } = await supabase
        .from(table as any)
        .delete()
        .eq('id', id);
      if (error) {
        return { error: ErrorHandler.handleSupabaseError(error) };
      }
      return { error: null };
    } catch (error) {
      const formattedError = ErrorHandler.handle(error, {
        logError: true,
        showToast: false
      });
      return { error: formattedError };
    }
  }

  /**
   * Get current authenticated user
   */
  static async getCurrentUser(): Promise<{ user: User | null; error: any | null }> {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error) {
        return { user: null, error: ErrorHandler.handleSupabaseError(error) };
      }
      return { user, error: null };
    } catch (error) {
      const formattedError = ErrorHandler.handle(error, {
        logError: true,
        showToast: false
      });
      return { user: null, error: formattedError };
    }
  }
}