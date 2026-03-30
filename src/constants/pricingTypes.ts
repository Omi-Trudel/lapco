/**
 * Pricing Type Constants - Single Source of Truth
 * Standardizes pricing types across the application
 */

// Database values (lowercase)
export const PRICING_TYPE_VALUES = {
  AUFWAND: 'aufwand',
  FESTPREIS: 'festpreis',
  CAP: 'cap',
  MONTHLY_RETAINER: 'monthly_retainer'
} as const;

// UI Display labels (capitalized)
export const PRICING_TYPE_LABELS = {
  [PRICING_TYPE_VALUES.AUFWAND]: 'Aufwand',
  [PRICING_TYPE_VALUES.FESTPREIS]: 'Festpreis',
  [PRICING_TYPE_VALUES.CAP]: 'Cap',
  [PRICING_TYPE_VALUES.MONTHLY_RETAINER]: 'Monthly Retainer'
} as const;

// English display labels
export const PRICING_TYPE_ENGLISH = {
  [PRICING_TYPE_VALUES.AUFWAND]: 'Hourly Rates',
  [PRICING_TYPE_VALUES.FESTPREIS]: 'Fixed Price',
  [PRICING_TYPE_VALUES.CAP]: 'Capped Amount',
  [PRICING_TYPE_VALUES.MONTHLY_RETAINER]: 'Monthly Retainer'
} as const;

// Legacy fee_model mappings (for backward compatibility)
export const FEE_MODEL_TO_PRICING_TYPE = {
  'Aufwand': PRICING_TYPE_VALUES.AUFWAND,
  'Festpreis': PRICING_TYPE_VALUES.FESTPREIS,
  'Cap': PRICING_TYPE_VALUES.CAP,
  'Monthly Retainer': PRICING_TYPE_VALUES.MONTHLY_RETAINER
} as const;

export const PRICING_TYPE_TO_FEE_MODEL = {
  [PRICING_TYPE_VALUES.AUFWAND]: 'Aufwand',
  [PRICING_TYPE_VALUES.FESTPREIS]: 'Festpreis',
  [PRICING_TYPE_VALUES.CAP]: 'Cap',
  [PRICING_TYPE_VALUES.MONTHLY_RETAINER]: 'Monthly Retainer'
} as const;

// Type definitions
export type PricingTypeValue = typeof PRICING_TYPE_VALUES[keyof typeof PRICING_TYPE_VALUES];
export type PricingTypeLabel = typeof PRICING_TYPE_LABELS[keyof typeof PRICING_TYPE_LABELS];

/**
 * Get display label for a pricing type value
 */
export function getPricingTypeLabel(value: string | undefined): string {
  if (!value) return PRICING_TYPE_LABELS[PRICING_TYPE_VALUES.AUFWAND];
  
  // Handle database values
  if (value in PRICING_TYPE_LABELS) {
    return PRICING_TYPE_LABELS[value as PricingTypeValue];
  }
  
  // Handle legacy fee_model values
  if (value in FEE_MODEL_TO_PRICING_TYPE) {
    const dbValue = FEE_MODEL_TO_PRICING_TYPE[value as keyof typeof FEE_MODEL_TO_PRICING_TYPE];
    return PRICING_TYPE_LABELS[dbValue];
  }
  
  // Fallback to original value
  return value;
}

/**
 * Get database value for a pricing type (normalize input)
 */
export function getPricingTypeValue(input: string | undefined): PricingTypeValue {
  if (!input) return PRICING_TYPE_VALUES.AUFWAND;
  
  // Already a database value
  if (Object.values(PRICING_TYPE_VALUES).includes(input as PricingTypeValue)) {
    return input as PricingTypeValue;
  }
  
  // Convert from legacy fee_model
  if (input in FEE_MODEL_TO_PRICING_TYPE) {
    return FEE_MODEL_TO_PRICING_TYPE[input as keyof typeof FEE_MODEL_TO_PRICING_TYPE];
  }
  
  // Fallback
  return PRICING_TYPE_VALUES.AUFWAND;
}

/**
 * Get English display for a pricing type
 */
export function getPricingTypeEnglish(value: string | undefined): string {
  const dbValue = getPricingTypeValue(value);
  return PRICING_TYPE_ENGLISH[dbValue];
}

/**
 * Get color class for pricing type badge
 */
export function getPricingTypeColor(value: string | undefined): string {
  const dbValue = getPricingTypeValue(value);
  
  switch (dbValue) {
    case PRICING_TYPE_VALUES.AUFWAND:
      return 'bg-primary/10 text-primary';
    case PRICING_TYPE_VALUES.FESTPREIS:
      return 'bg-accent/10 text-accent';
    case PRICING_TYPE_VALUES.CAP:
      return 'bg-destructive/10 text-destructive';
    case PRICING_TYPE_VALUES.MONTHLY_RETAINER:
      return 'bg-purple-100 text-purple-800';
    default:
      return 'bg-muted/10 text-muted-foreground';
  }
}