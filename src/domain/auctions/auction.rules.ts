/**
 * Domain Layer: Auction Rules
 * Pure business logic for auction operations - NO UI or DB dependencies
 * 
 * All required context must be passed explicitly as arguments
 */

// ============= TYPES =============

export interface AuctionState {
  id: string;
  current_phase: 'setup' | 'lobby' | 'active' | 'paused' | 'ended' | 'cancelled';
  current_end_time: string;
  scheduled_end_time: string;
  minimum_bid_decrement: number;
  anti_sniping_window_min: number;
  anti_sniping_extension_min: number;
  max_extensions: number;
  extension_count: number;
  reserve_price?: number;
}

export interface BidderState {
  id: string;
  auction_id: string;
  initial_price: number;
  is_connected: boolean;
  last_activity_at?: string;
}

export interface BidInput {
  auction_id: string;
  bidder_id: string;
  price: number;
  current_lowest_price: number;
}

export interface BidValidationResult {
  valid: boolean;
  reason?: string;
  suggested_price?: number;
}

// ============= AUCTION PHASE RULES =============

/**
 * Check if auction is in active bidding phase
 */
export function isAuctionActive(phase: string | undefined): boolean {
  return phase === 'active';
}

/**
 * Check if auction is in lobby phase (waiting to start)
 */
export function isAuctionInLobby(phase: string | undefined): boolean {
  return phase === 'lobby';
}

/**
 * Check if auction has ended
 */
export function isAuctionEnded(phase: string | undefined): boolean {
  return phase === 'ended' || phase === 'cancelled';
}

/**
 * Check if auction can accept bids
 */
export function canAcceptBids(auction: AuctionState): boolean {
  return auction.current_phase === 'active';
}

/**
 * Get allowed next phases from current phase
 */
export function getAllowedPhaseTransitions(currentPhase: string): string[] {
  switch (currentPhase) {
    case 'setup':
      return ['lobby', 'cancelled'];
    case 'lobby':
      return ['active', 'cancelled'];
    case 'active':
      return ['paused', 'ended', 'cancelled'];
    case 'paused':
      return ['active', 'ended', 'cancelled'];
    default:
      return []; // ended and cancelled are terminal
  }
}

/**
 * Check if phase transition is allowed
 */
export function canTransitionToPhase(currentPhase: string, targetPhase: string): boolean {
  return getAllowedPhaseTransitions(currentPhase).includes(targetPhase);
}

// ============= TIMING RULES =============

/**
 * Calculate remaining time in seconds
 * @param endTimeIso - End time as ISO string
 * @param currentTimeMs - Current time in milliseconds (REQUIRED for idempotency)
 */
export function calculateRemainingTime(endTimeIso: string, currentTimeMs: number): number {
  const endTime = new Date(endTimeIso).getTime();
  return Math.max(0, Math.floor((endTime - currentTimeMs) / 1000));
}

/**
 * Check if auction is in anti-sniping window
 */
export function isInAntiSnipingWindow(
  remainingSeconds: number,
  antiSnipingWindowMinutes: number
): boolean {
  const windowSeconds = antiSnipingWindowMinutes * 60;
  return remainingSeconds > 0 && remainingSeconds <= windowSeconds;
}

/**
 * Calculate new end time after anti-sniping extension
 */
export function calculateExtendedEndTime(
  currentEndTimeIso: string,
  extensionMinutes: number
): string {
  const currentEnd = new Date(currentEndTimeIso);
  const newEnd = new Date(currentEnd.getTime() + extensionMinutes * 60 * 1000);
  return newEnd.toISOString();
}

/**
 * Check if auction should be extended (anti-sniping triggered)
 */
export function shouldTriggerAntiSniping(
  auction: AuctionState,
  remainingSeconds: number
): boolean {
  if (auction.extension_count >= auction.max_extensions) {
    return false;
  }
  return isInAntiSnipingWindow(remainingSeconds, auction.anti_sniping_window_min);
}

// ============= BIDDING RULES =============

/**
 * Calculate suggested bid amount based on current lowest
 */
export function calculateSuggestedBid(
  currentLowestPrice: number,
  minimumDecrement: number
): number {
  return Math.max(0, currentLowestPrice - minimumDecrement);
}

