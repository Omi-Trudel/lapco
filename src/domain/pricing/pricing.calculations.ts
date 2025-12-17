/**
 * Domain Layer: Pricing Calculations
 * Pure business logic for pricing - NO UI or DB dependencies
 * 
 * Consolidates logic from:
 * - src/lib/proposalCalculations.ts
 * - Various pricing calculation functions
 */

import { Result, ErrorCode, success, failure } from '@/types/result';

// ============= TYPES =============

export type PricingType = 'festpreis' | 'aufwand' | 'cap';

export interface WorkPackagePricing {
  id: string;
  pricing_type: 'festpreis' | 'aufwand' | 'cap';
  fixed_price?: number | null;
  cap_amount?: number | null;
  indicative_amount?: number | null;
  hourly_rates?: Record<string, number>;
  hours_estimate?: number;
}

export interface RateCardEntry {
  role: string;
  hourly_rate: number;
  weight?: number;
}

export interface PricingSummary {
  total_fixed: number;
  total_cap: number;
  total_indicative: number;
  total_combined: number;
  blended_rate: number | null;
  work_package_count: number;
}

// ============= ROLE WEIGHT CONFIGURATION =============

/**
 * Default role weights for blended rate calculation
 * Based on typical legal matter team composition
 */
export const DEFAULT_ROLE_WEIGHTS: Record<string, number> = {
  'Equity Partner': 0.10,
  'Partner': 0.20,
  'Associate 9': 0.30,
  'Associate 8': 0.20,
  'Associate 7': 0.10,
  'Associate 6': 0.05,
  'Associate 5': 0.025,
  'Associate 4': 0.015,
  'Associate 3': 0.01,
  'Associate 2': 0.005,
  'Associate 1': 0.005
};

// ============= BASIC CALCULATIONS =============

/**
 * Calculate weighted blended rate from a rate matrix
 */
export function calculateWeightedBlendedRate(
  rateMatrix: Record<string, number>,
  weights: Record<string, number> = DEFAULT_ROLE_WEIGHTS
): number {
  let weightedSum = 0;
  let totalWeight = 0;
  
  for (const [role, rate] of Object.entries(rateMatrix)) {
    const weight = weights[role] || 0;
    if (weight > 0 && rate > 0) {
      weightedSum += rate * weight;
      totalWeight += weight;
    }
  }
  
  return totalWeight > 0 ? weightedSum / totalWeight : 0;
}

/**
 * Calculate simple average rate
 */
export function calculateAverageRate(rateMatrix: Record<string, number>): number {
  const rates = Object.values(rateMatrix).filter(r => r > 0);
  if (rates.length === 0) return 0;
  return rates.reduce((sum, rate) => sum + rate, 0) / rates.length;
}

/**
 * Calculate estimated total from hourly rates and hours
 */
export function calculateEstimatedTotal(
  rateMatrix: Record<string, number>,
  hoursEstimate: number,
  weights: Record<string, number> = DEFAULT_ROLE_WEIGHTS
): number {
  const blendedRate = calculateWeightedBlendedRate(rateMatrix, weights);
  return blendedRate * hoursEstimate;
}

// ============= WORK PACKAGE PRICING =============

const VALID_PRICING_TYPES: readonly PricingType[] = ['festpreis', 'aufwand', 'cap'] as const;

/**
 * Validate that a pricing type is known
 */
export function isValidPricingType(type: string): type is PricingType {
  return VALID_PRICING_TYPES.includes(type as PricingType);
}

/**
 * Calculate total for a single work package based on its pricing type.
 * FAILS EXPLICITLY for unknown pricing types - no silent defaults.
 */
export function calculateWorkPackageTotal(wp: WorkPackagePricing): Result<number> {
  // Fail fast: reject unknown pricing types
  if (!isValidPricingType(wp.pricing_type)) {
    return failure(
      ErrorCode.VALIDATION_FAILED,
      `Unbekannter Preistyp: '${wp.pricing_type}'`,
      { workPackageId: wp.id, invalidType: wp.pricing_type, validTypes: VALID_PRICING_TYPES }
    );
  }

  switch (wp.pricing_type) {
    case 'festpreis':
      return success(wp.fixed_price || 0);
      
    case 'cap':
      // For cap, use indicative amount as estimate, capped at cap_amount
      const indicative = wp.indicative_amount || 0;
      const cap = wp.cap_amount || Infinity;
      return success(Math.min(indicative, cap));
      
    case 'aufwand':
      if (wp.hourly_rates && wp.hours_estimate) {
        return success(calculateEstimatedTotal(wp.hourly_rates, wp.hours_estimate));
      }
      return success(wp.indicative_amount || 0);
  }
}

/**
 * Calculate total Festpreis amount across work packages
 */
export function calculateFestpreisTotal(workPackages: WorkPackagePricing[]): number {
  return workPackages
    .filter(wp => wp.pricing_type === 'festpreis')
    .reduce((sum, wp) => sum + (wp.fixed_price || 0), 0);
}

/**
 * Calculate total Cap amount across work packages
 */
export function calculateCapTotal(workPackages: WorkPackagePricing[]): number {
  return workPackages
    .filter(wp => wp.pricing_type === 'cap')
    .reduce((sum, wp) => sum + (wp.cap_amount || 0), 0);
}

/**
 * Calculate total Indicative amount across work packages
 */
