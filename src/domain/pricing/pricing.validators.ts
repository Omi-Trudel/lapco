/**
 * Domain Layer: Pricing Validators
 * Pure validation logic for pricing data - NO UI or DB dependencies
 */

import type { WorkPackagePricing } from './pricing.calculations';

// ============= TYPES =============

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface RateValidation {
  valid: boolean;
  message?: string;
  suggestedRate?: number;
}

// ============= AMOUNT VALIDATORS =============

/**
 * Validate a currency amount
 */
export function validateAmount(
  amount: number | null | undefined,
  options: {
    required?: boolean;
    min?: number;
    max?: number;
    fieldName?: string;
  } = {}
): ValidationResult {
  const { required = false, min = 0, max = Infinity, fieldName = 'Betrag' } = options;
  const errors: string[] = [];
  const warnings: string[] = [];
  
  if (amount === null || amount === undefined) {
    if (required) {
      errors.push(`${fieldName} ist erforderlich`);
    }
    return { valid: !required, errors, warnings };
  }
  
  if (isNaN(amount)) {
    errors.push(`${fieldName} muss eine gültige Zahl sein`);
    return { valid: false, errors, warnings };
  }
  
  if (amount < min) {
    errors.push(`${fieldName} muss mindestens ${min} sein`);
  }
  
  if (amount > max) {
    errors.push(`${fieldName} darf maximal ${max} sein`);
  }
  
  return { valid: errors.length === 0, errors, warnings };
}

/**
 * Validate a fixed price
 */
export function validateFixedPrice(
  price: number | null | undefined,
  required: boolean = true
): ValidationResult {
  return validateAmount(price, {
    required,
    min: 0,
    fieldName: 'Festpreis'
  });
}

/**
 * Validate a cap amount
 */
export function validateCapAmount(
  cap: number | null | undefined,
  indicativeAmount?: number | null
): ValidationResult {
  const result = validateAmount(cap, {
    required: true,
    min: 0,
    fieldName: 'Cap-Betrag'
  });
  
  // Cap should be >= indicative amount (warning only)
  if (indicativeAmount !== null && indicativeAmount !== undefined && cap !== null && cap !== undefined) {
    if (cap < indicativeAmount) {
      result.warnings.push('Cap-Betrag liegt unter dem indikativen Betrag');
    }
  }
  
  return result;
}

/**
 * Validate an indicative amount
 */
export function validateIndicativeAmount(
  amount: number | null | undefined,
  capAmount?: number | null
): ValidationResult {
  const result = validateAmount(amount, {
    required: false,
    min: 0,
    fieldName: 'Indikativer Betrag'
  });
  
  // Warning if indicative exceeds cap
  if (capAmount !== null && capAmount !== undefined && amount !== null && amount !== undefined) {
    if (amount > capAmount) {
      result.warnings.push('Indikativer Betrag übersteigt den Cap-Betrag');
    }
  }
  
  return result;
}

// ============= HOURLY RATE VALIDATORS =============

/**
 * Validate an hourly rate
 */
export function validateHourlyRate(
  rate: number | null | undefined,
  options: {
    role?: string;
    minRate?: number;
    maxRate?: number;
    rateCardRate?: number;
  } = {}
): RateValidation {
  const { role = 'Rolle', minRate = 0, maxRate = 2000, rateCardRate } = options;
  
  if (rate === null || rate === undefined) {
    return { valid: true }; // Optional by default
  }
  
  if (isNaN(rate) || rate < minRate) {
    return {
      valid: false,
      message: `${role}: Stundensatz muss mindestens ${minRate}€ sein`
    };
  }
  
  if (rate > maxRate) {
    return {
      valid: false,
      message: `${role}: Stundensatz erscheint ungewöhnlich hoch (>${maxRate}€)`
    };
  }
  
  // Compare with rate card if available
  if (rateCardRate !== undefined && rate > rateCardRate) {
    return {
      valid: true, // Still valid, just a warning
      message: `${role}: Überschreitet Rate-Card-Satz um ${((rate - rateCardRate) / rateCardRate * 100).toFixed(0)}%`,
      suggestedRate: rateCardRate
    };
  }
  
  return { valid: true };
}

/**
 * Validate a complete rate matrix
 */
export function validateRateMatrix(
  rates: Record<string, number> | null | undefined,
  rateCardRates?: Record<string, number>
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  if (!rates || Object.keys(rates).length === 0) {
    return { valid: true, errors, warnings }; // Empty is valid
  }
  
  for (const [role, rate] of Object.entries(rates)) {
    const rateCardRate = rateCardRates?.[role];
    const result = validateHourlyRate(rate, { role, rateCardRate });
    
    if (!result.valid && result.message) {
      errors.push(result.message);
    } else if (result.message) {
      warnings.push(result.message);
    }
  }
  
  return { valid: errors.length === 0, errors, warnings };
}

// ============= WORK PACKAGE VALIDATORS =============

/**
 * Validate pricing for a work package based on its type
 */
export function validateWorkPackagePricing(wp: WorkPackagePricing): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  switch (wp.pricing_type) {
    case 'festpreis': {
      const priceResult = validateFixedPrice(wp.fixed_price, true);
      errors.push(...priceResult.errors);
      warnings.push(...priceResult.warnings);
      break;
    }
    
    case 'cap': {
      const capResult = validateCapAmount(wp.cap_amount, wp.indicative_amount);
      errors.push(...capResult.errors);
      warnings.push(...capResult.warnings);
      
      const indicResult = validateIndicativeAmount(wp.indicative_amount, wp.cap_amount);
      warnings.push(...indicResult.warnings);
      break;
    }
    
    case 'aufwand': {
      const rateResult = validateRateMatrix(wp.hourly_rates);
      errors.push(...rateResult.errors);
      warnings.push(...rateResult.warnings);
      
      // Hours estimate is optional but useful
      if (!wp.hours_estimate && wp.hourly_rates && Object.keys(wp.hourly_rates).length > 0) {
        warnings.push('Keine Stundenabschätzung angegeben');
      }
      break;
    }
    
    default:
      errors.push(`Unbekannter Preistyp: ${wp.pricing_type}`);
  }
  
  return { valid: errors.length === 0, errors, warnings };
}

/**
 * Validate all work packages in a proposal
 */
export function validateProposalPricing(
  workPackages: WorkPackagePricing[]
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  for (const wp of workPackages) {
    const result = validateWorkPackagePricing(wp);
    
    // Prefix errors with work package ID
    for (const error of result.errors) {
      errors.push(`[${wp.id}] ${error}`);
    }
    for (const warning of result.warnings) {
      warnings.push(`[${wp.id}] ${warning}`);
    }
  }
  
  return { valid: errors.length === 0, errors, warnings };
}

// ============= BUDGET VALIDATORS =============

/**
 * Validate total against budget
 */
export function validateAgainstBudget(
  totalAmount: number,
  budgetAmount: number
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  if (totalAmount > budgetAmount) {
    errors.push(`Gesamtbetrag (${totalAmount.toLocaleString('de-DE')}€) übersteigt Budget (${budgetAmount.toLocaleString('de-DE')}€)`);
  } else if (totalAmount > budgetAmount * 0.9) {
    warnings.push(`Gesamtbetrag nutzt >90% des Budgets`);
  }
  
  return { valid: errors.length === 0, errors, warnings };
}
