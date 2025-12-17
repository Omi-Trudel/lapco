/**
 * Domain Layer: Auction Engine
 * 
 * Pure, deterministic auction state machine.
 * 
 * This engine:
 * - Accepts current state, timestamp, and action
 * - Returns next state and allowed actions
 * - Performs NO side effects (no setTimeout, no DB, no UI)
 * - All time is passed explicitly as timestamps
 * 
 * This design allows the engine to run anywhere:
 * - Browser (current)
 * - Edge function
 * - Backend server
 * - Event-driven system
 */

import type {
  AuctionState,
  AuctionPhase,
  AuctionAction,
  AuctionEngineOutput,
  AllowedActions,
  ActionValidation,
  BidderAllowedActions,
  BidderState,
  BidAttempt,
  BidResult,
  BidValidation,
  TimingInfo,
  AuctionEvent,
  AuctionContext,
  AuctionConfig,
  Bid
} from './auction.types';

// ============================================================================
// TIMING CALCULATIONS (Pure functions)
// ============================================================================

/**
 * Calculate remaining time in seconds given current timestamp and end time
 */
export function calculateRemainingSeconds(currentTimestamp: string, endTime: string): number {
  const current = new Date(currentTimestamp).getTime();
  const end = new Date(endTime).getTime();
  return Math.max(0, Math.floor((end - current) / 1000));
}

/**
 * Check if we're in the anti-sniping window
 */
export function isInAntiSnipingWindow(
  remainingSeconds: number,
  antiSnipingWindowMinutes: number
): boolean {
  const windowSeconds = antiSnipingWindowMinutes * 60;
  return remainingSeconds > 0 && remainingSeconds <= windowSeconds;
}

/**
 * Calculate new end time after extension
 */
export function calculateExtendedEndTime(
  currentEndTime: string,
  extensionMinutes: number
): string {
  const current = new Date(currentEndTime);
  const extended = new Date(current.getTime() + extensionMinutes * 60 * 1000);
  return extended.toISOString();
}

/**
 * Format seconds to HH:MM:SS
 */
