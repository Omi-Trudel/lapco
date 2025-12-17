/**
 * Structured Result type for explicit success/failure handling
 * Replaces thrown exceptions with typed error results
 */

// Enumerated error codes for stable, predictable error handling
export enum ErrorCode {
  // Validation errors
  VALIDATION_FAILED = 'VALIDATION_FAILED',
  REQUIRED_FIELD_MISSING = 'REQUIRED_FIELD_MISSING',
  INVALID_FORMAT = 'INVALID_FORMAT',
  INVALID_UUID = 'INVALID_UUID',
  
  // Entity errors
  NOT_FOUND = 'NOT_FOUND',
  ALREADY_EXISTS = 'ALREADY_EXISTS',
  CONFLICT = 'CONFLICT',
  
  // Authorization errors
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  
  // Database errors
  DATABASE_ERROR = 'DATABASE_ERROR',
  CONSTRAINT_VIOLATION = 'CONSTRAINT_VIOLATION',
  FOREIGN_KEY_VIOLATION = 'FOREIGN_KEY_VIOLATION',
  UNIQUE_VIOLATION = 'UNIQUE_VIOLATION',
  
  // Business rule errors
  BUSINESS_RULE_VIOLATION = 'BUSINESS_RULE_VIOLATION',
  INVALID_STATE_TRANSITION = 'INVALID_STATE_TRANSITION',
  BUDGET_EXCEEDED = 'BUDGET_EXCEEDED',
  
  // Auction-specific errors
  AUCTION_NOT_ACTIVE = 'AUCTION_NOT_ACTIVE',
  BID_TOO_HIGH = 'BID_TOO_HIGH',
  BID_BELOW_MINIMUM = 'BID_BELOW_MINIMUM',
  BIDDER_NOT_AUTHORIZED = 'BIDDER_NOT_AUTHORIZED',
  
  // Mandate-specific errors
  MANDATE_NOT_EDITABLE = 'MANDATE_NOT_EDITABLE',
  
  // RFP-specific errors
  RFP_NOT_EDITABLE = 'RFP_NOT_EDITABLE',
  RFP_ALREADY_SENT = 'RFP_ALREADY_SENT',
  
  // Invoice-specific errors
  INVOICE_ALREADY_REVIEWED = 'INVOICE_ALREADY_REVIEWED',
  
  // External/Bidder errors
  CONFLICT_CHECK_INCOMPLETE = 'CONFLICT_CHECK_INCOMPLETE',
  DEADLINE_PASSED = 'DEADLINE_PASSED',
  
  // Access control errors
  INSUFFICIENT_PERMISSIONS = 'INSUFFICIENT_PERMISSIONS',
  
  // External service errors
  EXTERNAL_SERVICE_ERROR = 'EXTERNAL_SERVICE_ERROR',
  EMAIL_SEND_FAILED = 'EMAIL_SEND_FAILED',
  
  // Generic
  UNKNOWN_ERROR = 'UNKNOWN_ERROR'
}

// ============= RECOVERY HINTS =============
// Descriptive hints interpreted ONLY by UI layer
// These describe what recovery is possible, not what to do

/**
 * Recovery hint describes what recovery action may be appropriate.
 * UI interprets these - domain logic never executes recovery.
 */
export enum RecoveryHint {
  // State freshness hints
  REFRESH_STATE = 'REFRESH_STATE',           // Current view may be stale
  RELOAD_ENTITY = 'RELOAD_ENTITY',           // Specific entity needs reload
  
  // User action hints
  CORRECT_INPUT = 'CORRECT_INPUT',           // User input needs correction
  PROVIDE_REQUIRED = 'PROVIDE_REQUIRED',     // Required data is missing
  
  // Authentication/Authorization hints
  REAUTHENTICATE = 'REAUTHENTICATE',         // Session may have expired
  REQUEST_ACCESS = 'REQUEST_ACCESS',         // User lacks permissions
  
  // Timing hints
  WAIT_AND_RETRY = 'WAIT_AND_RETRY',         // Temporary condition, may clear
  DEADLINE_EXPIRED = 'DEADLINE_EXPIRED',     // Time-based opportunity passed
  
