/**
 * Centralized currency definitions
 * Used across team staffing forms, pricing, and proposal comparisons
 */

export const SUPPORTED_CURRENCIES = [
  { code: 'EUR', label: 'EUR', symbol: '€' },
  { code: 'USD', label: 'USD', symbol: '$' },
  { code: 'GBP', label: 'GBP', symbol: '£' },
  { code: 'CHF', label: 'CHF', symbol: 'CHF' },
] as const;

export type CurrencyCode = typeof SUPPORTED_CURRENCIES[number]['code'];