export function formatTimeRemaining(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  
  if (hours > 0) {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Calculate progress percentage
 */
export function calculateProgress(
  currentTimestamp: string,
  startTime: string,
  endTime: string
): number {
  const start = new Date(startTime).getTime();
  const end = new Date(endTime).getTime();
  const current = new Date(currentTimestamp).getTime();
  
  if (current <= start) return 0;
  if (current >= end) return 100;
  
  return Math.round(((current - start) / (end - start)) * 100);
}

// ============================================================================
// PHASE TRANSITION LOGIC
// ============================================================================

const ALLOWED_TRANSITIONS: Record<AuctionPhase, AuctionPhase[]> = {
  setup: ['lobby', 'cancelled'],
  lobby: ['active', 'cancelled'],
  active: ['paused', 'ended', 'cancelled'],
  paused: ['active', 'ended', 'cancelled'],
  ended: [],
  cancelled: []
};

export function canTransitionTo(from: AuctionPhase, to: AuctionPhase): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function isTerminalPhase(phase: AuctionPhase): boolean {
  return phase === 'ended' || phase === 'cancelled';
}

// ============================================================================
// ADMIN ACTION VALIDATION
// ============================================================================

export function validateStartAuction(state: AuctionState): ActionValidation {
  if (state.phase !== 'lobby') {
    return { allowed: false, reason: 'Auktion muss sich in der Lobby befinden' };
  }
  
  if (state.connectedBiddersCount < state.config.minParticipants) {
    return { 
      allowed: false, 
      reason: `Mindestens ${state.config.minParticipants} Bieter müssen verbunden sein (aktuell: ${state.connectedBiddersCount})` 
    };
  }
  
  return { allowed: true };
}

export function validatePauseAuction(state: AuctionState): ActionValidation {
  if (state.phase !== 'active') {
    return { allowed: false, reason: 'Nur aktive Auktionen können pausiert werden' };
  }
  return { allowed: true };
}

export function validateResumeAuction(state: AuctionState): ActionValidation {
  if (state.phase !== 'paused') {
    return { allowed: false, reason: 'Nur pausierte Auktionen können fortgesetzt werden' };
  }
  return { allowed: true };
}

export function validateCancelAuction(state: AuctionState): ActionValidation {
  if (isTerminalPhase(state.phase)) {
    return { allowed: false, reason: 'Beendete Auktionen können nicht abgebrochen werden' };
  }
  return { allowed: true };
}

export function validateEndAuction(state: AuctionState): ActionValidation {
  if (state.phase !== 'active' && state.phase !== 'paused') {
    return { allowed: false, reason: 'Auktion muss aktiv oder pausiert sein' };
  }
  return { allowed: true };
}

export function computeAllowedActions(state: AuctionState): AllowedActions {
  return {
    canStart: validateStartAuction(state),
    canPause: validatePauseAuction(state),
    canResume: validateResumeAuction(state),
    canCancel: validateCancelAuction(state),
    canEnd: validateEndAuction(state)
  };
}

// ============================================================================
// BID VALIDATION
// ============================================================================

export function validateBid(
  state: AuctionState,
  bidder: BidderState,
  bid: BidAttempt,
  ctx: AuctionContext
): BidValidation {
  const { config, phase, currentLowestBid } = state;
  
  // Phase check
  if (phase !== 'active') {
    return { allowed: false, reason: 'Auktion ist nicht aktiv' };
  }
  
  // Time check
  const remaining = calculateRemainingSeconds(ctx.currentTimestamp, state.timing.currentEndTime);
  if (remaining <= 0) {
    return { allowed: false, reason: 'Auktion ist beendet' };
  }
  
  // Connection check
  if (!bidder.isConnected) {
    return { allowed: false, reason: 'Bieter ist nicht verbunden' };
  }
  
  // Price must be positive
  if (bid.price <= 0) {
    return { allowed: false, reason: 'Gebot muss größer als 0 sein' };
  }
  
  // Price must be lower than current lowest
  const effectiveLowest = currentLowestBid ?? bidder.initialPrice;
  if (bid.price >= effectiveLowest) {
    const suggested = Math.max(0, effectiveLowest - config.minimumBidDecrement);
    return { 
      allowed: false, 
      reason: `Gebot muss unter €${effectiveLowest.toLocaleString()} liegen`,
      suggestedPrice: suggested,
      minimumAllowedPrice: suggested
    };
  }
  
  // Must respect minimum decrement
  const minimumAllowed = Math.max(0, effectiveLowest - config.minimumBidDecrement);
  if (bid.price > minimumAllowed) {
    return { 
      allowed: false, 
      reason: `Gebot muss mindestens €${config.minimumBidDecrement.toLocaleString()} unter dem aktuellen Preis liegen`,
      suggestedPrice: minimumAllowed,
      minimumAllowedPrice: minimumAllowed
    };
  }
  
  // Check reserve price
  if (config.reservePrice !== undefined && bid.price < config.reservePrice) {
    return { allowed: false, reason: 'Gebot liegt unter dem Mindestpreis' };
  }
  
  return { 
    allowed: true,
    suggestedPrice: minimumAllowed,
    minimumAllowedPrice: minimumAllowed
  };
}

export function computeBidderAllowedActions(
  state: AuctionState,
  bidder: BidderState,
  ctx: AuctionContext
): BidderAllowedActions {
  const effectiveLowest = state.currentLowestBid ?? bidder.initialPrice;
  const suggestedBid = Math.max(0, effectiveLowest - state.config.minimumBidDecrement);
  
  // Quick check if bidding is possible at all
  if (state.phase !== 'active') {
    return {
      canBid: { allowed: false, reason: 'Auktion ist nicht aktiv' },
      suggestedBidAmount: suggestedBid,
      minimumBidAmount: suggestedBid
    };
  }
  
  const remaining = calculateRemainingSeconds(ctx.currentTimestamp, state.timing.currentEndTime);
  if (remaining <= 0) {
    return {
      canBid: { allowed: false, reason: 'Auktion ist beendet' },
      suggestedBidAmount: suggestedBid,
      minimumBidAmount: suggestedBid
    };
  }
  
  if (!bidder.isConnected) {
    return {
      canBid: { allowed: false, reason: 'Nicht verbunden' },
      suggestedBidAmount: suggestedBid,
      minimumBidAmount: suggestedBid
    };
  }
  
  return {
    canBid: { allowed: true },
    suggestedBidAmount: suggestedBid,
    minimumBidAmount: suggestedBid
  };
}

// ============================================================================
// STATE TRANSITIONS
// ============================================================================

/**
 * Bid attempt with required generated ID for idempotent processing.
 * The caller (infrastructure layer) must generate the ID.
 */
export interface IdempotentBidAttempt extends BidAttempt {
  /** Pre-generated ID from infrastructure layer (REQUIRED for idempotency) */
  generatedId: string;
}

/**
 * Process a bid and return the result + state changes.
 * NOTE: Bid ID must be provided via bid.generatedId for idempotent execution.
 * 
 * @param state - Current auction state
 * @param bidder - Bidder state
 * @param bid - Bid attempt with generatedId (from infrastructure)
 * @param ctx - Auction context with current timestamp
 */
export function processBid(
  state: AuctionState,
  bidder: BidderState,
  bid: IdempotentBidAttempt,
  ctx: AuctionContext
): BidResult {
  const validation = validateBid(state, bidder, bid, ctx);
  
  if (!validation.allowed) {
    return {
      success: false,
      extended: false,
      message: validation.reason
    };
  }
  
  // Calculate if this bid triggers anti-sniping
  const remainingSeconds = calculateRemainingSeconds(ctx.currentTimestamp, state.timing.currentEndTime);
  const triggersExtension = 
    isInAntiSnipingWindow(remainingSeconds, state.config.antiSnipingWindowMinutes) &&
    state.timing.extensionCount < state.config.maxExtensions;
  
  const newEndTime = triggersExtension
    ? calculateExtendedEndTime(state.timing.currentEndTime, state.config.antiSnipingExtensionMinutes)
    : state.timing.currentEndTime;
  
  const newBid: Bid = {
    id: bid.generatedId, // ID from infrastructure layer - deterministic
    auctionId: bid.auctionId,
    bidderId: bid.bidderId,
    price: bid.price,
    createdAt: ctx.currentTimestamp,
    isValid: true,
    note: bid.note,
    triggeredExtension: triggersExtension,
    timeRemainingAtBid: remainingSeconds
  };
  
  return {
    success: true,
    bid: newBid,
    extended: triggersExtension,
    newEndTime: triggersExtension ? newEndTime : undefined,
    newState: {
      currentLowestBid: bid.price,
      currentLeaderId: bid.bidderId,
      totalBidsCount: state.totalBidsCount + 1,
      timing: triggersExtension ? {
        ...state.timing,
        currentEndTime: newEndTime,
        extensionCount: state.timing.extensionCount + 1
      } : state.timing
    }
  };
}

/**
 * Process an action and return the new state
 */
export function processAction(
  state: AuctionState,
  action: AuctionAction,
  ctx: AuctionContext
): { newState: AuctionState; events: AuctionEvent[] } {
  const events: AuctionEvent[] = [];
  let newState = { ...state };
  
  switch (action.type) {
    case 'TICK': {
      // Check if auction should auto-end
      const remaining = calculateRemainingSeconds(action.timestamp, state.timing.currentEndTime);
      if (state.phase === 'active' && remaining <= 0) {
        newState = { ...newState, phase: 'ended' };
        events.push({
          type: 'AUCTION_ENDED',
          timestamp: action.timestamp,
          auctionId: state.id,
          winnerId: state.currentLeaderId ?? undefined,
          finalPrice: state.currentLowestBid ?? undefined
        });
        events.push({
          type: 'PHASE_CHANGED',
          timestamp: action.timestamp,
          auctionId: state.id,
          from: state.phase,
          to: 'ended'
        });
      }
      break;
    }
    
    case 'START_AUCTION': {
      const validation = validateStartAuction(state);
      if (validation.allowed) {
        newState = { ...newState, phase: 'active' };
        events.push({
          type: 'AUCTION_STARTED',
          timestamp: action.timestamp,
          auctionId: state.id
        });
        events.push({
          type: 'PHASE_CHANGED',
          timestamp: action.timestamp,
          auctionId: state.id,
          from: state.phase,
          to: 'active'
        });
      }
      break;
    }
    
    case 'PAUSE_AUCTION': {
      const validation = validatePauseAuction(state);
      if (validation.allowed) {
        newState = { ...newState, phase: 'paused' };
        events.push({
          type: 'AUCTION_PAUSED',
          timestamp: action.timestamp,
          auctionId: state.id,
          reason: action.reason
        });
        events.push({
          type: 'PHASE_CHANGED',
          timestamp: action.timestamp,
          auctionId: state.id,
          from: state.phase,
          to: 'paused'
        });
      }
      break;
    }
    
    case 'RESUME_AUCTION': {
      const validation = validateResumeAuction(state);
      if (validation.allowed) {
        newState = { ...newState, phase: 'active' };
        events.push({
          type: 'AUCTION_RESUMED',
          timestamp: action.timestamp,
          auctionId: state.id
        });
        events.push({
          type: 'PHASE_CHANGED',
          timestamp: action.timestamp,
          auctionId: state.id,
          from: state.phase,
          to: 'active'
        });
      }
      break;
    }
    
    case 'CANCEL_AUCTION': {
      const validation = validateCancelAuction(state);
      if (validation.allowed) {
        newState = { ...newState, phase: 'cancelled' };
        events.push({
          type: 'AUCTION_CANCELLED',
          timestamp: action.timestamp,
          auctionId: state.id,
          reason: action.reason
        });
        events.push({
          type: 'PHASE_CHANGED',
          timestamp: action.timestamp,
          auctionId: state.id,
          from: state.phase,
          to: 'cancelled'
        });
      }
      break;
    }
    
    case 'END_AUCTION': {
      const validation = validateEndAuction(state);
      if (validation.allowed) {
        newState = { ...newState, phase: 'ended' };
        events.push({
          type: 'AUCTION_ENDED',
          timestamp: action.timestamp,
          auctionId: state.id,
          winnerId: state.currentLeaderId ?? undefined,
          finalPrice: state.currentLowestBid ?? undefined
        });
        events.push({
          type: 'PHASE_CHANGED',
          timestamp: action.timestamp,
          auctionId: state.id,
          from: state.phase,
          to: 'ended'
        });
      }
      break;
    }
    
    case 'EXTEND_AUCTION': {
      if (state.phase === 'active' && state.timing.extensionCount < state.config.maxExtensions) {
        const newEndTime = calculateExtendedEndTime(state.timing.currentEndTime, action.extensionMinutes);
        newState = {
          ...newState,
          timing: {
            ...newState.timing,
            currentEndTime: newEndTime,
            extensionCount: newState.timing.extensionCount + 1
          }
        };
        events.push({
          type: 'AUCTION_EXTENDED',
          timestamp: action.timestamp,
          auctionId: state.id,
          newEndTime,
          extensionNumber: newState.timing.extensionCount
        });
      }
      break;
    }
    
    case 'BIDDER_CONNECT': {
      newState = {
        ...newState,
        connectedBiddersCount: newState.connectedBiddersCount + 1
      };
      events.push({
        type: 'BIDDER_CONNECTED',
        timestamp: action.timestamp,
        auctionId: state.id,
        bidderId: action.bidderId
      });
      break;
    }
    
    case 'BIDDER_DISCONNECT': {
      newState = {
        ...newState,
        connectedBiddersCount: Math.max(0, newState.connectedBiddersCount - 1)
      };
      events.push({
        type: 'BIDDER_DISCONNECTED',
        timestamp: action.timestamp,
        auctionId: state.id,
        bidderId: action.bidderId
      });
      break;
    }
  }
  
  return { newState, events };
}

// ============================================================================
// MAIN ENGINE FUNCTION
// ============================================================================

/**
 * Compute the current auction engine output given state and context.
 * This is the main entry point for UI components.
 */
export function computeAuctionOutput(
  state: AuctionState,
  ctx: AuctionContext
): AuctionEngineOutput {
  const remainingSeconds = calculateRemainingSeconds(ctx.currentTimestamp, state.timing.currentEndTime);
  const inAntiSnipingWindow = isInAntiSnipingWindow(remainingSeconds, state.config.antiSnipingWindowMinutes);
  const canExtend = state.timing.extensionCount < state.config.maxExtensions;
  
  const timing: TimingInfo = {
    remainingSeconds,
    inAntiSnipingWindow,
    canExtend,
    formattedTimeRemaining: formatTimeRemaining(remainingSeconds),
    progressPercentage: calculateProgress(
      ctx.currentTimestamp,
      state.timing.scheduledStartTime,
      state.timing.currentEndTime
    )
  };
  
  const allowedActions = computeAllowedActions(state);
  
  // Determine if phase should auto-transition
  let pendingPhaseTransition: AuctionPhase | null = null;
  if (state.phase === 'active' && remainingSeconds <= 0) {
    pendingPhaseTransition = 'ended';
  }
  
  return {
    state,
    timing,
    allowedActions,
    pendingPhaseTransition,
    isEnded: isTerminalPhase(state.phase),
    isAcceptingBids: state.phase === 'active' && remainingSeconds > 0
  };
}

/**
 * Compute what a specific bidder can do
 */
export function computeBidderOutput(
  state: AuctionState,
  bidder: BidderState,
  ctx: AuctionContext
): {
  auctionOutput: AuctionEngineOutput;
  bidderActions: BidderAllowedActions;
  bidderRank: number | null;
  isLeading: boolean;
} {
  const auctionOutput = computeAuctionOutput(state, ctx);
  const bidderActions = computeBidderAllowedActions(state, bidder, ctx);
  
  return {
    auctionOutput,
    bidderActions,
    bidderRank: bidder.currentRank,
    isLeading: state.currentLeaderId === bidder.id
  };
}
