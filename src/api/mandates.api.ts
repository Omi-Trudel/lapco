/**
 * API Layer: Mandates
 * 
 * This module provides the API boundary for mandate-related operations.
 * UI components must only import from this layer, never directly from domain services.
 * 
 * All functions receive AppContext as the first parameter for explicit tenant/user context.
 * All functions return serializable data structures suitable for API responses.
 */

import { MandateService } from '@/services/mandateService';
import type { Mandate, CreateMandateData } from '@/types';
import type { AppContext, PartialContext } from '@/types/context';

// ============================================================================
// Types
// ============================================================================

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}

export interface MandateListParams {
  organizationId?: string;
}

export interface CreateMandateParams extends CreateMandateData {}

export interface UpdateMandateParams {
  mandateId: string;
  updates: Partial<Mandate>;
}

export interface DeleteMandateParams {
  mandateId: string;
}

export interface ToggleMandateStatusParams {
  mandateId: string;
  status: 'open' | 'active' | 'rfpd' | 'archived';
}

// ============================================================================
// API Functions
// ============================================================================

/**
 * Fetch all mandates for the current user/tenant
 */
export async function fetchMandates(
  ctx: AppContext | PartialContext,
  params?: MandateListParams
): Promise<ApiResponse<Mandate[]>> {
  try {
    if (!ctx.userId) {
      return { data: null, error: 'User context required' };
    }
    
    const organizationId = params?.organizationId ?? ctx.tenantId;
    const mandates = await MandateService.getMandatesForUser(ctx.userId, organizationId);
    return { data: mandates, error: null };
  } catch (error: any) {
    console.error('[API] fetchMandates error:', error);
    return { data: null, error: error.message || 'Failed to fetch mandates' };
  }
}

/**
 * Create a new mandate
 */
export async function createMandate(
  ctx: AppContext,
  params: CreateMandateParams
): Promise<ApiResponse<Mandate>> {
  try {
    // Create a minimal user object for the service (backwards compatibility)
    const userProxy = { id: ctx.userId, email: ctx.userEmail } as any;
    const mandate = await MandateService.createMandate(params, userProxy);
    return { data: mandate, error: null };
  } catch (error: any) {
    console.error('[API] createMandate error:', error);
    return { data: null, error: error.message || 'Failed to create mandate' };
  }
}

/**
 * Update an existing mandate
 */
export async function updateMandate(
  ctx: AppContext,
  params: UpdateMandateParams
): Promise<ApiResponse<Mandate>> {
  try {
    const mandate = await MandateService.updateMandate(params.mandateId, params.updates);
    return { data: mandate, error: null };
  } catch (error: any) {
    console.error('[API] updateMandate error:', error);
    return { data: null, error: error.message || 'Failed to update mandate' };
  }
}

/**
 * Delete a mandate and all related data
 */
export async function deleteMandate(
  ctx: AppContext,
  params: DeleteMandateParams
): Promise<ApiResponse<void>> {
  try {
    await MandateService.deleteMandate(params.mandateId);
    return { data: undefined, error: null };
  } catch (error: any) {
    console.error('[API] deleteMandate error:', error);
    return { data: null, error: error.message || 'Failed to delete mandate' };
  }
}

/**
 * Toggle mandate status (archive/unarchive)
 */
export async function toggleMandateStatus(
  ctx: AppContext,
  params: ToggleMandateStatusParams
): Promise<ApiResponse<Mandate>> {
  try {
    const mandate = await MandateService.toggleMandateStatus(params.mandateId, params.status);
    return { data: mandate, error: null };
  } catch (error: any) {
    console.error('[API] toggleMandateStatus error:', error);
    return { data: null, error: error.message || 'Failed to update mandate status' };
  }
}

/**
 * Detect matter type from a title string (pure function, no context needed)
 */
export function detectMatterTypeFromTitle(title: string): string {
  return MandateService.getMatterTypeFromTitle(title);
}
