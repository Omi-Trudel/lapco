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
import type { Mandate, CreateMandateData, MandateStatus } from '@/types';
import type { AppContext, PartialContext } from '@/types/context';
import { isSuccess } from '@/types/result';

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
  status: 'active' | 'rfpd' | 'archived';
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
  if (!ctx.userId) {
    return { data: null, error: 'User context required' };
  }
  
  const organizationId = params?.organizationId ?? ctx.tenantId;
  const result = await MandateService.getMandatesForUser(ctx.userId, organizationId);
  
  if (isSuccess(result)) {
    return { data: result.data, error: null };
  }
  console.error('[API] fetchMandates error:', result.error);
  return { data: null, error: result.error.message };
}

/**
 * Create a new mandate
 */
export async function createMandate(
  ctx: AppContext,
  params: CreateMandateParams
): Promise<ApiResponse<Mandate>> {
  // Create a minimal user object for the service (backwards compatibility)
  const userProxy = { id: ctx.userId, email: ctx.userEmail } as any;
  const result = await MandateService.createMandate(params, userProxy);
  
  if (isSuccess(result)) {
    return { data: result.data, error: null };
  }
  console.error('[API] createMandate error:', result.error);
  return { data: null, error: result.error.message };
}

/**
 * Update an existing mandate
 */
export async function updateMandate(
  ctx: AppContext,
  params: UpdateMandateParams
): Promise<ApiResponse<Mandate>> {
  const result = await MandateService.updateMandate(params.mandateId, params.updates);
  
  if (isSuccess(result)) {
    return { data: result.data, error: null };
  }
  console.error('[API] updateMandate error:', result.error);
  return { data: null, error: result.error.message };
}

/**
 * Delete a mandate and all related data
 */
export async function deleteMandate(
  ctx: AppContext,
  params: DeleteMandateParams
): Promise<ApiResponse<void>> {
  const result = await MandateService.deleteMandate(params.mandateId);
  
  if (isSuccess(result)) {
    return { data: undefined, error: null };
  }
  console.error('[API] deleteMandate error:', result.error);
  return { data: null, error: result.error.message };
}

/**
 * Toggle mandate status (archive/unarchive)
 */
export async function toggleMandateStatus(
  ctx: AppContext,
  params: ToggleMandateStatusParams
): Promise<ApiResponse<Mandate>> {
  const result = await MandateService.toggleMandateStatus(params.mandateId, params.status);
  
  if (isSuccess(result)) {
    return { data: result.data, error: null };
  }
  console.error('[API] toggleMandateStatus error:', result.error);
  return { data: null, error: result.error.message };
}

/**
 * Detect matter type from a title string (pure function, no context needed)
 */
export function detectMatterTypeFromTitle(title: string): string {
  return MandateService.getMatterTypeFromTitle(title);
}
