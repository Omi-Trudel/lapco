/**
 * API Layer: Pricing
 * 
 * This module provides the API boundary for pricing-related operations.
 * UI components must only import from this layer, never directly from domain services.
 * 
 * Note: Most pricing functions are pure calculations that don't require context.
 * Context is still accepted for consistency and future audit/logging needs.
 */

import * as PricingDomain from '@/domain/pricing';
import { isSuccess } from '@/types/result';
import { PricingDataBridge } from '@/services/PricingDataBridge';
import type { AppContext, PartialContext } from '@/types/context';

// ============================================================================
// Types
// ============================================================================

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}

export interface CalculateTBVParams {
  workPackages: PricingDomain.WorkPackagePricing[];
}

export interface CalculateBlendedRateParams {
  rates: Record<string, number>;
  hours: Record<string, number>;
}

export interface CalculateEstimatedTotalParams {
  rateMatrix: Record<string, number>;
  hoursEstimate: number;
}

// ============================================================================
// API Functions
// ============================================================================

/**
 * Calculate Total Bid Value (TBV) for a set of work packages
 */
export function calculateTotalBidValue(
  ctx: AppContext | PartialContext | null,
  params: CalculateTBVParams
): ApiResponse<number> {
  const result = PricingDomain.calculateTBV(params.workPackages);
  
  if (!isSuccess(result)) {
    console.error('[API] calculateTotalBidValue error:', result.error);
    return { data: null, error: result.error.message };
  }
  
  return { data: result.data, error: null };
}

/**
 * Calculate weighted blended hourly rate from multiple seniority levels
 */
export function calculateBlendedHourlyRate(
  ctx: AppContext | PartialContext | null,
  params: CalculateBlendedRateParams
): ApiResponse<number> {
  try {
    const blendedRate = PricingDomain.calculateWeightedBlendedRate(params.rates, params.hours);
    return { data: blendedRate, error: null };
  } catch (error: any) {
    console.error('[API] calculateBlendedHourlyRate error:', error);
    return { data: null, error: error.message || 'Failed to calculate blended rate' };
  }
}

/**
 * Validate a fixed price amount
 */
export function validateFixedPrice(
  ctx: AppContext | PartialContext | null,
  amount: number
): ApiResponse<PricingDomain.ValidationResult> {
  try {
    const result = PricingDomain.validateFixedPrice(amount);
    return { data: result, error: null };
  } catch (error: any) {
    console.error('[API] validateFixedPrice error:', error);
    return { data: null, error: error.message || 'Failed to validate pricing' };
  }
}

/**
 * Validate a cap amount
 */
export function validateCapAmount(
  ctx: AppContext | PartialContext | null,
  amount: number
): ApiResponse<PricingDomain.ValidationResult> {
  try {
    const result = PricingDomain.validateCapAmount(amount);
    return { data: result, error: null };
  } catch (error: any) {
    console.error('[API] validateCapAmount error:', error);
    return { data: null, error: error.message || 'Failed to validate cap amount' };
  }
}

/**
 * Calculate estimated total from rates and hours
 */
export function calculateEstimatedTotal(
  ctx: AppContext | PartialContext | null,
  params: CalculateEstimatedTotalParams
): ApiResponse<number> {
  try {
    const amount = PricingDomain.calculateEstimatedTotal(
      params.rateMatrix,
      params.hoursEstimate
    );
    return { data: amount, error: null };
  } catch (error: any) {
    console.error('[API] calculateEstimatedTotal error:', error);
    return { data: null, error: error.message || 'Failed to calculate estimated total' };
  }
}

/**
 * Calculate indicative total across work packages
 */
export function calculateIndicativeTotal(
  ctx: AppContext | PartialContext | null,
  workPackages: PricingDomain.WorkPackagePricing[]
): ApiResponse<number> {
  try {
    const amount = PricingDomain.calculateIndicativeTotal(workPackages);
    return { data: amount, error: null };
  } catch (error: any) {
    console.error('[API] calculateIndicativeTotal error:', error);
    return { data: null, error: error.message || 'Failed to calculate indicative total' };
  }
}

/**
 * Normalize pricing data from various sources
 */
export function normalizePricingData(
  ctx: AppContext | PartialContext | null,
  rawData: any
): ApiResponse<any> {
  try {
    const normalized = PricingDataBridge.normalizePricingData(rawData);
    return { data: normalized, error: null };
  } catch (error: any) {
    console.error('[API] normalizePricingData error:', error);
    return { data: null, error: error.message || 'Failed to normalize pricing data' };
  }
}

/**
 * Calculate pricing summary for work packages
 */
export function calculatePricingSummary(
  ctx: AppContext | PartialContext | null,
  workPackages: PricingDomain.WorkPackagePricing[]
): ApiResponse<PricingDomain.PricingSummary> {
  try {
    const summary = PricingDomain.calculatePricingSummary(workPackages);
    return { data: summary, error: null };
  } catch (error: any) {
    console.error('[API] calculatePricingSummary error:', error);
    return { data: null, error: error.message || 'Failed to calculate summary' };
  }
}
