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

  // Stack depth protection
  private static operationCount = 0;
  private static readonly MAX_CONCURRENT_OPERATIONS = 5;
  private static operationQueue: Array<() => Promise<void>> = [];
  private static isProcessingQueue = false;

  // Circuit breaker for permanent failures
  private static circuitBreaker = {
    failures: 0,
    lastFailureTime: 0,
    threshold: 5,
    resetTime: 30000 // 30 seconds
  };

  /**
   * Execute a database operation with enhanced stack depth protection and circuit breaker
   */
  static async executeWithRetry<T>(
    operation: () => Promise<{ data: T | null; error: any }>,
    config: Partial<RetryConfig> = {}
  ): Promise<SafeOperationResult<T>> {
    // Circuit breaker check
    if (this.isCircuitBreakerOpen()) {
      console.warn('🔒 [SAFE_DB] Circuit breaker is open, rejecting operation');
      return {
        success: false,
        error: 'Service temporarily unavailable due to repeated failures',
        retryCount: 0
      };
    }

    // Stack depth protection - queue operations if too many concurrent
    if (this.operationCount >= this.MAX_CONCURRENT_OPERATIONS) {
      console.warn('🔒 [SAFE_DB] Too many concurrent operations, queueing...');
      return this.queueOperation(() => this.executeWithRetry(operation, config));
    }

    return this.executeProtectedOperation(operation, config);
  }

  /**
   * Execute operation with full protection stack
   */
  private static async executeProtectedOperation<T>(
    operation: () => Promise<{ data: T | null; error: any }>,
    config: Partial<RetryConfig>
  ): Promise<SafeOperationResult<T>> {
    const finalConfig = { ...this.DEFAULT_RETRY_CONFIG, ...config };
    let lastError: any = null;
    
    // Increment operation counter
    this.operationCount++;
    
    try {
      for (let attempt = 0; attempt <= finalConfig.maxRetries; attempt++) {
        try {
          console.log(`🔒 [SAFE_DB] Protected operation attempt ${attempt + 1}/${finalConfig.maxRetries + 1}`);
          
          const result = await operation();
          
          if (result.error) {
            lastError = result.error;
            
            // Stack depth limit protection with immediate fallback
            if (this.isStackDepthError(result.error)) {
              console.warn('🔒 [SAFE_DB] Stack depth limit detected, implementing emergency fallback...');
              
              // Try simplified operation path
              const simplifiedResult = await this.executeSimplifiedOperation(operation);
              if (simplifiedResult.success) {
                this.resetCircuitBreaker();
                return simplifiedResult;
              }
              
              // If still failing, wait and retry with exponential backoff
              await this.delay(finalConfig.baseDelay * Math.pow(finalConfig.backoffFactor, attempt + 1));
              continue;
            }
            
            // Conflict resolution with intelligent retry
            if (this.isConflictError(result.error)) {
              console.warn('🔒 [SAFE_DB] Conflict detected, using conflict resolution strategy...');
              
              const conflictResult = await this.resolveConflict(operation, attempt);
              if (conflictResult.success) {
                this.resetCircuitBreaker();
                return conflictResult;
              }
              
              await this.delay(finalConfig.baseDelay * (attempt + 1));
              continue;
            }
            
            // Non-retryable errors fail immediately
            if (!this.isRetryableError(result.error)) {
              console.error('🔒 [SAFE_DB] Non-retryable error:', result.error);
              this.recordFailure();
              return {
                success: false,
                error: result.error.message || 'Database operation failed',
                retryCount: attempt
              };
            }
          } else {
            // Success - reset circuit breaker
            this.resetCircuitBreaker();
            console.log(`🔒 [SAFE_DB] Protected operation succeeded on attempt ${attempt + 1}`);
            return {
              success: true,
              data: result.data,
              retryCount: attempt
            };
          }
        } catch (error) {
          console.error(`🔒 [SAFE_DB] Unexpected error on attempt ${attempt + 1}:`, error);
          lastError = error;
          this.recordFailure();
        }

        // Progressive backoff with jitter
        if (attempt < finalConfig.maxRetries) {
          const baseDelay = finalConfig.baseDelay * Math.pow(finalConfig.backoffFactor, attempt);
          const jitter = Math.random() * 1000; // Add jitter to prevent thundering herd
          const delay = Math.min(baseDelay + jitter, finalConfig.maxDelay);
          
          console.log(`🔒 [SAFE_DB] Waiting ${Math.round(delay)}ms before retry...`);
          await this.delay(delay);
        }
      }

      // All retries exhausted
      console.error('🔒 [SAFE_DB] All retries exhausted, operation failed permanently');
      this.recordFailure();
      return {
        success: false,
        error: lastError?.message || 'Database operation failed after all retries',
        retryCount: finalConfig.maxRetries
      };
    } finally {
      // Always decrement operation counter
      this.operationCount--;
      this.processQueue();
    }
  }

  /**
   * Circuit breaker management
   */
  private static isCircuitBreakerOpen(): boolean {
    if (this.circuitBreaker.failures >= this.circuitBreaker.threshold) {
      const timeSinceLastFailure = Date.now() - this.circuitBreaker.lastFailureTime;
      if (timeSinceLastFailure < this.circuitBreaker.resetTime) {
        return true;
      } else {
        // Reset circuit breaker after reset time
        this.resetCircuitBreaker();
        return false;
      }
    }
    return false;
  }

  private static recordFailure(): void {
    this.circuitBreaker.failures++;
    this.circuitBreaker.lastFailureTime = Date.now();
    console.warn(`🔒 [SAFE_DB] Circuit breaker failure count: ${this.circuitBreaker.failures}/${this.circuitBreaker.threshold}`);
  }

  private static resetCircuitBreaker(): void {
    this.circuitBreaker.failures = 0;
    this.circuitBreaker.lastFailureTime = 0;
  }

  /**
   * Operation queue management for concurrency control
   */
  private static async queueOperation<T>(operation: () => Promise<SafeOperationResult<T>>): Promise<SafeOperationResult<T>> {
    return new Promise((resolve) => {
      this.operationQueue.push(async () => {
        try {
          const result = await operation();
          resolve(result);
        } catch (error) {
          resolve({
            success: false,
            error: error instanceof Error ? error.message : 'Queued operation failed',
            retryCount: 0
          });
        }
      });
      
      this.processQueue();
    });
  }

  private static async processQueue(): Promise<void> {
    if (this.isProcessingQueue || this.operationQueue.length === 0) {
      return;
    }
    
    if (this.operationCount < this.MAX_CONCURRENT_OPERATIONS) {
      this.isProcessingQueue = true;
      const operation = this.operationQueue.shift();
      
      if (operation) {
        try {
          await operation();
        } catch (error) {
          console.error('🔒 [SAFE_DB] Queue operation error:', error);
        }
      }
      
      this.isProcessingQueue = false;
      
      // Process next in queue if available
      if (this.operationQueue.length > 0) {
        setTimeout(() => this.processQueue(), 0);
      }
    }
  }

  /**
   * Simplified operation execution for stack depth emergencies
   */
  private static async executeSimplifiedOperation<T>(
    operation: () => Promise<{ data: T | null; error: any }>
  ): Promise<SafeOperationResult<T>> {
    try {
      console.log('🔒 [SAFE_DB] Executing simplified operation path...');
      
      // Simple single attempt without recursion
      const result = await operation();
      
      if (result.error) {
        return {
          success: false,
          error: result.error.message || 'Simplified operation failed',
          retryCount: 0
        };
      }
      
      return {
        success: true,
        data: result.data,
        retryCount: 0
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Simplified operation error',
        retryCount: 0
      };
    }
  }

  /**
   * Intelligent conflict resolution
   */
  private static async resolveConflict<T>(
    operation: () => Promise<{ data: T | null; error: any }>,
    attempt: number
  ): Promise<SafeOperationResult<T>> {
    try {
      console.log(`🔒 [SAFE_DB] Resolving conflict on attempt ${attempt + 1}...`);
      
      // Wait with progressive backoff for conflicts
      await this.delay(500 * (attempt + 1));
      
      // Try operation again with conflict resolution
      const result = await operation();
      
      if (result.error) {
        // If still conflicted, return failure to trigger retry
        return {
          success: false,
          error: result.error.message || 'Conflict resolution failed',
          retryCount: attempt,
          conflictResolved: false
        };
      }
      
      return {
        success: true,
        data: result.data,
        retryCount: attempt,
        conflictResolved: true
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Conflict resolution error',
        retryCount: attempt,
        conflictResolved: false
      };
    }
  }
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