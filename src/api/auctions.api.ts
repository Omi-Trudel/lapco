/**
 * API Layer: Auctions
 * 
 * This module provides the API boundary for auction-related operations.
 * UI components must only import from this layer, never directly from domain services.
 * 
 * All functions receive AppContext as the first parameter for explicit tenant/user context.
 */

import { AuctionIntegrationService } from '@/services/auctionIntegrationService';
import { LiveBiddingService } from '@/services/liveBiddingService';
import type { RFPAuctionConfig, AuctionAccessToken, LobbyActivity } from '@/services/auctionIntegrationService';
import type { AppContext, PartialContext, ExternalContext } from '@/types/context';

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

// Re-export types for API consumers
export type { RFPAuctionConfig, AuctionAccessToken, LobbyActivity };

// ============================================================================
// API Functions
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
 * Place a bid in an auction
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
