/**
 * API Layer: Budgets
 * 
 * This module provides the API boundary for budget-related operations.
 * UI components must only import from this layer, never directly from domain services.
 * 
 * All functions receive AppContext as the first parameter for explicit tenant/user context.
 */

import { BudgetService } from '@/services/budgetService';
import type {
  AnnualBudget,
  BudgetAllocation,
  BudgetAdjustment,
  CreateBudgetParams,
  CreateAllocationParams,
  CreateAdjustmentParams,
  BudgetSummary
} from '@/types/budget';
import type { AppContext, PartialContext } from '@/types/context';
import { isSuccess } from '@/types/result';

// ============================================================================
// Types
// ============================================================================

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}

export interface FetchBudgetsParams {
  organizationId?: string;
  fiscalYear?: number;
}

export interface FetchAllocationsParams {
  budgetId: string;
  matterType?: string;
}

export interface UpdateBudgetParams {
  budgetId: string;
  updates: Partial<AnnualBudget>;
}

export interface UpdateAllocationParams {
  allocationId: string;
  updates: Partial<BudgetAllocation>;
}

export interface DeleteAllocationParams {
  allocationId: string;
}

export interface FetchBurnRateParams {
  budgetId: string;
}

export interface FetchSummaryParams {
  budgetId: string;
}

// Re-export types for API consumers
export type { 
  AnnualBudget, 
  BudgetAllocation, 
  BudgetAdjustment, 
  BudgetSummary,
  CreateBudgetParams,
  CreateAllocationParams,
  CreateAdjustmentParams
};

// ============================================================================
// API Functions - Annual Budgets
// ============================================================================

/**
 * Create a new annual budget
 */
export async function createAnnualBudget(
  ctx: AppContext,
  params: CreateBudgetParams
): Promise<ApiResponse<AnnualBudget>> {
  const result = await BudgetService.createAnnualBudget(params);
  if (isSuccess(result)) {
    return { data: result.data, error: null };
  }
  console.error('[API] createAnnualBudget error:', result.error);
  return { data: null, error: result.error.message };
}

/**
 * Fetch annual budgets for the current tenant
 */
export async function fetchAnnualBudgets(
  ctx: AppContext | PartialContext,
  params?: FetchBudgetsParams
): Promise<ApiResponse<AnnualBudget[]>> {
  const organizationId = params?.organizationId ?? ctx.tenantId;
  if (!organizationId) {
    return { data: null, error: 'Organization context required' };
  }
  const result = await BudgetService.getAnnualBudgets(organizationId, params?.fiscalYear);
  if (isSuccess(result)) {
    return { data: result.data, error: null };
  }
  console.error('[API] fetchAnnualBudgets error:', result.error);
  return { data: null, error: result.error.message };
}

/**
 * Update an annual budget
 */
export async function updateAnnualBudget(
  ctx: AppContext,
  params: UpdateBudgetParams
): Promise<ApiResponse<AnnualBudget>> {
  const result = await BudgetService.updateAnnualBudget(params.budgetId, params.updates);
  if (isSuccess(result)) {
    return { data: result.data, error: null };
  }
  console.error('[API] updateAnnualBudget error:', result.error);
  return { data: null, error: result.error.message };
}

/**
 * Approve an annual budget
 */
export async function approveAnnualBudget(
  ctx: AppContext,
  budgetId: string
): Promise<ApiResponse<AnnualBudget>> {
  const result = await BudgetService.approveBudget(budgetId);
  if (isSuccess(result)) {
    return { data: result.data, error: null };
  }
  console.error('[API] approveAnnualBudget error:', result.error);
  return { data: null, error: result.error.message };
}

// ============================================================================
// API Functions - Allocations
// ============================================================================

/**
 * Create a budget allocation
 */
export async function createAllocation(
  ctx: AppContext,
  params: CreateAllocationParams
): Promise<ApiResponse<BudgetAllocation>> {
  const result = await BudgetService.createAllocation(params);
  if (isSuccess(result)) {
    return { data: result.data, error: null };
  }
  console.error('[API] createAllocation error:', result.error);
  return { data: null, error: result.error.message };
}

/**
 * Fetch allocations for a budget
 */
export async function fetchAllocations(
  ctx: AppContext | PartialContext,
  params: FetchAllocationsParams
): Promise<ApiResponse<BudgetAllocation[]>> {
  const result = await BudgetService.getAllocations(params.budgetId, params.matterType);
  if (isSuccess(result)) {
    return { data: result.data, error: null };
  }
  console.error('[API] fetchAllocations error:', result.error);
  return { data: null, error: result.error.message };
}

/**
 * Update a budget allocation
 */
export async function updateAllocation(
  ctx: AppContext,
  params: UpdateAllocationParams
): Promise<ApiResponse<BudgetAllocation>> {
  const result = await BudgetService.updateAllocation(params.allocationId, params.updates);
  if (isSuccess(result)) {
    return { data: result.data, error: null };
  }
  console.error('[API] updateAllocation error:', result.error);
  return { data: null, error: result.error.message };
}

/**
 * Delete a budget allocation
 */
export async function deleteAllocation(
  ctx: AppContext,
  params: DeleteAllocationParams
): Promise<ApiResponse<void>> {
  const result = await BudgetService.deleteAllocation(params.allocationId);
  if (isSuccess(result)) {
    return { data: undefined, error: null };
  }
  console.error('[API] deleteAllocation error:', result.error);
  return { data: null, error: result.error.message };
}

// ============================================================================
// API Functions - Adjustments
// ============================================================================

/**
 * Request a budget adjustment
 */
export async function requestAdjustment(
  ctx: AppContext,
  params: CreateAdjustmentParams
): Promise<ApiResponse<BudgetAdjustment>> {
  const result = await BudgetService.requestAdjustment(params);
  if (isSuccess(result)) {
    return { data: result.data, error: null };
  }
  console.error('[API] requestAdjustment error:', result.error);
  return { data: null, error: result.error.message };
}

// ============================================================================
// API Functions - Summary & Analytics
// ============================================================================

/**
 * Fetch budget summary
 */
export async function fetchBudgetSummary(
  ctx: AppContext | PartialContext,
  params: FetchSummaryParams
): Promise<ApiResponse<BudgetSummary>> {
  const result = await BudgetService.getBudgetSummary(params.budgetId);
  if (isSuccess(result)) {
    return { data: result.data, error: null };
  }
  console.error('[API] fetchBudgetSummary error:', result.error);
  return { data: null, error: result.error.message };
}

/**
 * Fetch burn rate data for charts
 */
export async function fetchBurnRateData(
  ctx: AppContext | PartialContext,
  params: FetchBurnRateParams
): Promise<ApiResponse<any[]>> {
  const result = await BudgetService.getBurnRateData(params.budgetId);
  if (isSuccess(result)) {
    return { data: result.data, error: null };
  }
  console.error('[API] fetchBurnRateData error:', result.error);
  return { data: null, error: result.error.message };
}
