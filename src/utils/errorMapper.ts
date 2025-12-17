/**
 * Error mapping utilities for converting external errors to DomainError
 */

import { ErrorCode, DomainError, failure, Result } from '@/types/result';

interface PostgrestError {
  message: string;
  code?: string;
  details?: string;
  hint?: string;
}

/**
 * Map Supabase/Postgrest errors to structured DomainError
 */
export function mapSupabaseError(error: PostgrestError): DomainError {
  const code = error.code || '';
  
  // PostgreSQL error codes
  if (code === 'PGRST116') {
    return {
      code: ErrorCode.NOT_FOUND,
      message: 'Datensatz nicht gefunden',
      details: { originalCode: code }
    };
  }
  
  if (code === '23505') {
    return {
      code: ErrorCode.UNIQUE_VIOLATION,
      message: 'Dieser Eintrag existiert bereits',
      details: { originalCode: code }
    };
  }
  
  if (code === '23503') {
    return {
      code: ErrorCode.FOREIGN_KEY_VIOLATION,
      message: 'Referenzfehler: Abhängige Daten existieren',
      details: { originalCode: code }
    };
  }
  
  if (code === '23514') {
    return {
      code: ErrorCode.CONSTRAINT_VIOLATION,
      message: 'Datenbankbeschränkung verletzt',
      details: { originalCode: code }
    };
  }
  
  // JWT/Auth errors
  if (error.message?.includes('JWT')) {
    return {
      code: ErrorCode.UNAUTHORIZED,
      message: 'Anmeldung erforderlich',
      details: { originalMessage: error.message }
    };
  }
  
  // Permission errors
  if (error.message?.includes('permission') || error.message?.includes('denied')) {
    return {
      code: ErrorCode.FORBIDDEN,
      message: 'Keine Berechtigung für diese Aktion',
      details: { originalMessage: error.message }
    };
  }
  
  // Default database error
  return {
    code: ErrorCode.DATABASE_ERROR,
    message: error.message || 'Datenbankfehler',
    details: { originalCode: code, hint: error.hint }
  };
}

/**
 * Map unknown errors to DomainError
 */
export function mapUnknownError(error: unknown): DomainError {
  if (error instanceof Error) {
    return {
      code: ErrorCode.UNKNOWN_ERROR,
      message: error.message,
      details: { name: error.name }
    };
  }
  
  if (typeof error === 'string') {
    return {
      code: ErrorCode.UNKNOWN_ERROR,
      message: error
    };
  }
  
  return {
    code: ErrorCode.UNKNOWN_ERROR,
    message: 'Ein unbekannter Fehler ist aufgetreten'
  };
}

/**
 * Wrap an async operation and return Result<T>
 */
export async function tryCatch<T>(
  operation: () => Promise<T>,
  errorMapper?: (error: unknown) => DomainError
): Promise<Result<T>> {
  try {
    const data = await operation();
    return { success: true, data };
  } catch (error) {
    const domainError = errorMapper 
      ? errorMapper(error) 
      : mapUnknownError(error);
    return { success: false, error: domainError };
  }
}

/**
 * Create a failure result from a Supabase error
 */
export function failureFromSupabase(error: PostgrestError): Result<never> {
  return failure(
    mapSupabaseError(error).code,
    mapSupabaseError(error).message,
    mapSupabaseError(error).details
  );
}
