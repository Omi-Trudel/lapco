/**
 * Domain Layer: TBV Calculator
 * Dedicated calculator for Total Bid Value - NO UI or DB dependencies
 * 
 * TBV is the benchmark number used as initial starting price for auctions
 */

import { Result, ErrorCode, success, failure, isSuccess } from '@/types/result';
import { calculateTBV, calculatePricingSummary, type WorkPackagePricing } from './pricing.calculations';

// ============= TYPES =============

export interface TBVBreakdown {
  total: number;
  by_type: {
    festpreis: number;
    cap: number;
    indicative: number;
  };
  work_package_count: number;
  complete_count: number;
  incomplete_count: number;
}

export interface BidderTBV {
  bidder_id: string;
  bidder_name: string;
  tbv: number;
  breakdown: TBVBreakdown;
}

export interface TBVComparison {
  lowest: BidderTBV;
  highest: BidderTBV;
  average: number;
  spread: number;
  spreadPercentage: number;
}

// ============= FUNCTIONS =============

/**
 * Calculate TBV with detailed breakdown
 */
export function calculateTBVWithBreakdown(workPackages: WorkPackagePricing[]): Result<TBVBreakdown> {
  const summary = calculatePricingSummary(workPackages);
  
  let completeCount = 0;
  let incompleteCount = 0;
  
  for (const wp of workPackages) {
    const hasValue = 
      (wp.pricing_type === 'festpreis' && wp.fixed_price && wp.fixed_price > 0) ||
      (wp.pricing_type === 'cap' && wp.cap_amount && wp.cap_amount > 0) ||
      (wp.pricing_type === 'aufwand' && wp.indicative_amount && wp.indicative_amount > 0);
    
    if (hasValue) {
      completeCount++;
    } else {
      incompleteCount++;
    }
  }
  
  return success({
    total: summary.total_combined,
    by_type: {
      festpreis: summary.total_fixed,
      cap: summary.total_cap,
      indicative: summary.total_indicative
    },
    work_package_count: workPackages.length,
    complete_count: completeCount,
    incomplete_count: incompleteCount
  });
}

/**
 * Calculate TBV for multiple bidders.
 * FAILS if any bidder has invalid pricing data.
 */
export function calculateBiddersTBV(
  bidders: Array<{
    id: string;
    name: string;
    work_packages: WorkPackagePricing[];
  }>
): Result<BidderTBV[]> {
  const results: BidderTBV[] = [];
  
  for (const bidder of bidders) {
    const tbvResult = calculateTBV(bidder.work_packages);
    if (!isSuccess(tbvResult)) {
      return failure(
        tbvResult.error.code,
        `Fehler bei Bieter '${bidder.name}': ${tbvResult.error.message}`,
        { bidderId: bidder.id, ...tbvResult.error.details }
      );
    }
    
    const breakdownResult = calculateTBVWithBreakdown(bidder.work_packages);
    if (!isSuccess(breakdownResult)) {
      return failure(
        breakdownResult.error.code,
        breakdownResult.error.message,
        breakdownResult.error.details
      );
    }
    
    results.push({
      bidder_id: bidder.id,
      bidder_name: bidder.name,
      tbv: tbvResult.data,
      breakdown: breakdownResult.data
    });
  }
  
  return success(results);
}

/**
 * Get TBV for auction initialization.
 * EXPLICIT about fallback: returns Result with clear indication if fallback was used.
 */
export function getTBVForAuction(
  workPackages: WorkPackagePricing[],
  fallbackAmount: number = 100000
): Result<{ tbv: number; usedFallback: boolean; reason?: string }> {
  const tbvResult = calculateTBV(workPackages);
  
  if (!isSuccess(tbvResult)) {
    // Pricing calculation failed - use fallback but report it
    return success({
      tbv: fallbackAmount,
      usedFallback: true,
      reason: `Preisberechnung fehlgeschlagen: ${tbvResult.error.message}`
    });
  }
  
  if (tbvResult.data <= 0) {
    // No pricing data - use fallback but report it
    return success({
      tbv: fallbackAmount,
      usedFallback: true,
      reason: 'Keine Preisdaten vorhanden'
    });
  }
  
  return success({
    tbv: tbvResult.data,
    usedFallback: false
  });
}

/**
 * Compare TBV between bidders.
 * FAILS EXPLICITLY if no bidders provided - no silent empty result.
 */
export function compareBiddersTBV(bidders: BidderTBV[]): Result<TBVComparison> {
  // Fail fast: require at least one bidder
  if (bidders.length === 0) {
    return failure(
      ErrorCode.VALIDATION_FAILED,
      'Mindestens ein Bieter erforderlich für Vergleich',
      { bidderCount: 0 }
    );
  }
  
  const sorted = [...bidders].sort((a, b) => a.tbv - b.tbv);
  const lowest = sorted[0];
  const highest = sorted[sorted.length - 1];
  const average = bidders.reduce((sum, b) => sum + b.tbv, 0) / bidders.length;
  const spread = highest.tbv - lowest.tbv;
  const spreadPercentage = lowest.tbv > 0 ? (spread / lowest.tbv) * 100 : 0;
  
  return success({
    lowest,
    highest,
    average,
    spread,
    spreadPercentage
  });
}

/**
 * Calculate potential savings if lowest TBV is selected.
 * FAILS if comparison cannot be made (e.g., no bidders).
 */
export function calculatePotentialSavings(bidders: BidderTBV[]): Result<{
  amount: number;
  percentage: number;
  baselineDescription: string;
}> {
  const comparisonResult = compareBiddersTBV(bidders);
  
  if (!isSuccess(comparisonResult)) {
    return failure(
      comparisonResult.error.code,
      comparisonResult.error.message,
      comparisonResult.error.details
    );
  }
  
  const comparison = comparisonResult.data;
  
  return success({
    amount: comparison.spread,
    percentage: comparison.spreadPercentage,
    baselineDescription: `vs. höchstes Angebot (${comparison.highest.bidder_name})`
  });
}