/**
 * Calculate minimum allowed bid
 */
export function calculateMinimumBid(
  currentLowestPrice: number,
  minimumDecrement: number
): number {
  return Math.max(0, currentLowestPrice - minimumDecrement);
}

/**
 * Validate a bid amount
 */
export function validateBidAmount(input: BidInput, auction: AuctionState): BidValidationResult {
  const { price, current_lowest_price } = input;
  const { minimum_bid_decrement, reserve_price } = auction;
  
  // Must be positive
  if (price <= 0) {
    return {
      valid: false,
      reason: 'Gebot muss größer als 0 sein'
    };
  }
  
  // Must be lower than current lowest
  if (price >= current_lowest_price) {
    return {
      valid: false,
      reason: `Gebot muss unter dem aktuellen niedrigsten Preis (€${current_lowest_price.toLocaleString()}) liegen`,
      suggested_price: calculateSuggestedBid(current_lowest_price, minimum_bid_decrement)
    };
  }
  
  // Must respect minimum decrement
  const minimumBid = calculateMinimumBid(current_lowest_price, minimum_bid_decrement);
  if (price > minimumBid) {
    return {
      valid: false,
      reason: `Gebot muss mindestens €${minimum_bid_decrement.toLocaleString()} unter dem aktuellen Preis liegen`,
      suggested_price: minimumBid
    };
  }
  
  // Check reserve price if set
  if (reserve_price !== undefined && price < reserve_price) {
    return {
      valid: false,
      reason: `Gebot liegt unter dem Mindestpreis`
    };
  }
  
  return { valid: true };
}

/**
 * Check if bidder can place a bid
 * @param auction - The auction state
 * @param bidder - The bidder state
 * @param currentTimeMs - Current time in milliseconds (REQUIRED for idempotency)
 */
export function canBidderPlaceBid(
  auction: AuctionState,
  bidder: BidderState,
  currentTimeMs: number
): { allowed: boolean; reason?: string } {
  // Auction must be active
  if (!isAuctionActive(auction.current_phase)) {
    return {
      allowed: false,
      reason: 'Auktion ist nicht aktiv'
    };
  }
  
  // Bidder must be connected
  if (!bidder.is_connected) {
    return {
      allowed: false,
      reason: 'Bieter ist nicht verbunden'
    };
  }
  
  // Check time remaining
  const remaining = calculateRemainingTime(auction.current_end_time, currentTimeMs);
  if (remaining <= 0) {
    return {
      allowed: false,
      reason: 'Auktion ist beendet'
    };
  }
  
  return { allowed: true };
}

// ============= COMPARISON & RANKING =============

/**
 * Determine winner from bids (lowest price wins)
 */
export function determineWinner(bids: Array<{ bidder_id: string; price: number; created_at: string }>): string | null {
  if (bids.length === 0) return null;
  
  // Sort by price (ascending), then by time (earliest wins ties)
  const sorted = [...bids].sort((a, b) => {
    if (a.price !== b.price) return a.price - b.price;
    return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
  });
  
  return sorted[0].bidder_id;
}

/**
 * Calculate savings from auction (initial price - final price)
 */
export function calculateAuctionSavings(
  initialPrice: number,
  finalPrice: number
): { amount: number; percentage: number } {
  const amount = Math.max(0, initialPrice - finalPrice);
  const percentage = initialPrice > 0 ? (amount / initialPrice) * 100 : 0;
  return { amount, percentage };
}

/**
 * Get bidder rank based on current bids
 */
export function getBidderRank(
  bidderId: string,
  bids: Array<{ bidder_id: string; price: number }>
): number {
  const lowestBids = new Map<string, number>();
  
  // Get lowest bid for each bidder
  for (const bid of bids) {
    const current = lowestBids.get(bid.bidder_id);
    if (current === undefined || bid.price < current) {
      lowestBids.set(bid.bidder_id, bid.price);
    }
  }
  
  // Sort by price and find position
  const sorted = Array.from(lowestBids.entries()).sort((a, b) => a[1] - b[1]);
  const index = sorted.findIndex(([id]) => id === bidderId);
  
  return index === -1 ? sorted.length + 1 : index + 1;
}
