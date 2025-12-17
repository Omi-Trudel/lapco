/**
 * API Layer: RFPs (Request for Proposals)
 * 
 * This module provides the API boundary for RFP-related operations.
 * UI components must only import from this layer, never directly from domain services.
 */

import { ProposalService } from '@/services/proposalService';
import type { ProposalComparison, MarketBenchmark } from '@/services/proposalService';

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

export interface FetchRFPsWithStatusParams {
  userId: string;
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
export async function fetchProposalsForRFP(params: FetchProposalsParams): Promise<ApiResponse<ProposalComparison>> {
  try {
    const result = await ProposalService.getProposalsForRFP(params.rfpId);
    return result;
  } catch (error: any) {
    console.error('[API] fetchProposalsForRFP error:', error);
    return { data: null, error: error.message || 'Failed to fetch proposals' };
  }
}

/**
 * Fetch all RFPs with proposal status for a user
 */
export async function fetchRFPsWithProposalStatus(params: FetchRFPsWithStatusParams): Promise<ApiResponse<any[]>> {
  try {
    const result = await ProposalService.getRFPsWithProposalStatus(params.userId);
    return result;
  } catch (error: any) {
    console.error('[API] fetchRFPsWithProposalStatus error:', error);
    return { data: null, error: error.message || 'Failed to fetch RFPs' };
  }
}

/**
 * Fetch market benchmarks for comparison
 */
export async function fetchMarketBenchmarks(params: FetchBenchmarksParams): Promise<ApiResponse<MarketBenchmark[]>> {
  try {
    const result = await ProposalService.getMarketBenchmarks(params.matterType);
    return result;
  } catch (error: any) {
    console.error('[API] fetchMarketBenchmarks error:', error);
    return { data: null, error: error.message || 'Failed to fetch benchmarks' };
  }
}
