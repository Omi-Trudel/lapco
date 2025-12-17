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

// Structured domain error with code and message
export interface DomainError {
  code: ErrorCode;
  message: string;
  details?: Record<string, unknown>;
}

// Discriminated union for explicit success/failure
export type Result<T, E = DomainError> =
  | { success: true; data: T }
  | { success: false; error: E };

// Helper function to create success result
export function success<T>(data: T): Result<T> {
  return { success: true, data };
}

// Helper function to create failure result
export function failure(code: ErrorCode, message: string, details?: Record<string, unknown>): Result<never> {
  return { 
    success: false, 
    error: { code, message, details } 
  };
}

// Helper function to create failure from DomainError
export function failureFromError(error: DomainError): Result<never> {
  return { success: false, error };
}

// Type guard for success
export function isSuccess<T>(result: Result<T>): result is { success: true; data: T } {
  return result.success === true;
}

// Type guard for failure
export function isFailure<T>(result: Result<T>): result is { success: false; error: DomainError } {
  return result.success === false;
}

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
