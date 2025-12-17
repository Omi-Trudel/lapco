/**
 * API Layer: Pricing
 * 
 * This module provides the API boundary for pricing-related operations.
 * UI components must only import from this layer, never directly from domain services.
 */

import * as PricingDomain from '@/domain/pricing';
import { PricingDataBridge } from '@/services/PricingDataBridge';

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

export interface ValidatePricingParams {
  pricingType: string;
  amount: number;
}

// ============================================================================
// API Functions
// ============================================================================

/**
 * Calculate Total Bid Value (TBV) for a set of work packages
 */
export function calculateTotalBidValue(params: CalculateTBVParams): ApiResponse<number> {
  try {
    const tbv = PricingDomain.calculateTBV(params.workPackages);
    return { data: tbv, error: null };
  } catch (error: any) {
    console.error('[API] calculateTotalBidValue error:', error);
    return { data: null, error: error.message || 'Failed to calculate TBV' };
  }
}

/**
 * Calculate weighted blended hourly rate from multiple seniority levels
 */
export function calculateBlendedHourlyRate(params: CalculateBlendedRateParams): ApiResponse<number> {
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
export function validateFixedPrice(amount: number): ApiResponse<PricingDomain.ValidationResult> {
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
export function validateCapAmount(amount: number): ApiResponse<PricingDomain.ValidationResult> {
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
export function calculateEstimatedTotal(params: {
  rateMatrix: Record<string, number>;
  hoursEstimate: number;
}): ApiResponse<number> {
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
export function calculateIndicativeTotal(workPackages: PricingDomain.WorkPackagePricing[]): ApiResponse<number> {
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
export function normalizePricingData(rawData: any): ApiResponse<any> {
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
export function calculatePricingSummary(workPackages: PricingDomain.WorkPackagePricing[]): ApiResponse<PricingDomain.PricingSummary> {
  try {
    const summary = PricingDomain.calculatePricingSummary(workPackages);
    return { data: summary, error: null };
  } catch (error: any) {
    console.error('[API] calculatePricingSummary error:', error);
    return { data: null, error: error.message || 'Failed to calculate summary' };
  }
}
