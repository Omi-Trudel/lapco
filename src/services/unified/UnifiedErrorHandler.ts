/**
 * Phase 3: Consolidated Service Layer
 * Unified error handling that provides consistent error patterns across all services
 */

import { ErrorHandler as BaseErrorHandler } from '@/utils/errorHandler';
import { toast } from '@/hooks/use-toast';

export type ErrorSeverity = 'low' | 'medium' | 'high' | 'critical';
export type ErrorCategory = 'validation' | 'network' | 'database' | 'authentication' | 'authorization' | 'business' | 'unknown';

export interface UnifiedError {
  id: string;
  message: string;
  originalError?: any;
  category: ErrorCategory;
  severity: ErrorSeverity;
  context?: Record<string, any>;
  timestamp: Date;
  userMessage?: string;
  technicalDetails?: string;
  retryable: boolean;
  suggestions?: string[];
}

export interface ErrorHandlingOptions {
  showToast?: boolean;
  logError?: boolean;
  throwError?: boolean;
  customMessage?: string;
  severity?: ErrorSeverity;
  category?: ErrorCategory;
  context?: Record<string, any>;
  retryable?: boolean;
  suggestions?: string[];
}

/**
 * Unified Error Handler - Provides consistent error handling patterns
 */
export class UnifiedErrorHandler {
  private static errorLog: UnifiedError[] = [];
  private static maxLogSize = 100;

  /**
   * Main error handling method
   */
  static handle(
    error: any, 
    options: ErrorHandlingOptions = {}
  ): UnifiedError {
    const unifiedError = this.createUnifiedError(error, options);
    
    // Log the error
    if (options.logError !== false) {
      this.logError(unifiedError);
    }
    
    // Show toast notification
    if (options.showToast) {
      this.showErrorToast(unifiedError);
    }
    
    // Throw if requested
    if (options.throwError) {
      throw unifiedError;
    }
    
    return unifiedError;
  }

  /**
   * Create a unified error object
   */
  private static createUnifiedError(
    error: any, 
    options: ErrorHandlingOptions
  ): UnifiedError {
    const id = this.generateErrorId();
    const category = options.category || this.categorizeError(error);
    const severity = options.severity || this.determineSeverity(error, category);
    
    const unifiedError: UnifiedError = {
      id,
      message: this.extractMessage(error),
      originalError: error,
      category,
      severity,
      context: options.context || {},
      timestamp: new Date(),
      userMessage: options.customMessage || this.getUserFriendlyMessage(error, category),
      technicalDetails: this.getTechnicalDetails(error),
      retryable: options.retryable ?? this.isRetryable(error, category),
      suggestions: options.suggestions || this.getSuggestions(error, category)
    };
    
    return unifiedError;
  }

  /**
   * Categorize error type
   */
  private static categorizeError(error: any): ErrorCategory {
    if (!error) return 'unknown';
    
    const message = this.extractMessage(error).toLowerCase();
    const code = error.code || error.status || '';
    
    // Database errors
    if (message.includes('constraint') || message.includes('foreign key') || 
        message.includes('duplicate') || code.includes('23')) {
      return 'database';
    }
    
    // Authentication errors
    if (message.includes('unauthorized') || message.includes('invalid token') ||
        message.includes('authentication') || [401, 403].includes(code)) {
      return 'authentication';
    }
    
    // Authorization errors
    if (message.includes('permission') || message.includes('access denied') ||
        message.includes('forbidden') || code === 403) {
      return 'authorization';
    }
    
    // Validation errors
    if (message.includes('required') || message.includes('invalid') ||
        message.includes('validation') || [400, 422].includes(code)) {
      return 'validation';
    }
    
    // Network errors
    if (message.includes('network') || message.includes('timeout') ||
        message.includes('connection') || [408, 429, 502, 503, 504].includes(code)) {
      return 'network';
    }
    
    // Business logic errors
    if (message.includes('business') || message.includes('rule') ||
        message.includes('conflict')) {
      return 'business';
    }
    
    return 'unknown';
  }

  /**
   * Determine error severity
   */
  private static determineSeverity(error: any, category: ErrorCategory): ErrorSeverity {
    const code = error.code || error.status || 0;
    
    // Critical errors
    if (category === 'database' && error.message?.includes('connection')) {
      return 'critical';
    }
    if ([500, 502, 503].includes(code)) {
      return 'critical';
    }
    
    // High severity errors
    if (category === 'authentication' || category === 'authorization') {
      return 'high';
    }
    if (category === 'database') {
      return 'high';
    }
    
    // Medium severity errors
    if (category === 'business' || category === 'network') {
      return 'medium';
    }
    
    // Low severity errors (validation, etc.)
    return 'low';
  }

  /**
   * Extract error message
   */
  private static extractMessage(error: any): string {
    if (typeof error === 'string') return error;
    if (error?.message) return error.message;
    if (error?.error?.message) return error.error.message;
    if (error?.details) return error.details;
    return 'An unknown error occurred';
  }

  /**
   * Get user-friendly error message
   */
  private static getUserFriendlyMessage(error: any, category: ErrorCategory): string {
    const baseMessage = this.extractMessage(error);
    
    switch (category) {
      case 'validation':
        return 'Please check your input and try again.';
      case 'network':
        return 'Network connection problem. Please check your internet connection and try again.';
      case 'database':
        return 'A database error occurred. Please try again later.';
      case 'authentication':
        return 'Authentication failed. Please log in again.';
      case 'authorization':
        return 'You don\'t have permission to perform this action.';
      case 'business':
        return baseMessage; // Business errors usually have good user messages
      default:
        return 'An unexpected error occurred. Please try again.';
    }
  }

