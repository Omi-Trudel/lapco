/**
 * Domain Layer: TBV Calculator
 * Dedicated calculator for Total Bid Value - NO UI or DB dependencies
 * 
 * TBV is the benchmark number used as initial starting price for auctions
 */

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

// ============= FUNCTIONS =============

/**
 * Calculate TBV with detailed breakdown
 */
export function calculateTBVWithBreakdown(workPackages: WorkPackagePricing[]): TBVBreakdown {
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
  
  return {
    total: summary.total_combined,
    by_type: {
      festpreis: summary.total_fixed,
      cap: summary.total_cap,
      indicative: summary.total_indicative
    },
    work_package_count: workPackages.length,
    complete_count: completeCount,
    incomplete_count: incompleteCount
  };
}

/**
 * Calculate TBV for multiple bidders
 */
export function calculateBiddersTBV(
  bidders: Array<{
    id: string;
    name: string;
    work_packages: WorkPackagePricing[];
  }>
): BidderTBV[] {
  return bidders.map(bidder => ({
    bidder_id: bidder.id,
    bidder_name: bidder.name,
    tbv: calculateTBV(bidder.work_packages),
    breakdown: calculateTBVWithBreakdown(bidder.work_packages)
  }));
}

/**
 * Get TBV or fallback value for auction initialization
 */
export function getTBVForAuction(
  workPackages: WorkPackagePricing[],
  fallbackAmount: number = 100000
): number {
  const tbv = calculateTBV(workPackages);
  return tbv > 0 ? tbv : fallbackAmount;
}

/**
 * Compare TBV between bidders
 */
export function compareBiddersTBV(bidders: BidderTBV[]): {
  lowest: BidderTBV | null;
  highest: BidderTBV | null;
  average: number;
  spread: number;
  spreadPercentage: number;
} {
  if (bidders.length === 0) {
    return {
      lowest: null,
      highest: null,
      average: 0,
      spread: 0,
      spreadPercentage: 0
    };
  }
  
  const sorted = [...bidders].sort((a, b) => a.tbv - b.tbv);
  const lowest = sorted[0];
  const highest = sorted[sorted.length - 1];
  const average = bidders.reduce((sum, b) => sum + b.tbv, 0) / bidders.length;
  const spread = highest.tbv - lowest.tbv;
  const spreadPercentage = lowest.tbv > 0 ? (spread / lowest.tbv) * 100 : 0;
  
  return {
    lowest,
    highest,
    average,
    spread,
    spreadPercentage
  };
}

/**
 * Calculate potential savings if lowest TBV is selected
 */
export function calculatePotentialSavings(bidders: BidderTBV[]): {
  amount: number;
  percentage: number;
  baselineDescription: string;
} {
  const comparison = compareBiddersTBV(bidders);
  
  if (!comparison.lowest || !comparison.highest) {
    return {
      amount: 0,
      percentage: 0,
      baselineDescription: 'Keine Vergleichsdaten'
    };
  }
  
  return {
    amount: comparison.spread,
    percentage: comparison.spreadPercentage,
    baselineDescription: `vs. höchstes Angebot (${comparison.highest.bidder_name})`
  };
}
