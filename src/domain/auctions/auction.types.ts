/**
 * Domain Layer: Auction Types
 * 
 * Complete type definitions for auction state, events, actions, and outputs.
 * All types are serializable and framework-agnostic.
 * 
 * This file serves as the contract for the auction engine.
 */

// ============================================================================
// CORE AUCTION STATE
// ============================================================================

export type AuctionPhase = 'setup' | 'lobby' | 'active' | 'paused' | 'ended' | 'cancelled';

export interface AuctionConfig {
  /** Minimum amount a new bid must be below current lowest */
  minimumBidDecrement: number;
  /** Minutes before end when anti-sniping can trigger */
  antiSnipingWindowMinutes: number;
  /** Minutes to extend when anti-sniping triggers */
  antiSnipingExtensionMinutes: number;
  /** Maximum number of anti-sniping extensions allowed */
  maxExtensions: number;
  /** Reserve price (floor) - bids cannot go below this */
  reservePrice?: number;
  /** Currency code (default: EUR) */
  currency: string;
  /** Minimum number of connected bidders to start */
  minParticipants: number;
  /** Visibility mode for prices */
  visibilityMode: 'full' | 'rank_only' | 'hidden';
}

export interface AuctionTiming {
  /** Scheduled start time (ISO string) */
  scheduledStartTime: string;
  /** Scheduled end time (ISO string) */
  scheduledEndTime: string;
  /** Current end time - may differ from scheduled due to extensions (ISO string) */
  currentEndTime: string;
  /** Number of times the auction has been extended */
  extensionCount: number;
}

export interface AuctionState {
  id: string;
  phase: AuctionPhase;
  config: AuctionConfig;
  timing: AuctionTiming;
  /** Current lowest valid bid amount */
  currentLowestBid: number | null;
  /** ID of the current leading bidder */
  currentLeaderId: string | null;
  /** Number of currently connected bidders */
  connectedBiddersCount: number;
  /** Total number of bids placed */
  totalBidsCount: number;
}

// ============================================================================
// BIDDER STATE
// ============================================================================

export interface BidderState {
  id: string;
  auctionId: string;
  name: string;
  /** Initial price submitted with proposal */
  initialPrice: number;
  /** Whether bidder is currently connected */
  isConnected: boolean;
  /** Connection status string */
  connectionStatus: 'connected' | 'disconnected' | 'connecting' | 'error';
  /** Bidder's current lowest bid */
  currentBid: number | null;
  /** Bidder's current rank (1 = leading) */
  currentRank: number | null;
  /** Last activity timestamp (ISO string) */
  lastActivityAt: string | null;
  /** Visual color assigned to bidder */
  color: string;
}

// ============================================================================
// BID TYPES
// ============================================================================

export interface Bid {
  id: string;
  auctionId: string;
  bidderId: string;
  price: number;
  createdAt: string;
  isValid: boolean;
  note?: string;
  /** Whether this bid triggered an anti-sniping extension */
  triggeredExtension: boolean;
  /** Time remaining when bid was placed (seconds) */
  timeRemainingAtBid: number;
}

export interface BidAttempt {
  auctionId: string;
  bidderId: string;
  price: number;
  note?: string;
  /** Timestamp when bid is being attempted (ISO string) */
  timestamp: string;
}

// ============================================================================
// ENGINE ACTIONS (Inputs to the engine)
// ============================================================================

export type AuctionAction =
  | { type: 'TICK'; timestamp: string }
  | { type: 'START_AUCTION'; timestamp: string }
  | { type: 'PAUSE_AUCTION'; timestamp: string; reason?: string }
  | { type: 'RESUME_AUCTION'; timestamp: string }
  | { type: 'CANCEL_AUCTION'; timestamp: string; reason?: string }
  | { type: 'END_AUCTION'; timestamp: string }
  | { type: 'PLACE_BID'; bid: BidAttempt }
  | { type: 'BIDDER_CONNECT'; bidderId: string; timestamp: string }
  | { type: 'BIDDER_DISCONNECT'; bidderId: string; timestamp: string }
  | { type: 'EXTEND_AUCTION'; extensionMinutes: number; timestamp: string };

// ============================================================================
// ENGINE OUTPUTS
// ============================================================================

export interface ActionValidation {
  allowed: boolean;
  reason?: string;
}

