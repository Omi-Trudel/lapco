/**
 * Atomic Operation Service - Stack Depth Protection at Database Level
 * 
 * Provides atomic operations specifically designed to prevent stack depth issues
 * through intelligent UPSERT patterns and operation sequencing.
 */

import { supabase } from '@/integrations/supabase/client';
import { SafeDatabaseOperations, SafeOperationResult } from './SafeDatabaseOperations';

export interface AtomicUpsertConfig {
  conflictColumns?: string[];
  updateColumns?: string[];
  batchSize?: number;
  sequentialMode?: boolean;
}

export class AtomicOperationService {
  private static readonly DEFAULT_BATCH_SIZE = 50;
  private static operationMutex = new Map<string, Promise<any>>();

  /**
   * Atomic UPSERT with stack depth protection
   */
  static async atomicUpsert<T = any>(
    table: string,
    data: any | any[],
    config: AtomicUpsertConfig = {}
  ): Promise<SafeOperationResult<T[]>> {
    const {
      conflictColumns = ['id'],
      updateColumns,
      batchSize = this.DEFAULT_BATCH_SIZE,
      sequentialMode = true
    } = config;

    // Ensure sequential execution for the same table to prevent conflicts
    const mutexKey = `upsert_${table}`;
    
    if (this.operationMutex.has(mutexKey)) {
      console.log(`🔒 [ATOMIC] Waiting for existing ${table} operation to complete...`);
      await this.operationMutex.get(mutexKey);
    }

    const operation = this.executeAtomicUpsert<T>(table, data, {
      conflictColumns,
      updateColumns,
      batchSize,
      sequentialMode
    });

    this.operationMutex.set(mutexKey, operation);
    
    try {
      const result = await operation;
      return result as SafeOperationResult<T[]>;
    } finally {
      this.operationMutex.delete(mutexKey);
    }
  }

  /**
   * Execute atomic UPSERT with direct stack-safe implementation
   */
  private static async executeAtomicUpsert<T>(
    table: string,
    data: any | any[],
    config: AtomicUpsertConfig
  ): Promise<SafeOperationResult<T[]>> {
    const dataArray = Array.isArray(data) ? data : [data];
    
    if (dataArray.length === 0) {
      return { success: true, data: [] as T[] };
    }

    // Split into batches to prevent overwhelming the database
    const batches = this.createBatches(dataArray, config.batchSize!);
    const results: T[] = [];

    for (let i = 0; i < batches.length; i++) {
      const batch = batches[i];
      console.log(`🔒 [ATOMIC] Processing batch ${i + 1}/${batches.length} (${batch.length} items) for table ${table}`);

      // Try direct UPSERT first (bypasses complex retry logic)
      try {
        const batchResult = await this.executeDirectUpsert<T>(table, batch, config);
        
        if (batchResult.success && batchResult.data) {
          results.push(...batchResult.data);
        } else if (!batchResult.success) {
          // If direct upsert fails, try with SafeDatabaseOperations as fallback
          console.warn(`🔒 [ATOMIC] Direct upsert failed for batch ${i + 1}, trying safe operation...`);
          
          const fallbackResult = await SafeDatabaseOperations.safeUpsert(
            async () => {
              const { data, error } = await supabase
                .from(table as any)
                .upsert(batch, { 
                  onConflict: config.conflictColumns?.join(','),
                  ignoreDuplicates: false
                })
                .select();
              return { data, error };
            },
            {
              conflictResolution: 'update'
            }
          );
          
          if (!fallbackResult.success) {
            console.error(`🔒 [ATOMIC] Batch ${i + 1} failed completely:`, fallbackResult.error);
            return {
              success: false,
              error: fallbackResult.error,
              retryCount: fallbackResult.retryCount || 0
            };
          }
          
          if (fallbackResult.data) {
            results.push(...(fallbackResult.data as T[]));
          }
        }
      } catch (error) {
        console.error(`🔒 [ATOMIC] Critical error in batch ${i + 1}:`, error);
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Critical batch operation error',
          retryCount: 0
        };
      }

      // Small delay between batches to prevent overwhelming the system
      if (i < batches.length - 1) {
        await this.delay(50);
      }
    }

