/**
 * Domain Layer: Currency Formatters
 * Pure formatting functions for currency values - NO UI dependencies
 * 
 * Consolidates logic from:
 * - src/utils/currencyUtils.ts
 * - Various component formatPrice functions
 */

// ============= CONSTANTS =============

export const DEFAULT_CURRENCY = 'EUR';
export const DEFAULT_LOCALE = 'de-DE';

// ============= PURE FORMATTING FUNCTIONS =============

/**
 * Format a number as German currency string (e.g., "1.250,00")
 * Does NOT include currency symbol
 */
export function formatGermanNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) {
    return '0,00';
  }
  
  return value.toLocaleString('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

/**
 * Format a number as German currency with EUR symbol
 */
export function formatCurrency(
  value: number | null | undefined,
  currency: string = DEFAULT_CURRENCY
): string {
  if (value === null || value === undefined || isNaN(value)) {
    return `${currency} 0,00`;
  }
  
  return value.toLocaleString('de-DE', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

/**
 * Format price for display (compact format for UI)
 * e.g., €1.250
 */
export function formatPrice(value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) {
    return '€0';
  }
  
  return `€${value.toLocaleString('de-DE', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  })}`;
}

/**
 * Format price with full precision
 * e.g., €1.250,00
 */
export function formatPriceFull(value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) {
    return '€0,00';
  }
  
  return `€${formatGermanNumber(value)}`;
}

/**
 * Format for input field display
 * Returns empty string for null/undefined
 */
export function formatForInput(value: number | null | undefined): string {
  if (value === null || value === undefined) {
    return '';
  }
  return formatGermanNumber(value);
}

/**
 * Format as compact number (for large values)
 * e.g., €1,2M or €500K
 */
export function formatCompact(value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) {
    return '€0';
  }
  
  if (value >= 1000000) {
    return `€${(value / 1000000).toFixed(1).replace('.', ',')}M`;
  }
  if (value >= 1000) {
    return `€${(value / 1000).toFixed(0)}K`;
  }
  return formatPrice(value);
}

// ============= PARSING FUNCTIONS =============

/**
 * Parse a German formatted currency string back to number
 * Handles "1.250,00" format
 */
export function parseGermanCurrency(value: string): number | null {
  if (!value || typeof value !== 'string') {
    return null;
  }
  
  // Remove currency symbols and whitespace
  let cleaned = value
    .replace(/[€$£¥]/g, '')
    .replace(/\s/g, '')
    .trim();
  
  if (!cleaned) {
    return null;
  }
  
  // Detect format and parse accordingly
  const hasGermanFormat = cleaned.includes(',') && 
    (cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.') || !cleaned.includes('.'));
  
  if (hasGermanFormat) {
    // German format: 1.250,00 -> 1250.00
    cleaned = cleaned
      .replace(/\./g, '')  // Remove thousand separators
      .replace(',', '.');   // Convert decimal separator
  }
  
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? null : parsed;
}

/**
 * Parse any number input (handles both German and standard formats)
 */
export function parseNumberInput(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined) {
    return null;
  }
  
  if (typeof value === 'number') {
    return isNaN(value) ? null : value;
  }
  
  return parseGermanCurrency(value);
}

// ============= VALIDATION FUNCTIONS =============

/**
 * Check if a value is a valid positive currency amount
 */
export function isValidCurrencyAmount(value: number | null | undefined): boolean {
  return value !== null && value !== undefined && !isNaN(value) && value >= 0;
}

/**
 * Check if a value is a valid positive non-zero currency amount
 */
export function isValidPositiveAmount(value: number | null | undefined): boolean {
  return isValidCurrencyAmount(value) && value! > 0;
}

// ============= COMPARISON FUNCTIONS =============

/**
 * Calculate percentage difference between two values
 */
export function calculatePercentageDiff(actual: number, reference: number): number {
  if (reference === 0) return 0;
  return ((actual - reference) / reference) * 100;
}

/**
 * Calculate savings amount
 */
export function calculateSavings(original: number, discounted: number): number {
  return Math.max(0, original - discounted);
}

/**
 * Calculate savings percentage
 */
export function calculateSavingsPercentage(original: number, discounted: number): number {
  if (original === 0) return 0;
  return (calculateSavings(original, discounted) / original) * 100;
}

// ============= RATE CALCULATIONS =============

/**
 * Calculate hourly rate from total amount and hours
 */
export function calculateHourlyRate(totalAmount: number, hours: number): number | null {
  if (hours === 0 || isNaN(hours) || isNaN(totalAmount)) {
    return null;
  }
  return totalAmount / hours;
}

/**
 * Calculate total from hourly rate and hours
 */
export function calculateTotalFromRate(hourlyRate: number, hours: number): number {
  return hourlyRate * hours;
}