  // Conflict resolution hints
  RESOLVE_CONFLICT = 'RESOLVE_CONFLICT',     // Data conflict needs resolution
  COMPLETE_PREREQUISITE = 'COMPLETE_PREREQUISITE', // Required step not done
  
  // Navigation hints
  NAVIGATE_AWAY = 'NAVIGATE_AWAY',           // Current context is invalid
  VIEW_DETAILS = 'VIEW_DETAILS',             // More info available elsewhere
  
  // No recovery possible
  NONE = 'NONE'                              // No automated recovery possible
}

/**
 * Default recovery hints by error code.
 * Can be overridden when creating specific errors.
 */
export const DEFAULT_RECOVERY_HINTS: Partial<Record<ErrorCode, RecoveryHint>> = {
  // Validation errors - user can correct
  [ErrorCode.VALIDATION_FAILED]: RecoveryHint.CORRECT_INPUT,
  [ErrorCode.REQUIRED_FIELD_MISSING]: RecoveryHint.PROVIDE_REQUIRED,
  [ErrorCode.INVALID_FORMAT]: RecoveryHint.CORRECT_INPUT,
  [ErrorCode.INVALID_UUID]: RecoveryHint.CORRECT_INPUT,
  
  // Entity errors
  [ErrorCode.NOT_FOUND]: RecoveryHint.REFRESH_STATE,
  [ErrorCode.ALREADY_EXISTS]: RecoveryHint.RESOLVE_CONFLICT,
  [ErrorCode.CONFLICT]: RecoveryHint.RESOLVE_CONFLICT,
  
  // Authorization errors
  [ErrorCode.UNAUTHORIZED]: RecoveryHint.REAUTHENTICATE,
  [ErrorCode.FORBIDDEN]: RecoveryHint.REQUEST_ACCESS,
  
  // Database errors
  [ErrorCode.DATABASE_ERROR]: RecoveryHint.WAIT_AND_RETRY,
  [ErrorCode.CONSTRAINT_VIOLATION]: RecoveryHint.CORRECT_INPUT,
  [ErrorCode.FOREIGN_KEY_VIOLATION]: RecoveryHint.REFRESH_STATE,
  [ErrorCode.UNIQUE_VIOLATION]: RecoveryHint.RESOLVE_CONFLICT,
  
  // Business rule errors
  [ErrorCode.BUSINESS_RULE_VIOLATION]: RecoveryHint.VIEW_DETAILS,
  [ErrorCode.INVALID_STATE_TRANSITION]: RecoveryHint.REFRESH_STATE,
  [ErrorCode.BUDGET_EXCEEDED]: RecoveryHint.CORRECT_INPUT,
  
  // Auction errors
  [ErrorCode.AUCTION_NOT_ACTIVE]: RecoveryHint.REFRESH_STATE,
  [ErrorCode.BID_TOO_HIGH]: RecoveryHint.CORRECT_INPUT,
  [ErrorCode.BID_BELOW_MINIMUM]: RecoveryHint.CORRECT_INPUT,
  [ErrorCode.BIDDER_NOT_AUTHORIZED]: RecoveryHint.REQUEST_ACCESS,
  
  // Mandate errors
  [ErrorCode.MANDATE_NOT_EDITABLE]: RecoveryHint.REFRESH_STATE,
  
  // RFP errors
  [ErrorCode.RFP_NOT_EDITABLE]: RecoveryHint.REFRESH_STATE,
  [ErrorCode.RFP_ALREADY_SENT]: RecoveryHint.NAVIGATE_AWAY,
  
  // Invoice errors
  [ErrorCode.INVOICE_ALREADY_REVIEWED]: RecoveryHint.REFRESH_STATE,
  
  // External/Bidder errors
  [ErrorCode.CONFLICT_CHECK_INCOMPLETE]: RecoveryHint.COMPLETE_PREREQUISITE,
  [ErrorCode.DEADLINE_PASSED]: RecoveryHint.DEADLINE_EXPIRED,
  
  // Access control errors
  [ErrorCode.INSUFFICIENT_PERMISSIONS]: RecoveryHint.REQUEST_ACCESS,
  
  // External service errors
  [ErrorCode.EXTERNAL_SERVICE_ERROR]: RecoveryHint.WAIT_AND_RETRY,
  [ErrorCode.EMAIL_SEND_FAILED]: RecoveryHint.WAIT_AND_RETRY,
  
  // Generic
  [ErrorCode.UNKNOWN_ERROR]: RecoveryHint.NONE
};

