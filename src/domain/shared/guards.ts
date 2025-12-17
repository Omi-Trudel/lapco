/**
 * Domain Layer: Shared Guard Utilities
 * Common guard result types and helper functions
 */

import { Result, ErrorCode, RecoveryHint, success, failure } from '@/types/result';

// Guard result is always Result<void> - validates preconditions only
export type GuardResult = Result<void>;

/**
 * Create a passing guard result
 */
export function guardPass(): GuardResult {
  return success(undefined);
}

/**
 * Create a failing guard result with error code, message, and optional recovery hint
 * @param code - The error code
 * @param message - Human-readable error message
 * @param details - Optional additional details
 * @param recoveryHint - Optional recovery hint (defaults based on error code)
 */
export function guardFail(
  code: ErrorCode, 
  message: string, 
  details?: Record<string, unknown>,
  recoveryHint?: RecoveryHint
): GuardResult {
  return failure(code, message, details, recoveryHint);
}

/**
 * Combine multiple guard results - fails on first failure
 */
export function combineGuards(...guards: GuardResult[]): GuardResult {
  for (const guard of guards) {
    if (!guard.success) {
      return guard;
    }
  }
  return guardPass();
}

/**
 * Run guard only if condition is true
 */
export function guardIf(condition: boolean, guardFn: () => GuardResult): GuardResult {
  if (condition) {
    return guardFn();
  }
  return guardPass();
}