export function calculateIndicativeTotal(workPackages: WorkPackagePricing[]): number {
  return workPackages
    .filter(wp => wp.pricing_type === 'aufwand')
    .reduce((sum, wp) => sum + (wp.indicative_amount || 0), 0);
}

/**
 * Calculate TBV (Total Bid Value) for an RFP response
 * TBV = Sum of all fixed fees + indicative totals + caps
 * FAILS if any work package has invalid pricing type
 */
export function calculateTBV(workPackages: WorkPackagePricing[]): Result<number> {
  let total = 0;
  
  for (const wp of workPackages) {
    const result = calculateWorkPackageTotal(wp);
    if (!result.success) {
      return result; // Propagate first error
    }
    total += result.data;
  }
  
  return success(total);
}

/**
 * Get complete pricing summary for a set of work packages
 */
export function calculatePricingSummary(workPackages: WorkPackagePricing[]): PricingSummary {
  const totalFixed = calculateFestpreisTotal(workPackages);
  const totalCap = calculateCapTotal(workPackages);
  const totalIndicative = calculateIndicativeTotal(workPackages);
  
  // Collect all hourly rates for blended rate
  const allRates: Record<string, number[]> = {};
  for (const wp of workPackages) {
    if (wp.hourly_rates) {
      for (const [role, rate] of Object.entries(wp.hourly_rates)) {
        if (!allRates[role]) allRates[role] = [];
        allRates[role].push(rate);
      }
    }
  }
  
  // Average rates per role
  const averagedRates: Record<string, number> = {};
  for (const [role, rates] of Object.entries(allRates)) {
    averagedRates[role] = rates.reduce((sum, r) => sum + r, 0) / rates.length;
  }
  
  const blendedRate = Object.keys(averagedRates).length > 0 
    ? calculateWeightedBlendedRate(averagedRates)
    : null;
  
  return {
    total_fixed: totalFixed,
    total_cap: totalCap,
    total_indicative: totalIndicative,
    total_combined: totalFixed + totalCap + totalIndicative,
    blended_rate: blendedRate,
    work_package_count: workPackages.length
  };
}

// ============= COMPARISON CALCULATIONS =============

/**
 * Calculate comparison value for a proposal (only comparison-relevant items)
 */
export function calculateComparisonValue(
  items: Array<{ comparison_relevant: boolean; price: number | null }>
): number | null {
  const relevantItems = items.filter(item => item.comparison_relevant && item.price !== null);
  
  if (relevantItems.length === 0) return null;
  
  return relevantItems.reduce((sum, item) => sum + (item.price || 0), 0);
}

/**
 * Calculate savings between two proposals
 */
export function calculateProposalSavings(
  higherProposal: number,
  lowerProposal: number
): { absolute: number; percentage: number } {
  const absolute = Math.max(0, higherProposal - lowerProposal);
  const percentage = higherProposal > 0 
    ? (absolute / higherProposal) * 100 
    : 0;
    
  return { absolute, percentage };
}

/**
 * Calculate delta between min and max proposal values
 */
export function calculateProposalDelta(
  values: number[]
): { min: number; max: number; absolute: number; percentage: number } | null {
  if (values.length === 0) return null;
  
  const min = Math.min(...values);
  const max = Math.max(...values);
  const absolute = max - min;
  const percentage = min > 0 ? (absolute / min) * 100 : 0;
  
  return { min, max, absolute, percentage };
}

// ============= RATE CARD COMPLIANCE =============

/**
 * Compare bid rate against rate card
 */
export function compareRateToRateCard(
  bidRate: number,
  rateCardRate: number
): 'exact' | 'under' | 'over' {
  if (bidRate === rateCardRate) return 'exact';
  if (bidRate < rateCardRate) return 'under';
  return 'over';
}

/**
 * Calculate rate card deviation
 */
export function calculateRateDeviation(
  bidRate: number,
  rateCardRate: number
): { absolute: number; percentage: number } {
  const absolute = bidRate - rateCardRate;
  const percentage = rateCardRate > 0 
    ? (absolute / rateCardRate) * 100 
    : 0;
    
  return { absolute, percentage };
}

// ============= COMPLETENESS CHECK =============

/**
 * Check pricing completeness for a work package
 */
export function isPricingComplete(wp: WorkPackagePricing): boolean {
  switch (wp.pricing_type) {
    case 'festpreis':
      return wp.fixed_price !== null && wp.fixed_price !== undefined && wp.fixed_price > 0;
      
    case 'cap':
      return wp.cap_amount !== null && wp.cap_amount !== undefined && wp.cap_amount > 0;
      
    case 'aufwand':
      const hasRates = wp.hourly_rates && Object.keys(wp.hourly_rates).length > 0;
      const hasIndicative = wp.indicative_amount !== null && wp.indicative_amount !== undefined;
      return !!(hasRates || hasIndicative);
      
    default:
      return false;
  }
}

/**
 * Calculate overall proposal completeness
 */
export function calculateProposalCompleteness(
  workPackages: WorkPackagePricing[]
): { complete: number; total: number; percentage: number; status: 'complete' | 'incomplete' | 'missing' } {
  const total = workPackages.length;
  const complete = workPackages.filter(isPricingComplete).length;
  const percentage = total > 0 ? (complete / total) * 100 : 0;
  
  let status: 'complete' | 'incomplete' | 'missing';
  if (percentage === 100) status = 'complete';
  else if (percentage > 50) status = 'incomplete';
  else status = 'missing';
  
  return { complete, total, percentage, status };
}