// ============= DOMAIN ERROR =============

// Structured domain error with code, message, and optional recovery hint
export interface DomainError {
  code: ErrorCode;
  message: string;
  details?: Record<string, unknown>;
  /** Describes what recovery is possible - interpreted only by UI */
  recoveryHint?: RecoveryHint;
}

// ============= RESULT TYPE =============

// Discriminated union for explicit success/failure
export type Result<T, E = DomainError> =
  | { success: true; data: T }
  | { success: false; error: E };

// ============= HELPER FUNCTIONS =============

// Helper function to create success result
export function success<T>(data: T): Result<T> {
  return { success: true, data };
}

// Helper function to create failure result
export function failure(
  code: ErrorCode, 
  message: string, 
  details?: Record<string, unknown>,
  recoveryHint?: RecoveryHint
): Result<never> {
  return { 
    success: false, 
    error: { 
      code, 
      message, 
      details,
      recoveryHint: recoveryHint ?? DEFAULT_RECOVERY_HINTS[code]
    } 
  };
}

// Helper function to create failure from DomainError
export function failureFromError(error: DomainError): Result<never> {
  // Apply default hint if not provided
  const errorWithHint: DomainError = {
    ...error,
    recoveryHint: error.recoveryHint ?? DEFAULT_RECOVERY_HINTS[error.code]
  };
  return { success: false, error: errorWithHint };
}

// ============= TYPE GUARDS =============

// Type guard for success
export function isSuccess<T>(result: Result<T>): result is { success: true; data: T } {
  return result.success === true;
}

// Type guard for failure
export function isFailure<T>(result: Result<T>): result is { success: false; error: DomainError } {
  return result.success === false;
}

// ============= RESULT UTILITIES =============

// Unwrap data or throw (for legacy compatibility during migration)
export function unwrapOrThrow<T>(result: Result<T>): T {
  if (isSuccess(result)) {
    return result.data;
  }
  throw new Error(result.error.message);
}

// Map success value
export function mapResult<T, U>(result: Result<T>, fn: (data: T) => U): Result<U> {
  if (isSuccess(result)) {
    return success(fn(result.data));
  }
  return result;
}

// Chain results (flatMap)
export function flatMapResult<T, U>(result: Result<T>, fn: (data: T) => Result<U>): Result<U> {
  if (isSuccess(result)) {
    return fn(result.data);
  }
  return result;
}

// Combine multiple results
export function combineResults<T extends readonly Result<unknown>[]>(
  results: T
): Result<{ [K in keyof T]: T[K] extends Result<infer U> ? U : never }> {
  const data: unknown[] = [];
  
  for (const result of results) {
    if (isFailure(result)) {
      return result;
    }
    data.push(result.data);
  }
  
  return success(data as { [K in keyof T]: T[K] extends Result<infer U> ? U : never });
}

// ============= RECOVERY HINT UTILITIES =============

/**
 * Check if an error has a specific recovery hint
 */
export function hasRecoveryHint(error: DomainError, hint: RecoveryHint): boolean {
  return error.recoveryHint === hint;
}

/**
 * Check if recovery requires user input correction
 */
export function requiresInputCorrection(error: DomainError): boolean {
  return error.recoveryHint === RecoveryHint.CORRECT_INPUT || 
         error.recoveryHint === RecoveryHint.PROVIDE_REQUIRED;
}

/**
 * Check if recovery requires state refresh
 */
export function requiresStateRefresh(error: DomainError): boolean {
  return error.recoveryHint === RecoveryHint.REFRESH_STATE || 
         error.recoveryHint === RecoveryHint.RELOAD_ENTITY;
}

/**
 * Check if recovery requires authentication
 */
export function requiresAuthentication(error: DomainError): boolean {
  return error.recoveryHint === RecoveryHint.REAUTHENTICATE;
}