    console.log(`🔒 [ATOMIC] Successfully processed ${results.length} items for table ${table}`);
    return {
      success: true,
      data: results,
      retryCount: 0
    };
  }

  /**
   * Direct UPSERT without retry logic - stack-safe implementation
   */
  private static async executeDirectUpsert<T>(
    table: string,
    batch: any[],
    config: AtomicUpsertConfig
  ): Promise<SafeOperationResult<T[]>> {
    try {
      // Use proper upsert configuration to handle conflicts
      const upsertConfig: any = {
        onConflict: config.conflictColumns?.join(',') || 'id',
        ignoreDuplicates: false
      };

      console.log('🔒 [DIRECT_UPSERT] Executing with config:', {
        table,
        batchSize: batch.length,
        conflictColumns: config.conflictColumns,
        upsertConfig
      });

      const { data, error } = await supabase
        .from(table as any)
        .upsert(batch, upsertConfig)
        .select();

      if (error) {
        console.warn('🔒 [DIRECT_UPSERT] Supabase error:', error);
        return {
          success: false,
          error: error.message || 'Direct upsert failed',
          retryCount: 0
        };
      }

      console.log('🔒 [DIRECT_UPSERT] Success:', { dataCount: data?.length });
      return {
        success: true,
        data: (data as T[]) || [],
        retryCount: 0
      };
    } catch (operationError) {
      console.error('🔒 [DIRECT_UPSERT] Exception:', operationError);
      return {
        success: false,
        error: operationError instanceof Error ? operationError.message : 'Direct upsert exception',
        retryCount: 0
      };
    }
  }

  /**
   * Atomic batch operations with transaction-like behavior
   */
  static async atomicBatch<T = any>(
    operations: Array<() => Promise<SafeOperationResult<T>>>
  ): Promise<SafeOperationResult<T[]>> {
    console.log(`🔒 [ATOMIC] Executing batch of ${operations.length} operations`);

    const results: T[] = [];
    
    for (let i = 0; i < operations.length; i++) {
      const operation = operations[i];
      
      try {
        const result = await operation();
        
        if (!result.success) {
          console.error(`🔒 [ATOMIC] Batch operation ${i + 1} failed:`, result.error);
          return {
            success: false,
            error: `Batch failed at operation ${i + 1}: ${result.error}`,
            retryCount: result.retryCount
          };
        }

        if (result.data) {
          if (Array.isArray(result.data)) {
            results.push(...result.data);
          } else {
            results.push(result.data);
          }
        }
      } catch (error) {
        console.error(`🔒 [ATOMIC] Batch operation ${i + 1} threw error:`, error);
        return {
          success: false,
          error: `Batch operation ${i + 1} threw error: ${error instanceof Error ? error.message : 'Unknown error'}`,
          retryCount: 0
        };
      }

      // Micro-delay between operations to prevent stack buildup
      if (i < operations.length - 1) {
        await this.delay(10);
      }
    }

    console.log(`🔒 [ATOMIC] Batch completed successfully with ${results.length} results`);
    return {
      success: true,
      data: results,
      retryCount: 0
    };
  }

  /**
   * Stack-safe recursive operation handler
   */
  static async stackSafeRecursive<T>(
    operation: (depth: number) => Promise<SafeOperationResult<T>>,
    maxDepth: number = 10
  ): Promise<SafeOperationResult<T>> {
    for (let depth = 0; depth < maxDepth; depth++) {
      try {
        const result = await operation(depth);
        
        if (result.success || !this.isRecursionError(result.error)) {
          return result;
        }

        console.warn(`🔒 [ATOMIC] Recursion detected at depth ${depth}, retrying with stack reset...`);
        
        // Force async break to reset call stack
        await this.delay(100 * (depth + 1));
      } catch (error) {
        if (this.isStackError(error)) {
          console.warn(`🔒 [ATOMIC] Stack error at depth ${depth}, forcing stack reset...`);
          await this.delay(200 * (depth + 1));
          continue;
        }
        
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error in recursive operation',
          retryCount: depth
        };
      }
    }

    return {
      success: false,
      error: `Maximum recursion depth (${maxDepth}) exceeded`,
      retryCount: maxDepth
    };
  }

  /**
   * Utility methods
   */
  private static createBatches<T>(items: T[], batchSize: number): T[][] {
    const batches: T[][] = [];
    for (let i = 0; i < items.length; i += batchSize) {
      batches.push(items.slice(i, i + batchSize));
    }
    return batches;
  }

  private static delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private static isRecursionError(error: any): boolean {
    const errorMessage = error?.message?.toLowerCase() || '';
    return errorMessage.includes('recursion') || 
           errorMessage.includes('stack depth') ||
           errorMessage.includes('maximum call stack');
  }

  private static isStackError(error: any): boolean {
    return error instanceof RangeError || 
           (error?.message && error.message.includes('stack'));
  }
}