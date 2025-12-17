/**
 * Domain Layer: Auction State Guards
 * Explicit state precondition validation - returns structured errors, never modifies state
 */

import { ErrorCode } from '@/types/result';
import { guardPass, guardFail, combineGuards, type GuardResult } from '../shared/guards';
import type { AuctionState, BidderState } from './auction.rules';

// ============= PHASE GUARDS =============

/**
 * Assert auction is in active phase
 */
export function assertAuctionIsActive(auction: { current_phase: string }): GuardResult {
  if (auction.current_phase !== 'active') {
    return guardFail(
      ErrorCode.AUCTION_NOT_ACTIVE,
      `Auktion ist nicht aktiv (aktueller Status: ${auction.current_phase})`
    );
  }
  return guardPass();
}

/**
 * Assert auction is in lobby phase (waiting to start)
 */
export function assertAuctionInLobby(auction: { current_phase: string }): GuardResult {
  if (auction.current_phase !== 'lobby') {
    return guardFail(
      ErrorCode.INVALID_STATE_TRANSITION,
      `Auktion muss im Lobby-Status sein (aktuell: ${auction.current_phase})`
    );
  }
  return guardPass();
}

/**
 * Assert auction is not in a terminal state (ended/cancelled)
 */
export function assertAuctionNotTerminal(auction: { current_phase: string }): GuardResult {
  if (auction.current_phase === 'ended' || auction.current_phase === 'cancelled') {
    return guardFail(
      ErrorCode.INVALID_STATE_TRANSITION,
      `Auktion ist bereits beendet (Status: ${auction.current_phase})`
    );
  }
  return guardPass();
}

/**
 * Assert auction can accept a specific phase transition
 */
export function assertValidPhaseTransition(
  currentPhase: string,
  targetPhase: string,
  allowedTransitions: string[]
): GuardResult {
  if (!allowedTransitions.includes(targetPhase)) {
    return guardFail(
      ErrorCode.INVALID_STATE_TRANSITION,
      `Übergang von '${currentPhase}' nach '${targetPhase}' ist nicht erlaubt`
    );
  }
  return guardPass();
}

// ============= TIMING GUARDS =============

/**
 * Assert auction has time remaining
 * @param endTimeIso - End time as ISO string
 * @param currentTimeMs - Current time in milliseconds (REQUIRED for idempotency)
 */
export function assertTimeRemaining(endTimeIso: string, currentTimeMs: number): GuardResult {
  const endTime = new Date(endTimeIso).getTime();
  
  if (currentTimeMs >= endTime) {
    return guardFail(
      ErrorCode.AUCTION_NOT_ACTIVE,
      'Auktionszeit ist abgelaufen'
    );
  }
  return guardPass();
}

/**
 * Assert auction has not started yet
 * @param startTimeIso - Start time as ISO string
 * @param currentTimeMs - Current time in milliseconds (REQUIRED for idempotency)
 */
export function assertAuctionNotStarted(startTimeIso: string, currentTimeMs: number): GuardResult {
  const startTime = new Date(startTimeIso).getTime();
  
  if (currentTimeMs >= startTime) {
    return guardFail(
      ErrorCode.INVALID_STATE_TRANSITION,
      'Auktion hat bereits begonnen'
    );
  }
  return guardPass();
}

// ============= BIDDER GUARDS =============

/**
 * Assert bidder is connected to the auction
 */
export function assertBidderConnected(bidder: { is_connected?: boolean }): GuardResult {
  if (!bidder.is_connected) {
    return guardFail(
      ErrorCode.BIDDER_NOT_AUTHORIZED,
      'Bieter ist nicht mit der Auktion verbunden'
    );
  }
  return guardPass();
}

/**
 * Assert bidder belongs to the specified auction
 */
export function assertBidderBelongsToAuction(
  bidder: { auction_id: string },
  auctionId: string
): GuardResult {
  if (bidder.auction_id !== auctionId) {
    return guardFail(
      ErrorCode.BIDDER_NOT_AUTHORIZED,
      'Bieter gehört nicht zu dieser Auktion'
    );
  }
  return guardPass();
}

// ============= BID AMOUNT GUARDS =============

/**
 * Assert bid amount is positive
 */
export function assertBidPositive(price: number): GuardResult {
  if (price <= 0) {
    return guardFail(
      ErrorCode.BID_BELOW_MINIMUM,
      'Gebot muss größer als 0 sein'
    );
  }
  return guardPass();
}

/**
 * Assert bid is lower than current lowest
 */
export function assertBidLowerThanCurrent(price: number, currentLowest: number): GuardResult {
  if (price >= currentLowest) {
    return guardFail(
      ErrorCode.BID_TOO_HIGH,
      `Gebot muss unter dem aktuellen niedrigsten Preis (€${currentLowest.toLocaleString()}) liegen`
    );
  }
  return guardPass();
}

/**
 * Assert bid respects minimum decrement
 */
export function assertBidRespectsDecrement(
  price: number,
  currentLowest: number,
  minDecrement: number
): GuardResult {
  const maxAllowedBid = currentLowest - minDecrement;
  if (price > maxAllowedBid) {
    return guardFail(
      ErrorCode.BID_TOO_HIGH,
      `Gebot muss mindestens €${minDecrement.toLocaleString()} unter dem aktuellen Preis liegen`
    );
  }
  return guardPass();
}

/**
 * Assert bid is above reserve price
 */
export function assertBidAboveReserve(price: number, reservePrice?: number): GuardResult {
  if (reservePrice !== undefined && price < reservePrice) {
    return guardFail(
      ErrorCode.BID_BELOW_MINIMUM,
      'Gebot liegt unter dem Mindestpreis'
    );
  }
  return guardPass();
}

// ============= COMPOSITE GUARDS =============

/**
 * Assert all preconditions for placing a bid
 * @param auction - The auction state
 * @param bidder - The bidder state
 * @param price - The bid price
 * @param currentLowestPrice - Current lowest bid price
 * @param currentTimeMs - Current time in milliseconds (REQUIRED for idempotency)
 */
export function assertCanPlaceBid(
  auction: AuctionState,
  bidder: BidderState,
  price: number,
  currentLowestPrice: number,
  currentTimeMs: number
): GuardResult {
  return combineGuards(
    assertAuctionIsActive(auction),
    assertBidderConnected(bidder),
    assertBidderBelongsToAuction(bidder, auction.id),
    assertTimeRemaining(auction.current_end_time, currentTimeMs),
    assertBidPositive(price),
    assertBidLowerThanCurrent(price, currentLowestPrice),
    assertBidRespectsDecrement(price, currentLowestPrice, auction.minimum_bid_decrement),
    assertBidAboveReserve(price, auction.reserve_price)
  );
}

/**
 * Assert auction can be started
 */
export function assertCanStartAuction(auction: { current_phase: string }): GuardResult {
  return combineGuards(
    assertAuctionInLobby(auction),
    assertAuctionNotTerminal(auction)
  );
}

/**
 * Assert auction can be paused
 */
export function assertCanPauseAuction(auction: { current_phase: string }): GuardResult {
  return assertAuctionIsActive(auction);
}

/**
 * Assert auction can be resumed
 */
export function assertCanResumeAuction(auction: { current_phase: string }): GuardResult {
  if (auction.current_phase !== 'paused') {
    return guardFail(
      ErrorCode.INVALID_STATE_TRANSITION,
      `Auktion ist nicht pausiert (aktuell: ${auction.current_phase})`
    );
  }
  return guardPass();
}
