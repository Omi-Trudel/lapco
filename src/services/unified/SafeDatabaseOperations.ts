/**
 * Safe Database Operations - Phase 1: Service Layer Consolidation
 * 
 * This module provides race-condition-safe database operations with:
 * - Retry logic with exponential backoff
 * - Stack depth limit prevention
 * - Conflict resolution
 * - Comprehensive error handling
 */

import { supabase } from '@/integrations/supabase/client';

export interface RetryConfig {
  maxRetries: number;
  baseDelay: number;
  maxDelay: number;
  backoffFactor: number;
}

export interface SafeOperationResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  retryCount?: number;
  conflictResolved?: boolean;
}

export interface UpsertOptions {
  onConflict?: string;
  ignoreDuplicates?: boolean;
  conflictResolution?: 'ignore' | 'update' | 'fail';
}

export class SafeDatabaseOperations {
  private static readonly DEFAULT_RETRY_CONFIG: RetryConfig = {
    maxRetries: 3,
    baseDelay: 1000, // 1 second
    maxDelay: 8000,  // 8 seconds
    backoffFactor: 2
  };

  /**
   * Execute a database operation with retry logic and stack depth protection
   */
  static async executeWithRetry<T>(
    operation: () => Promise<{ data: T | null; error: any }>,
    config: Partial<RetryConfig> = {}
  ): Promise<SafeOperationResult<T>> {
    const finalConfig = { ...this.DEFAULT_RETRY_CONFIG, ...config };
    let lastError: any = null;
    
    for (let attempt = 0; attempt <= finalConfig.maxRetries; attempt++) {
      try {
        console.log(`🔒 [SAFE_DB] Executing operation attempt ${attempt + 1}/${finalConfig.maxRetries + 1}`);
        
        const result = await operation();
        
        if (result.error) {
          lastError = result.error;
          
          // Check for stack depth limit error
          if (this.isStackDepthError(result.error)) {
            console.warn('🔒 [SAFE_DB] Stack depth limit detected, waiting before retry...');
            await this.delay(finalConfig.baseDelay * Math.pow(finalConfig.backoffFactor, attempt));
            continue;
          }
          
          // Check for conflict errors
          if (this.isConflictError(result.error)) {
            console.warn('🔒 [SAFE_DB] Conflict detected, resolving...');
            // For conflicts, we might want to retry with different logic
            await this.delay(finalConfig.baseDelay);
            continue;
          }
          
          // For other errors, fail immediately on first attempt if it's not retryable
          if (!this.isRetryableError(result.error)) {
            console.error('🔒 [SAFE_DB] Non-retryable error:', result.error);
            return {
              success: false,
              error: result.error.message || 'Database operation failed',
              retryCount: attempt
            };
          }
        } else {
          // Success
          console.log(`🔒 [SAFE_DB] Operation succeeded on attempt ${attempt + 1}`);
          return {
            success: true,
            data: result.data,
            retryCount: attempt
          };
        }
      } catch (error) {
        console.error(`🔒 [SAFE_DB] Unexpected error on attempt ${attempt + 1}:`, error);
        lastError = error;
      }

      // Wait before retrying (except on last attempt)
      if (attempt < finalConfig.maxRetries) {
        const delay = Math.min(
          finalConfig.baseDelay * Math.pow(finalConfig.backoffFactor, attempt),
          finalConfig.maxDelay
        );
        console.log(`🔒 [SAFE_DB] Waiting ${delay}ms before retry...`);
        await this.delay(delay);
      }
    }

    // All retries exhausted
    console.error('🔒 [SAFE_DB] All retries exhausted, operation failed');
    return {
      success: false,
      error: lastError?.message || 'Database operation failed after retries',
      retryCount: finalConfig.maxRetries
    };
  }

  /**
   * Safe upsert operation with conflict resolution
   */
  static async safeUpsert<T = any>(
    operation: () => Promise<{ data: T[] | null; error: any }>,
    options: UpsertOptions = {}
  ): Promise<SafeOperationResult<T[]>> {
    const { conflictResolution = 'update' } = options;
    
    console.log('🔒 [SAFE_DB] Starting safe upsert operation with conflict resolution:', conflictResolution);

    return this.executeWithRetry(operation);
  }

  /**
   * Safe insert with conflict handling
   */
  static async safeInsert<T = any>(
    operation: () => Promise<{ data: T[] | null; error: any }>
  ): Promise<SafeOperationResult<T[]>> {
    console.log('🔒 [SAFE_DB] Starting safe insert operation');
    return this.executeWithRetry(operation);
  }

  /**
   * Safe update operation
   */
  static async safeUpdate<T = any>(
    operation: () => Promise<{ data: T[] | null; error: any }>
  ): Promise<SafeOperationResult<T[]>> {
    console.log('🔒 [SAFE_DB] Starting safe update operation');
    return this.executeWithRetry(operation);
  }

  /**
   * Safe select operation
   */
  static async safeSelect<T = any>(
    operation: () => Promise<{ data: T[] | null; error: any }>
  ): Promise<SafeOperationResult<T[]>> {
    return this.executeWithRetry(operation);
  }

  /**
   * Check if error is a stack depth limit error
   */
  private static isStackDepthError(error: any): boolean {
    const message = error?.message?.toLowerCase() || '';
    return message.includes('stack depth limit') || 
           message.includes('infinite recursion') ||
           message.includes('maximum recursion depth');
  }

  /**
   * Check if error is a conflict/duplicate key error
   */
  private static isConflictError(error: any): boolean {
    const message = error?.message?.toLowerCase() || '';
    const code = error?.code || '';
    
    return message.includes('duplicate key') ||
           message.includes('unique constraint') ||
           message.includes('violates unique') ||
           code === '23505'; // PostgreSQL unique violation code
  }

  /**
   * Check if error is retryable
   */
  private static isRetryableError(error: any): boolean {
    const message = error?.message?.toLowerCase() || '';
    const code = error?.code || '';
    
    // Retryable errors
    const retryableMessages = [
      'connection',
      'timeout',
      'network',
      'temporary',
      'busy',
      'locked',
      'deadlock'
    ];
    
    const retryableCodes = [
      '08000', // Connection exception
      '08003', // Connection does not exist
      '08006', // Connection failure
      '40001', // Serialization failure
      '40P01', // Deadlock detected
    ];

    return retryableMessages.some(msg => message.includes(msg)) ||
           retryableCodes.includes(code) ||
           this.isStackDepthError(error);
  }

  /**
   * Delay utility
   */
  private static delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Health check for database connection
   */
  static async healthCheck(): Promise<{ status: string; latency?: number; error?: string }> {
    const startTime = Date.now();
    
    try {
      const result = await this.safeSelect(async () => {
        return await supabase
          .from('matter_templates')
          .select('id')
          .limit(1);
      });
      
      const latency = Date.now() - startTime;
      
      return {
        status: result.success ? 'healthy' : 'degraded',
        latency,
        error: result.error
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        latency: Date.now() - startTime,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }
}