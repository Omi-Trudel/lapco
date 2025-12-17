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
  try {
    const budget = await BudgetService.createAnnualBudget(params);
    return { data: budget, error: null };
  } catch (error: any) {
    console.error('[API] createAnnualBudget error:', error);
    return { data: null, error: error.message || 'Failed to create budget' };
  }
}

/**
 * Fetch annual budgets for the current tenant
 */
export async function fetchAnnualBudgets(
  ctx: AppContext | PartialContext,
  params?: FetchBudgetsParams
): Promise<ApiResponse<AnnualBudget[]>> {
  try {
    const organizationId = params?.organizationId ?? ctx.tenantId;
    if (!organizationId) {
      return { data: null, error: 'Organization context required' };
    }
    const budgets = await BudgetService.getAnnualBudgets(organizationId, params?.fiscalYear);
    return { data: budgets, error: null };
  } catch (error: any) {
    console.error('[API] fetchAnnualBudgets error:', error);
    return { data: null, error: error.message || 'Failed to fetch budgets' };
  }
}

/**
 * Update an annual budget
 */
export async function updateAnnualBudget(
  ctx: AppContext,
  params: UpdateBudgetParams
): Promise<ApiResponse<AnnualBudget>> {
  try {
    const budget = await BudgetService.updateAnnualBudget(params.budgetId, params.updates);
    return { data: budget, error: null };
  } catch (error: any) {
    console.error('[API] updateAnnualBudget error:', error);
    return { data: null, error: error.message || 'Failed to update budget' };
  }
}

/**
 * Approve an annual budget
 */
export async function approveAnnualBudget(
  ctx: AppContext,
  budgetId: string
): Promise<ApiResponse<AnnualBudget>> {
  try {
    const budget = await BudgetService.approveBudget(budgetId);
    return { data: budget, error: null };
  } catch (error: any) {
    console.error('[API] approveAnnualBudget error:', error);
    return { data: null, error: error.message || 'Failed to approve budget' };
  }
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
  try {
    const allocation = await BudgetService.createAllocation(params);
    return { data: allocation, error: null };
  } catch (error: any) {
    console.error('[API] createAllocation error:', error);
    return { data: null, error: error.message || 'Failed to create allocation' };
  }
}

/**
 * Fetch allocations for a budget
 */
export async function fetchAllocations(
  ctx: AppContext | PartialContext,
  params: FetchAllocationsParams
): Promise<ApiResponse<BudgetAllocation[]>> {
  try {
    const allocations = await BudgetService.getAllocations(params.budgetId, params.matterType);
    return { data: allocations, error: null };
  } catch (error: any) {
    console.error('[API] fetchAllocations error:', error);
    return { data: null, error: error.message || 'Failed to fetch allocations' };
  }
}

/**
 * Update a budget allocation
 */
export async function updateAllocation(
  ctx: AppContext,
  params: UpdateAllocationParams
): Promise<ApiResponse<BudgetAllocation>> {
  try {
    const allocation = await BudgetService.updateAllocation(params.allocationId, params.updates);
    return { data: allocation, error: null };
  } catch (error: any) {
    console.error('[API] updateAllocation error:', error);
    return { data: null, error: error.message || 'Failed to update allocation' };
  }
}

/**
 * Delete a budget allocation
 */
export async function deleteAllocation(
  ctx: AppContext,
  params: DeleteAllocationParams
): Promise<ApiResponse<void>> {
  try {
    await BudgetService.deleteAllocation(params.allocationId);
    return { data: undefined, error: null };
  } catch (error: any) {
    console.error('[API] deleteAllocation error:', error);
    return { data: null, error: error.message || 'Failed to delete allocation' };
  }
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
  try {
    const adjustment = await BudgetService.requestAdjustment(params);
    return { data: adjustment, error: null };
  } catch (error: any) {
    console.error('[API] requestAdjustment error:', error);
    return { data: null, error: error.message || 'Failed to request adjustment' };
  }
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
  try {
    const summary = await BudgetService.getBudgetSummary(params.budgetId);
    return { data: summary, error: null };
  } catch (error: any) {
    console.error('[API] fetchBudgetSummary error:', error);
    return { data: null, error: error.message || 'Failed to fetch summary' };
  }
}

/**
 * Fetch burn rate data for charts
 */
export async function fetchBurnRateData(
  ctx: AppContext | PartialContext,
  params: FetchBurnRateParams
): Promise<ApiResponse<any[]>> {
  try {
    const data = await BudgetService.getBurnRateData(params.budgetId);
    return { data, error: null };
  } catch (error: any) {
    console.error('[API] fetchBurnRateData error:', error);
    return { data: null, error: error.message || 'Failed to fetch burn rate data' };
  }
}