export interface BidValidation extends ActionValidation {
  suggestedPrice?: number;
  minimumAllowedPrice?: number;
}

export interface AllowedActions {
  /** Can the auction be started? */
  canStart: ActionValidation;
  /** Can the auction be paused? */
  canPause: ActionValidation;
  /** Can the auction be resumed from pause? */
  canResume: ActionValidation;
  /** Can the auction be cancelled? */
  canCancel: ActionValidation;
  /** Can the auction be ended manually? */
  canEnd: ActionValidation;
}

export interface BidderAllowedActions {
  /** Can this bidder place a bid? */
  canBid: ActionValidation;
  /** Suggested bid amount */
  suggestedBidAmount: number | null;
  /** Minimum allowed bid amount */
  minimumBidAmount: number | null;
}

export interface TimingInfo {
  /** Seconds remaining until auction ends */
  remainingSeconds: number;
  /** Whether auction is in anti-sniping window */
  inAntiSnipingWindow: boolean;
  /** Whether anti-sniping can still trigger */
  canExtend: boolean;
  /** Formatted time string (HH:MM:SS) */
  formattedTimeRemaining: string;
  /** Progress percentage (0-100) */
  progressPercentage: number;
}

export interface AuctionEngineOutput {
  /** Current auction state */
  state: AuctionState;
  /** Current timing information */
  timing: TimingInfo;
  /** Allowed admin actions */
  allowedActions: AllowedActions;
  /** Next phase the auction will transition to (if any) */
  pendingPhaseTransition: AuctionPhase | null;
  /** Whether the auction has ended */
  isEnded: boolean;
  /** Whether the auction is actively accepting bids */
  isAcceptingBids: boolean;
}

export interface BidResult {
  success: boolean;
  bid?: Bid;
  newState?: Partial<AuctionState>;
  extended: boolean;
  newEndTime?: string;
  message?: string;
}

// ============================================================================
// EVENTS (Outputs from engine for logging/audit)
// ============================================================================

export type AuctionEvent =
  | { type: 'AUCTION_STARTED'; timestamp: string; auctionId: string }
  | { type: 'AUCTION_PAUSED'; timestamp: string; auctionId: string; reason?: string }
  | { type: 'AUCTION_RESUMED'; timestamp: string; auctionId: string }
  | { type: 'AUCTION_ENDED'; timestamp: string; auctionId: string; winnerId?: string; finalPrice?: number }
  | { type: 'AUCTION_CANCELLED'; timestamp: string; auctionId: string; reason?: string }
  | { type: 'AUCTION_EXTENDED'; timestamp: string; auctionId: string; newEndTime: string; extensionNumber: number }
  | { type: 'BID_PLACED'; timestamp: string; auctionId: string; bidderId: string; price: number; isLeading: boolean }
  | { type: 'BID_REJECTED'; timestamp: string; auctionId: string; bidderId: string; price: number; reason: string }
  | { type: 'BIDDER_CONNECTED'; timestamp: string; auctionId: string; bidderId: string }
  | { type: 'BIDDER_DISCONNECTED'; timestamp: string; auctionId: string; bidderId: string }
  | { type: 'PHASE_CHANGED'; timestamp: string; auctionId: string; from: AuctionPhase; to: AuctionPhase };

// ============================================================================
// COMPARISON & RANKING
// ============================================================================

export interface BidderRanking {
  bidderId: string;
  rank: number;
  lowestBid: number;
  bidCount: number;
  lastBidAt: string;
}

export interface AuctionSummary {
  auctionId: string;
  winnerId: string | null;
  winnerName: string | null;
  finalPrice: number | null;
  startingPrice: number;
  savingsAmount: number;
  savingsPercentage: number;
  totalBids: number;
  extensionCount: number;
  duration: {
    scheduled: number; // minutes
    actual: number; // minutes
  };
}

// ============================================================================
// CONTEXT
// ============================================================================

export interface AuctionContext {
  /** Current server timestamp (ISO string) - passed explicitly, never read from clock */
  currentTimestamp: string;
  /** User ID of the person performing the action */
  userId?: string;
  /** Whether the user is an admin */
  isAdmin: boolean;
  /** Bidder ID if the user is a bidder */
  bidderId?: string;
}
