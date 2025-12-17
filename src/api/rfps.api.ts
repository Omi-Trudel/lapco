/**
 * API Layer: RFPs (Request for Proposals)
 * 
 * This module provides the API boundary for RFP-related operations.
 * UI components must only import from this layer, never directly from domain services.
 * 
 * All functions receive AppContext as the first parameter for explicit tenant/user context.
 */

import { ProposalService } from '@/services/proposalService';
import type { ProposalComparison, MarketBenchmark } from '@/services/proposalService';
import type { AppContext, PartialContext } from '@/types/context';

// ============================================================================
// Types
// ============================================================================

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}

export interface FetchProposalsParams {
  rfpId: string;
}

export interface FetchBenchmarksParams {
  matterType?: string;
}

// Re-export service types for API consumers
export type { ProposalComparison, MarketBenchmark };

// ============================================================================
// API Functions
// ============================================================================

/**
 * Fetch all proposals for a specific RFP
 */
export async function fetchProposalsForRFP(
  ctx: AppContext | PartialContext,
  params: FetchProposalsParams
): Promise<ApiResponse<ProposalComparison>> {
  try {
    const result = await ProposalService.getProposalsForRFP(params.rfpId);
    return result;
  } catch (error: any) {
    console.error('[API] fetchProposalsForRFP error:', error);
    return { data: null, error: error.message || 'Failed to fetch proposals' };
  }
}

/**
 * Fetch all RFPs with proposal status for the current user
 */
export async function fetchRFPsWithProposalStatus(
  ctx: AppContext | PartialContext
): Promise<ApiResponse<any[]>> {
  try {
    if (!ctx.userId) {
      return { data: null, error: 'User context required' };
    }
    const result = await ProposalService.getRFPsWithProposalStatus(ctx.userId);
    return result;
  } catch (error: any) {
    console.error('[API] fetchRFPsWithProposalStatus error:', error);
    return { data: null, error: error.message || 'Failed to fetch RFPs' };
  }
}

/**
 * Fetch market benchmarks for comparison
 */
export async function fetchMarketBenchmarks(
  ctx: AppContext | PartialContext,
  params: FetchBenchmarksParams
): Promise<ApiResponse<MarketBenchmark[]>> {
  try {
    const result = await ProposalService.getMarketBenchmarks(params.matterType);
    return result;
  } catch (error: any) {
    console.error('[API] fetchMarketBenchmarks error:', error);
    return { data: null, error: error.message || 'Failed to fetch benchmarks' };
  }
}
