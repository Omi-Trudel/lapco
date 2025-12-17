/**
 * Domain Layer: Time Context
 * Explicit time context for all time-dependent operations.
 * Must be passed to functions, never read from system clock.
 * 
 * This enables:
 * - Deterministic, replayable domain logic
 * - Idempotent command execution
 * - Testing with controlled time
 */

// ============= TYPES =============

/**
 * Explicit time context passed to all time-dependent domain functions.
 * ONLY create this at infrastructure boundary (hooks, API handlers).
 */
export interface TimeContext {
  /** Current timestamp in milliseconds since epoch */
  currentTimeMs: number;
  /** Current timestamp as ISO 8601 string */
  currentTimestamp: string;
}

// ============= FACTORY FUNCTIONS =============

/**
 * Create a TimeContext from a timestamp in milliseconds.
 * ONLY call this at infrastructure boundary (hooks, API handlers, edge functions).
 * Domain logic should NEVER call this - it receives TimeContext as a parameter.
 */
export function createTimeContext(timestampMs: number): TimeContext {
  return {
    currentTimeMs: timestampMs,
    currentTimestamp: new Date(timestampMs).toISOString()
  };
}

/**
 * Create a TimeContext from an ISO timestamp string.
 * ONLY call this at infrastructure boundary.
 */
export function createTimeContextFromISO(isoTimestamp: string): TimeContext {
  const ms = new Date(isoTimestamp).getTime();
  return {
    currentTimeMs: ms,
    currentTimestamp: isoTimestamp
  };
}

/**
 * Create a TimeContext for "now" - ONLY for infrastructure use.
 * Domain logic must NEVER call this directly.
 */
export function createCurrentTimeContext(): TimeContext {
  const now = Date.now();
  return createTimeContext(now);
}
