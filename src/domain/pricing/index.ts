/**
 * Domain Layer: Pricing
 * Re-exports all pricing domain functions
 */

// Pricing calculations
export {
  DEFAULT_ROLE_WEIGHTS,
  calculateWeightedBlendedRate,
  calculateAverageRate,
  calculateEstimatedTotal,
  calculateWorkPackageTotal,
  calculateFestpreisTotal,
  calculateCapTotal,
  calculateIndicativeTotal,
  calculateTBV,
  calculatePricingSummary,
  calculateComparisonValue,
  calculateProposalSavings,
  calculateProposalDelta,
  compareRateToRateCard,
  calculateRateDeviation,
  isPricingComplete,
  calculateProposalCompleteness,
  type WorkPackagePricing,
  type RateCardEntry,
  type PricingSummary
} from './pricing.calculations';

// Pricing validators
export {
  validateAmount,
  validateFixedPrice,
  validateCapAmount,
  validateIndicativeAmount,
  validateHourlyRate,
  validateRateMatrix,
  validateWorkPackagePricing,
  validateProposalPricing,
  validateAgainstBudget,
  type ValidationResult,
  type RateValidation
} from './pricing.validators';

// TBV calculator
export {
  calculateTBVWithBreakdown,
  calculateBiddersTBV,
  getTBVForAuction,
  compareBiddersTBV,
  calculatePotentialSavings,
  type TBVBreakdown,
  type BidderTBV
} from './tbv.calculator';
