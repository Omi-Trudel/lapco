/**
 * Shared currency utilities for German currency formatting
 * Format: #.###,00 (e.g., 1.250,00)
 */

/**
 * Formats a number as German currency with thousands separators and 2 decimal places
 * @param value - Number to format
 * @returns Formatted string in German currency format (#.###,00)
 */
export function formatGermanCurrency(value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) {
    return '';
  }
  
  return new Intl.NumberFormat('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    useGrouping: true
  }).format(value);
}

/**
 * Parses a German formatted currency string back to a number
 * @param value - Formatted currency string (e.g., "1.250,00")
 * @returns Parsed number or null if invalid
 */
export function parseGermanCurrency(value: string): number | null {
  if (!value || typeof value !== 'string') {
    return null;
  }
  
  // Remove any non-digit, non-comma, non-period characters
  const cleaned = value.replace(/[^\d,.-]/g, '');
  
  if (!cleaned) {
    return null;
  }
  
  // Handle German format: replace thousands separators (.) and decimal comma (,)
  // First, handle the case where there might be multiple dots and one comma
  const parts = cleaned.split(',');
  
  if (parts.length > 2) {
    // Invalid format - too many commas
    return null;
  }
  
  if (parts.length === 2) {
    // Has decimal part
    const integerPart = parts[0].replace(/\./g, ''); // Remove all dots from integer part
    const decimalPart = parts[1];
    
    // Decimal part should not have dots and should be max 2 digits
    if (decimalPart.includes('.') || decimalPart.length > 2) {
      return null;
    }
    
    const result = parseFloat(`${integerPart}.${decimalPart}`);
    return isNaN(result) ? null : result;
  } else {
    // No decimal part - just remove dots (thousands separators)
    const integerPart = cleaned.replace(/\./g, '');
    const result = parseFloat(integerPart);
    return isNaN(result) ? null : result;
  }
}

/**
 * Formats a number for display in input fields during editing
 * @param value - Number to format
 * @returns Formatted string or empty string if null/undefined
 */
export function formatCurrencyForInput(value: number | null | undefined): string {
  if (value === null || value === undefined) {
    return '';
  }
  return formatGermanCurrency(value);
}