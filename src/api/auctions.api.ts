/**
 * API Layer: Auctions
 * 
 * This module provides the API boundary for auction-related operations.
 * UI components must only import from this layer, never directly from domain services.
 * 
 * All functions receive AppContext as the first parameter for explicit tenant/user context.
 * 
 * The API layer delegates to the auction domain engine for all business logic.
 */

import { AuctionIntegrationService } from '@/services/auctionIntegrationService';
import { LiveBiddingService } from '@/services/liveBiddingService';
import type { RFPAuctionConfig, AuctionAccessToken, LobbyActivity } from '@/services/auctionIntegrationService';
import type { AppContext, PartialContext, ExternalContext } from '@/types/context';

// Import auction engine for pure business logic
import * as AuctionEngine from '@/domain/auctions/auction.engine';
import type {
  AuctionState,
  AuctionContext,
  BidderState,
  BidAttempt,
  AuctionEngineOutput,
  BidderAllowedActions,
  BidResult,
  TimingInfo
} from '@/domain/auctions/auction.types';

// ============================================================================
// Types
// ============================================================================

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}

export interface CreateAuctionParams extends RFPAuctionConfig {}

export interface FetchAccessTokensParams {
  auctionId: string;
}

export interface FetchLobbyActivitiesParams {
  auctionId: string;
}

export interface SendInvitationsParams {
  auctionId: string;
}

export interface PlaceBidParams {
  auctionId: string;
  bidderId: string;
  amount: number;
  note?: string;
}

export interface TrackLobbyActivityParams {
  auctionId: string;
  anbieterId: string;
  activityType: 'joined_lobby' | 'connection_test' | 'ready_signal' | 'left_lobby';
  activityData?: any;
}

export interface ComputeAuctionStateParams {
  auctionState: AuctionState;
  timestamp?: string;
}

export interface ComputeBidderStateParams {
  auctionState: AuctionState;
  bidderState: BidderState;
  timestamp?: string;
}

export interface ValidateBidParams {
  auctionState: AuctionState;
  bidderState: BidderState;
  bidAmount: number;
  timestamp?: string;
}

// Re-export types for API consumers
export type { RFPAuctionConfig, AuctionAccessToken, LobbyActivity };
export type { AuctionState, BidderState, AuctionEngineOutput, BidderAllowedActions, TimingInfo, BidResult };

// ============================================================================
// API Functions - Auction Engine (Pure logic, no side effects)
// ============================================================================

/**
 * Compute current auction state and allowed actions.
 * This is the main function UI components should call to understand auction state.
 */
export function computeAuctionState(
  ctx: AppContext | PartialContext | null,
  params: ComputeAuctionStateParams
): ApiResponse<AuctionEngineOutput> {
  try {
    const timestamp = params.timestamp ?? new Date().toISOString();
    const auctionCtx: AuctionContext = {
      currentTimestamp: timestamp,
      userId: ctx?.userId,
      isAdmin: true, // Would be derived from roles in real implementation
    };
    
    const output = AuctionEngine.computeAuctionOutput(params.auctionState, auctionCtx);
    return { data: output, error: null };
  } catch (error: any) {
    console.error('[API] computeAuctionState error:', error);
    return { data: null, error: error.message || 'Failed to compute auction state' };
  }
}

/**
 * Compute bidder-specific state and allowed actions.
 */
export function computeBidderState(
  ctx: AppContext | ExternalContext | null,
  params: ComputeBidderStateParams
): ApiResponse<{ auctionOutput: AuctionEngineOutput; bidderActions: BidderAllowedActions; isLeading: boolean }> {
  try {
    const timestamp = params.timestamp ?? new Date().toISOString();
    const auctionCtx: AuctionContext = {
      currentTimestamp: timestamp,
      userId: ctx?.userId,
      isAdmin: false,
      bidderId: params.bidderState.id
    };
    
    const output = AuctionEngine.computeBidderOutput(
      params.auctionState,
      params.bidderState,
      auctionCtx
    );
    return { data: output, error: null };
  } catch (error: any) {
    console.error('[API] computeBidderState error:', error);
    return { data: null, error: error.message || 'Failed to compute bidder state' };
  }
}

/**
 * Validate a bid before submission (pure validation, no side effects).
 */
export function validateBidAttempt(
  ctx: AppContext | ExternalContext | null,
  params: ValidateBidParams
): ApiResponse<{ allowed: boolean; reason?: string; suggestedPrice?: number }> {
  try {
    const timestamp = params.timestamp ?? new Date().toISOString();
    const auctionCtx: AuctionContext = {
      currentTimestamp: timestamp,
      userId: ctx?.userId,
      isAdmin: false,
      bidderId: params.bidderState.id
    };
    
    const bidAttempt: BidAttempt = {
      auctionId: params.auctionState.id,
      bidderId: params.bidderState.id,
      price: params.bidAmount,
      timestamp
    };
    
    const validation = AuctionEngine.validateBid(
      params.auctionState,
      params.bidderState,
      bidAttempt,
      auctionCtx
    );
    
    return { data: validation, error: null };
  } catch (error: any) {
    console.error('[API] validateBidAttempt error:', error);
    return { data: null, error: error.message || 'Failed to validate bid' };
  }
}

/**
 * Calculate timing information for display.
 */
