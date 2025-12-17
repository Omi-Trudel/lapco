/**
 * Domain Layer: Auctions
 * 
 * Complete auction domain engine - fully standalone, no UI dependencies.
 * 
 * This module exports:
 * - auction.types.ts: All type definitions for auction state, actions, events
 * - auction.engine.ts: Core state machine and action processing
 * - auction.rules.ts: Business rules and validation
 * - auction.state-machine.ts: Phase transition logic
 * - auction.display.ts: Display formatting (colors, labels)
 */

// ============================================================================
// Types (Core auction contract)
// ============================================================================
export type {
  // Core state types
  AuctionPhase,
  AuctionConfig,
  AuctionTiming,
  AuctionState,
  BidderState,
  Bid,
  BidAttempt,
  
  // Actions
  AuctionAction,
  
  // Validation results
  ActionValidation,
  BidValidation,
  AllowedActions,
  BidderAllowedActions,
  
  // Engine outputs
  TimingInfo,
  AuctionEngineOutput,
  BidResult,
  
  // Events
  AuctionEvent,
  
  // Comparison
  BidderRanking,
  AuctionSummary,
  
  // Context
  AuctionContext
} from './auction.types';

// ============================================================================
// Engine (Core state machine)
// ============================================================================
export {
  // Timing calculations
  calculateRemainingSeconds,
  isInAntiSnipingWindow,
  calculateExtendedEndTime,
  formatTimeRemaining,
  calculateProgress,
  
  // Phase transitions
  canTransitionTo,
  isTerminalPhase,
  
  // Admin action validation
  validateStartAuction,
  validatePauseAuction,
  validateResumeAuction,
  validateCancelAuction,
  validateEndAuction,
  computeAllowedActions,
  
  // Bid validation
  validateBid,
  computeBidderAllowedActions,
  
  // State processing
  processBid,
  processAction,
  
  // Main engine functions
  computeAuctionOutput,
  computeBidderOutput
} from './auction.engine';

// ============================================================================
// Rules (Business logic - maintained for backwards compatibility)
// ============================================================================
export {
  isAuctionActive,
  isAuctionInLobby,
  isAuctionEnded,
  canAcceptBids,
  getAllowedPhaseTransitions,
  canTransitionToPhase,
  calculateRemainingTime,
  calculateSuggestedBid,
  calculateMinimumBid,
  validateBidAmount,
  canBidderPlaceBid,
  determineWinner,
  calculateAuctionSavings,
  getBidderRank,
  shouldTriggerAntiSniping,
  type AuctionState as LegacyAuctionState,
  type BidderState as LegacyBidderState,
  type BidInput,
  type BidValidationResult
} from './auction.rules';

// ============================================================================
// State Machine (Phase logic - maintained for backwards compatibility)
// ============================================================================
export {
  getPhaseConfig,
  getPhaseLabel,
  getAllowedTransitions,
  validatePhaseTransition,
  determineNextPhase,
  createTransitionRecord,
  canStartAuction,
  canPauseAuction,
  canResumeAuction,
  canCancelAuction,
  type PhaseTransition,
  type PhaseValidation
} from './auction.state-machine';

// ============================================================================
// Guards (Explicit state validation)
// ============================================================================
export {
  assertAuctionIsActive,
  assertAuctionInLobby,
  assertAuctionNotTerminal,
  assertValidPhaseTransition,
  assertTimeRemaining,
  assertAuctionNotStarted,
  assertBidderConnected,
  assertBidderBelongsToAuction,
  assertBidPositive,
  assertBidLowerThanCurrent,
  assertBidRespectsDecrement,
  assertBidAboveReserve,
  assertCanPlaceBid,
  assertCanStartAuction,
  assertCanPauseAuction,
  assertCanResumeAuction
} from './auction.guards';

// ============================================================================
// Display (UI formatting helpers)
// ============================================================================
export {
  getParticipantStatusColor,
  getParticipantStatusLabel,
  getParticipantStatusConfig,
  getActivityTypeConfig,
  getPhaseDisplayConfig,
  formatSecondsToHMS,
  formatTimeWithHours,
  type ParticipantStatus,
  type ActivityType,
  type ParticipantStatusConfig,
  type PhaseDisplayConfig
} from './auction.display';
