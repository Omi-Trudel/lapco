/**
 * Domain Layer: Time Formatters
 * Pure formatting functions for time and date values - NO UI dependencies
 * 
 * Consolidates logic from various components with formatTime functions
 */

// ============= DURATION FORMATTING =============

/**
 * Format seconds as MM:SS
 */
export function formatDuration(seconds: number): string {
  if (seconds < 0) seconds = 0;
  
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Format seconds as HH:MM:SS
 */
export function formatDurationLong(seconds: number): string {
  if (seconds < 0) seconds = 0;
  
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Format minutes as human readable (e.g., "2 Stunden 30 Minuten")
 */
export function formatMinutesReadable(minutes: number, language: 'de' | 'en' = 'de'): string {
  if (minutes < 0) minutes = 0;
  
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  
  if (language === 'de') {
    if (hours === 0) return `${mins} Minuten`;
    if (mins === 0) return `${hours} ${hours === 1 ? 'Stunde' : 'Stunden'}`;
    return `${hours} ${hours === 1 ? 'Stunde' : 'Stunden'} ${mins} Minuten`;
  } else {
    if (hours === 0) return `${mins} minutes`;
    if (mins === 0) return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
    return `${hours} ${hours === 1 ? 'hour' : 'hours'} ${mins} minutes`;
  }
}

// ============= DATE FORMATTING =============

/**
 * Format date as German locale string (DD.MM.YYYY)
 */
export function formatDateDE(date: Date | string | null | undefined): string {
  if (!date) return '-';
  
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return '-';
  
  return d.toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

/**
 * Format date with time (DD.MM.YYYY HH:mm)
 */
export function formatDateTimeDE(date: Date | string | null | undefined): string {
  if (!date) return '-';
  
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return '-';
  
  return d.toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Format date as relative time (e.g., "vor 2 Stunden")
 * @param date - The date to format
 * @param currentTimeMs - Current time in milliseconds (REQUIRED for idempotency)
 * @param language - Output language
 */
export function formatRelativeTime(
  date: Date | string | null | undefined, 
  currentTimeMs: number,
  language: 'de' | 'en' = 'de'
): string {
  if (!date) return '-';
  
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return '-';
  
  const diffMs = currentTimeMs - d.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  
  if (language === 'de') {
    if (diffSecs < 60) return 'gerade eben';
    if (diffMins < 60) return `vor ${diffMins} ${diffMins === 1 ? 'Minute' : 'Minuten'}`;
    if (diffHours < 24) return `vor ${diffHours} ${diffHours === 1 ? 'Stunde' : 'Stunden'}`;
    if (diffDays < 7) return `vor ${diffDays} ${diffDays === 1 ? 'Tag' : 'Tagen'}`;
    return formatDateDE(d);
  } else {
    if (diffSecs < 60) return 'just now';
    if (diffMins < 60) return `${diffMins} ${diffMins === 1 ? 'minute' : 'minutes'} ago`;
    if (diffHours < 24) return `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;
    if (diffDays < 7) return `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
    return formatDateDE(d);
  }
}

/**
 * Format date for display in UI (short format)
 */
export function formatDateShort(date: Date | string | null | undefined): string {
  if (!date) return '-';
  
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return '-';
  
  return d.toLocaleDateString('de-DE', {
    day: '2-digit',
    month: 'short'
  });
}

/**
 * Format date for input fields (YYYY-MM-DD)
 */
export function formatDateForInput(date: Date | string | null | undefined): string {
  if (!date) return '';
  
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return '';
  
  return d.toISOString().split('T')[0];
}

// ============= TIME CALCULATIONS =============

/**
 * Calculate remaining time in seconds from end time
 * @param endTime - The end time to calculate remaining time until
 * @param currentTimeMs - Current time in milliseconds (REQUIRED for idempotency)
 */
export function calculateRemainingSeconds(endTime: Date | string, currentTimeMs: number): number {
  const end = typeof endTime === 'string' ? new Date(endTime) : endTime;
  const diffMs = end.getTime() - currentTimeMs;
  return Math.max(0, Math.floor(diffMs / 1000));
}

/**
 * Check if a date/time is in the past
 * @param date - The date to check
 * @param currentTimeMs - Current time in milliseconds (REQUIRED for idempotency)
 */
export function isPast(date: Date | string, currentTimeMs: number): boolean {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.getTime() < currentTimeMs;
}

/**
 * Check if a date/time is in the future
 * @param date - The date to check
 * @param currentTimeMs - Current time in milliseconds (REQUIRED for idempotency)
 */
export function isFuture(date: Date | string, currentTimeMs: number): boolean {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.getTime() > currentTimeMs;
}

/**
 * Check if within a time window (e.g., anti-sniping window)
 */
export function isWithinWindow(remainingSeconds: number, windowMinutes: number): boolean {
  const windowSeconds = windowMinutes * 60;
  return remainingSeconds > 0 && remainingSeconds <= windowSeconds;
}

// ============= FISCAL YEAR UTILITIES =============

/**
 * Get fiscal year from a timestamp
 * @param currentTimeMs - Current time in milliseconds (REQUIRED for idempotency)
 * @returns The fiscal year (assuming calendar year alignment)
 */
export function getFiscalYear(currentTimeMs: number): number {
  return new Date(currentTimeMs).getFullYear();
}

/**
 * Get month number in fiscal year (1-12)
 * @param date - The date to get the month from (REQUIRED - no default)
 */
export function getFiscalMonth(date: Date): number {
  return date.getMonth() + 1;
}

/**
 * Get all months in a fiscal year
 */
export function getFiscalYearMonths(): string[] {
  return [
    'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
    'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'
  ];
}