  /**
   * Get technical details
   */
  private static getTechnicalDetails(error: any): string {
    const details: string[] = [];
    
    if (error.code) details.push(`Code: ${error.code}`);
    if (error.status) details.push(`Status: ${error.status}`);
    if (error.stack) details.push(`Stack: ${error.stack.split('\n')[0]}`);
    if (error.details) details.push(`Details: ${error.details}`);
    
    return details.join(' | ');
  }

  /**
   * Check if error is retryable
   */
  private static isRetryable(error: any, category: ErrorCategory): boolean {
    const code = error.code || error.status || 0;
    
    // Network errors are usually retryable
    if (category === 'network') return true;
    
    // Some database errors are retryable
    if (category === 'database' && error.message?.includes('timeout')) return true;
    
    // HTTP status codes that are retryable
    if ([408, 429, 502, 503, 504].includes(code)) return true;
    
    // Validation and business errors are not retryable
    if (['validation', 'business', 'authentication', 'authorization'].includes(category)) {
      return false;
    }
    
    return false;
  }

  /**
   * Get error suggestions
   */
  private static getSuggestions(error: any, category: ErrorCategory): string[] {
    switch (category) {
      case 'validation':
        return [
          'Check all required fields are filled',
          'Verify data formats are correct',
          'Ensure all constraints are satisfied'
        ];
      case 'network':
        return [
          'Check your internet connection',
          'Try refreshing the page',
          'Wait a moment and try again'
        ];
      case 'authentication':
        return [
          'Log out and log back in',
          'Clear browser cache',
          'Check your credentials'
        ];
      case 'authorization':
        return [
          'Contact your administrator',
          'Verify you have the necessary permissions',
          'Try logging out and back in'
        ];
      case 'database':
        return [
          'Try again in a few minutes',
          'Check if the operation succeeded anyway',
          'Contact support if the problem persists'
        ];
      default:
        return [
          'Try refreshing the page',
          'Try the operation again',
          'Contact support if the problem continues'
        ];
    }
  }

  /**
   * Generate unique error ID
   */
  private static generateErrorId(): string {
    return `err_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
  }

  /**
   * Log error to internal log
   */
  private static logError(error: UnifiedError): void {
    console.error('UnifiedError:', {
      id: error.id,
      message: error.message,
      category: error.category,
      severity: error.severity,
      context: error.context,
      technicalDetails: error.technicalDetails
    });
    
    // Add to internal log
    this.errorLog.unshift(error);
    
    // Keep log size manageable
    if (this.errorLog.length > this.maxLogSize) {
      this.errorLog = this.errorLog.slice(0, this.maxLogSize);
    }
    
    // Also use existing error handler for compatibility
    BaseErrorHandler.handle(error.originalError, {
      logError: true,
      showToast: false
    });
  }

  /**
   * Show error toast notification
   */
  private static showErrorToast(error: UnifiedError): void {
    const title = this.getSeverityTitle(error.severity);
    
    toast({
      title,
      description: error.userMessage || error.message,
      variant: error.severity === 'critical' || error.severity === 'high' ? 'destructive' : 'default',
    });
  }

  /**
   * Get severity-based title
   */
  private static getSeverityTitle(severity: ErrorSeverity): string {
    switch (severity) {
      case 'critical': return 'Critical Error';
      case 'high': return 'Error';
      case 'medium': return 'Warning';
      case 'low': return 'Notice';
      default: return 'Error';
    }
  }

  /**
   * Get recent errors
   */
  static getRecentErrors(count: number = 10): UnifiedError[] {
    return this.errorLog.slice(0, count);
  }

  /**
   * Get errors by category
   */
  static getErrorsByCategory(category: ErrorCategory): UnifiedError[] {
    return this.errorLog.filter(error => error.category === category);
  }

  /**
   * Get errors by severity
   */
  static getErrorsBySeverity(severity: ErrorSeverity): UnifiedError[] {
    return this.errorLog.filter(error => error.severity === severity);
  }

  /**
   * Clear error log
   */
  static clearErrorLog(): void {
    this.errorLog = [];
  }

  /**
   * Convenience methods for specific error types
   */
  static handleValidationError(message: string, context?: Record<string, any>): UnifiedError {
    return this.handle(new Error(message), {
      category: 'validation',
      severity: 'low',
      showToast: true,
      context
    });
  }

  static handleNetworkError(error: any, context?: Record<string, any>): UnifiedError {
    return this.handle(error, {
      category: 'network',
      severity: 'medium',
      showToast: true,
      retryable: true,
      context
    });
  }

  static handleDatabaseError(error: any, context?: Record<string, any>): UnifiedError {
    return this.handle(error, {
      category: 'database',
      severity: 'high',
      showToast: true,
      context
    });
  }

  static handleAuthenticationError(error: any, context?: Record<string, any>): UnifiedError {
    return this.handle(error, {
      category: 'authentication',
      severity: 'high',
      showToast: true,
      context
    });
  }

  static handleBusinessError(message: string, context?: Record<string, any>): UnifiedError {
    return this.handle(new Error(message), {
      category: 'business',
      severity: 'medium',
      showToast: true,
      customMessage: message,
      context
    });
  }
}
