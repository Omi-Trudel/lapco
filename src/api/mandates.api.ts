/**
 * API Layer: Mandates
 * 
 * This module provides the API boundary for mandate-related operations.
 * UI components must only import from this layer, never directly from domain services.
 * 
 * All functions return serializable data structures suitable for API responses.
 */

import { MandateService } from '@/services/mandateService';
import type { Mandate, CreateMandateData } from '@/types';
import type { User } from '@supabase/supabase-js';

// ============================================================================
// Types
// ============================================================================

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}

export interface MandateListParams {
  userId: string;
  organizationId?: string;
}

export interface CreateMandateParams extends CreateMandateData {
  user: User;
}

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
 * Fetch all mandates for a user
 */
export async function fetchMandates(params: MandateListParams): Promise<ApiResponse<Mandate[]>> {
  try {
    const mandates = await MandateService.getMandatesForUser(params.userId, params.organizationId);
    return { data: mandates, error: null };
  } catch (error: any) {
    console.error('[API] fetchMandates error:', error);
    return { data: null, error: error.message || 'Failed to fetch mandates' };
  }
}

/**
 * Create a new mandate
 */
export async function createMandate(params: CreateMandateParams): Promise<ApiResponse<Mandate>> {
  try {
    const { user, ...mandateData } = params;
    const mandate = await MandateService.createMandate(mandateData, user);
    return { data: mandate, error: null };
  } catch (error: any) {
    console.error('[API] createMandate error:', error);
    return { data: null, error: error.message || 'Failed to create mandate' };
  }
}

/**
 * Update an existing mandate
 */
export async function updateMandate(params: UpdateMandateParams): Promise<ApiResponse<Mandate>> {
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
export async function deleteMandate(params: DeleteMandateParams): Promise<ApiResponse<void>> {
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
export async function toggleMandateStatus(params: ToggleMandateStatusParams): Promise<ApiResponse<Mandate>> {
  try {
    const mandate = await MandateService.toggleMandateStatus(params.mandateId, params.status);
    return { data: mandate, error: null };
  } catch (error: any) {
    console.error('[API] toggleMandateStatus error:', error);
    return { data: null, error: error.message || 'Failed to update mandate status' };
  }
}

/**
 * Detect matter type from a title string
 */
export function detectMatterTypeFromTitle(title: string): string {
  return MandateService.getMatterTypeFromTitle(title);
}