export function calculateTimingInfo(
  ctx: AppContext | PartialContext | null,
  params: { endTime: string; startTime: string; antiSnipingWindowMinutes: number; extensionCount: number; maxExtensions: number; timestamp?: string }
): ApiResponse<TimingInfo> {
  try {
    const timestamp = params.timestamp ?? new Date().toISOString();
    
    const remainingSeconds = AuctionEngine.calculateRemainingSeconds(timestamp, params.endTime);
    const inAntiSnipingWindow = AuctionEngine.isInAntiSnipingWindow(remainingSeconds, params.antiSnipingWindowMinutes);
    
    const timing: TimingInfo = {
      remainingSeconds,
      inAntiSnipingWindow,
      canExtend: params.extensionCount < params.maxExtensions,
      formattedTimeRemaining: AuctionEngine.formatTimeRemaining(remainingSeconds),
      progressPercentage: AuctionEngine.calculateProgress(timestamp, params.startTime, params.endTime)
    };
    
    return { data: timing, error: null };
  } catch (error: any) {
    console.error('[API] calculateTimingInfo error:', error);
    return { data: null, error: error.message || 'Failed to calculate timing' };
  }
}

// ============================================================================
// API Functions - Data Operations (Side effects via services)
// ============================================================================

/**
 * Create an auction from an RFP
 */
export async function createAuctionFromRFP(
  ctx: AppContext,
  params: CreateAuctionParams
): Promise<ApiResponse<string>> {
  try {
    const auctionId = await AuctionIntegrationService.createAuctionFromRFP(params);
    return { data: auctionId, error: null };
  } catch (error: any) {
    console.error('[API] createAuctionFromRFP error:', error);
    return { data: null, error: error.message || 'Failed to create auction' };
  }
}

/**
 * Fetch auction access tokens
 */
export async function fetchAuctionAccessTokens(
  ctx: AppContext | PartialContext,
  params: FetchAccessTokensParams
): Promise<ApiResponse<AuctionAccessToken[]>> {
  try {
    const tokens = await AuctionIntegrationService.getAuctionAccessTokens(params.auctionId);
    return { data: tokens, error: null };
  } catch (error: any) {
    console.error('[API] fetchAuctionAccessTokens error:', error);
    return { data: null, error: error.message || 'Failed to fetch access tokens' };
  }
}

/**
 * Fetch lobby activities for an auction
 */
export async function fetchLobbyActivities(
  ctx: AppContext | PartialContext,
  params: FetchLobbyActivitiesParams
): Promise<ApiResponse<LobbyActivity[]>> {
  try {
    const activities = await AuctionIntegrationService.getLobbyActivities(params.auctionId);
    return { data: activities, error: null };
  } catch (error: any) {
    console.error('[API] fetchLobbyActivities error:', error);
    return { data: null, error: error.message || 'Failed to fetch lobby activities' };
  }
}

/**
 * Send auction invitations to bidders
 */
export async function sendAuctionInvitations(
  ctx: AppContext,
  params: SendInvitationsParams
): Promise<ApiResponse<void>> {
  try {
    await AuctionIntegrationService.sendAuctionInvitations(params.auctionId);
    return { data: undefined, error: null };
  } catch (error: any) {
    console.error('[API] sendAuctionInvitations error:', error);
    return { data: null, error: error.message || 'Failed to send invitations' };
  }
}

/**
 * Place a bid in an auction (persists to database)
 */
export async function placeBid(
  ctx: AppContext | ExternalContext,
  params: PlaceBidParams
): Promise<ApiResponse<any>> {
  try {
    const result = await LiveBiddingService.submitBid(
      params.auctionId,
      params.bidderId,
      params.amount,
      params.note
    );
    return { data: result, error: null };
  } catch (error: any) {
    console.error('[API] placeBid error:', error);
    return { data: null, error: error.message || 'Failed to place bid' };
  }
}

/**
 * Record lobby activity for a participant
 */
export async function trackLobbyActivity(
  ctx: AppContext | ExternalContext,
  params: TrackLobbyActivityParams
): Promise<ApiResponse<void>> {
  try {
    await AuctionIntegrationService.trackLobbyActivity(
      params.auctionId,
      params.anbieterId,
      params.activityType,
      params.activityData
    );
    return { data: undefined, error: null };
  } catch (error: any) {
    console.error('[API] trackLobbyActivity error:', error);
    return { data: null, error: error.message || 'Failed to track activity' };
  }
}

/**
 * Update auction phase (persists to database)
 */
export async function updateAuctionPhase(
  ctx: AppContext,
  params: { auctionId: string; phase: 'setup' | 'lobby' | 'active' | 'paused' | 'ended' | 'cancelled' }
): Promise<ApiResponse<boolean>> {
  try {
    const success = await LiveBiddingService.updateAuctionPhase(params.auctionId, params.phase);
    return { data: success, error: null };
  } catch (error: any) {
    console.error('[API] updateAuctionPhase error:', error);
    return { data: null, error: error.message || 'Failed to update phase' };
  }
}

/**
 * Update bidder connection status (persists to database)
 */
export async function updateBidderConnection(
  ctx: AppContext | ExternalContext,
  params: { bidderId: string; status: string; isConnected: boolean }
): Promise<ApiResponse<boolean>> {
  try {
    const success = await LiveBiddingService.updateBidderConnection(
      params.bidderId,
      params.status,
      params.isConnected
    );
    return { data: success, error: null };
  } catch (error: any) {
    console.error('[API] updateBidderConnection error:', error);
    return { data: null, error: error.message || 'Failed to update connection' };
  }
}
