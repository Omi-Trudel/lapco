/**
 * API Layer - Main Index
 * 
 * This is the single entry point for all API operations.
 * UI components should import from this module or specific API modules.
 * 
 * Architecture:
 * UI Components → API Layer → Domain Services → Data Layer
 * 
 * Rules:
 * - API modules may import domain services
 * - Domain services must NOT import API modules
 * - UI must NOT import domain services directly
 * - All API functions receive AppContext as first parameter
 */

// ============================================================================
// Context Types (re-exported for convenience)
// ============================================================================
export type { 
  AppContext, 
  PartialContext, 
  ExternalContext,
  AnyContext 
} from '@/types/context';

export { 
  isFullContext, 
  isExternalContext,
  createContext,
  createAnonymousContext 
} from '@/types/context';

// ============================================================================
// Mandates API
// ============================================================================
export {
  fetchMandates,
  createMandate,
  updateMandate,
  deleteMandate,
  toggleMandateStatus,
  detectMatterTypeFromTitle,
  type MandateListParams,
  type CreateMandateParams,
  type UpdateMandateParams,
  type DeleteMandateParams,
  type ToggleMandateStatusParams
} from './mandates.api';

// ============================================================================
// RFPs API
// ============================================================================
export {
  fetchProposalsForRFP,
  fetchRFPsWithProposalStatus,
  fetchMarketBenchmarks,
  type FetchProposalsParams,
  type FetchBenchmarksParams,
  type ProposalComparison,
  type MarketBenchmark
} from './rfps.api';

// ============================================================================
// Budgets API
// ============================================================================
export {
  createAnnualBudget,
  fetchAnnualBudgets,
  updateAnnualBudget,
  approveAnnualBudget,
  createAllocation,
  fetchAllocations,
  updateAllocation,
  deleteAllocation,
  requestAdjustment,
  fetchBudgetSummary,
  fetchBurnRateData,
  type FetchBudgetsParams,
  type FetchAllocationsParams,
  type UpdateBudgetParams,
  type UpdateAllocationParams,
  type DeleteAllocationParams,
  type FetchBurnRateParams,
  type FetchSummaryParams,
  type AnnualBudget,
  type BudgetAllocation,
  type BudgetAdjustment,
  type BudgetSummary,
  type CreateBudgetParams,
  type CreateAllocationParams,
  type CreateAdjustmentParams
} from './budgets.api';

// ============================================================================
// Auctions API
// ============================================================================
export {
  // Engine functions (pure logic)
  computeAuctionState,
  computeBidderState,
  validateBidAttempt,
  calculateTimingInfo,
  
  // Data operations (side effects)
  createAuctionFromRFP,
  fetchAuctionAccessTokens,
  fetchLobbyActivities,
  sendAuctionInvitations,
  placeBid,
  trackLobbyActivity,
  updateAuctionPhase,
  updateBidderConnection,
  
  // Param types
  type CreateAuctionParams,
  type FetchAccessTokensParams,
  type FetchLobbyActivitiesParams,
  type SendInvitationsParams,
  type PlaceBidParams,
  type TrackLobbyActivityParams,
  type ComputeAuctionStateParams,
  type ComputeBidderStateParams,
  type ValidateBidParams,
  
  // Data types
  type RFPAuctionConfig,
  type AuctionAccessToken,
  type LobbyActivity,
  
  // Engine types (re-exported for UI convenience)
  type AuctionState,
  type BidderState,
  type AuctionEngineOutput,
  type BidderAllowedActions,
  type TimingInfo,
  type BidResult
} from './auctions.api';

// ============================================================================
// Pricing API
// ============================================================================
export {
  calculateTotalBidValue,
  calculateBlendedHourlyRate,
  validateFixedPrice,
  validateCapAmount,
  calculateEstimatedTotal,
  calculateIndicativeTotal,
  normalizePricingData,
  calculatePricingSummary,
  type CalculateTBVParams,
  type CalculateBlendedRateParams,
  type CalculateEstimatedTotalParams
} from './pricing.api';

// ============================================================================
// Shared Types
// ============================================================================
export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}
