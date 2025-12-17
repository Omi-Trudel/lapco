/**
 * Domain Layer: Auctions
 * Re-exports all auction domain functions
 */

// Auction rules
export {
  isAuctionActive,
  isAuctionInLobby,
  isAuctionEnded,
  canAcceptBids,
  getAllowedPhaseTransitions,
  canTransitionToPhase,
  calculateRemainingTime,
  isInAntiSnipingWindow,
  calculateExtendedEndTime,
  shouldTriggerAntiSniping,
  calculateSuggestedBid,
  calculateMinimumBid,
  validateBidAmount,
  canBidderPlaceBid,
  determineWinner,
  calculateAuctionSavings,
  getBidderRank,
  type AuctionState,
  type BidderState,
  type BidInput,
  type BidValidationResult
} from './auction.rules';

// Auction state machine
export {
  getPhaseConfig,
  getPhaseLabel,
  isTerminalPhase,
  getAllowedTransitions,
  validatePhaseTransition,
  determineNextPhase,
  createTransitionRecord,
  canStartAuction,
  canPauseAuction,
  canResumeAuction,
  canCancelAuction,
  type AuctionPhase,
  type PhaseTransition,
  type PhaseValidation
} from './auction.state-machine';

// Auction display configuration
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
