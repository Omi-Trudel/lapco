/**
 * Domain Layer: Budget Calculations & Validators
 * Pure business logic for budget management - NO UI or DB dependencies
 */

// ============= TYPES =============

export interface BudgetData {
  total_budget: number;
  allocated_amount: number;
  committed_amount: number;
  consumed_amount: number;
}

export interface AllocationData {
  allocated_amount: number;
  reserved_amount: number;
  consumed_amount: number;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

// ============= CALCULATIONS =============

export function calculateAvailableBudget(data: BudgetData): number {
  return Math.max(0, data.total_budget - data.allocated_amount);
}

export function calculateUncommittedAllocation(data: BudgetData): number {
  return Math.max(0, data.allocated_amount - data.committed_amount);
}

export function calculateRemainingCommitment(data: BudgetData): number {
  return Math.max(0, data.committed_amount - data.consumed_amount);
}

export function calculateUtilizationPercentage(consumed: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, (consumed / total) * 100);
}

export function calculateBurnRate(consumedByMonth: number[], currentMonth: number): number {
  if (currentMonth <= 0) return 0;
  const totalConsumed = consumedByMonth.slice(0, currentMonth).reduce((sum, v) => sum + v, 0);
  return totalConsumed / currentMonth;
}

export function forecastYearEndSpend(burnRate: number, remainingMonths: number, currentSpend: number): number {
  return currentSpend + (burnRate * remainingMonths);
}

// ============= VALIDATORS =============

export function validateBudgetAmount(amount: number, minAllocation: number): ValidationResult {
  const errors: string[] = [];
  
  if (amount <= 0) {
    errors.push('Budget muss größer als 0 sein');
  }
  
  if (amount < minAllocation) {
    errors.push(`Budget (${amount.toLocaleString('de-DE')}€) darf nicht unter der Summe der Allokationen (${minAllocation.toLocaleString('de-DE')}€) liegen`);
  }
  
  return { valid: errors.length === 0, errors };
}

export function validateAllocationAmount(
  amount: number,
  allocation: AllocationData,
  totalBudget: number,
  otherAllocationsSum: number
): ValidationResult {
  const errors: string[] = [];
  
  if (amount <= 0) {
    errors.push('Allokation muss größer als 0 sein');
  }
  
  const minAmount = allocation.reserved_amount + allocation.consumed_amount;
  if (amount < minAmount) {
    errors.push(`Allokation darf nicht unter ${minAmount.toLocaleString('de-DE')}€ liegen (reserviert + verbraucht)`);
  }
  
  if (amount + otherAllocationsSum > totalBudget) {
    errors.push('Summe aller Allokationen würde das Gesamtbudget überschreiten');
  }
  
  return { valid: errors.length === 0, errors };
}

export function getAlertLevel(utilizationPct: number): 'normal' | 'warning' | 'critical' {
  if (utilizationPct >= 90) return 'critical';
  if (utilizationPct >= 75) return 'warning';
  return 'normal';
}

// ============================================================================
// Guards (Explicit state validation)
// ============================================================================
export {
  assertPositiveAmount,
  assertValidBudgetAmount,
  assertValidAllocationAmount,
  assertBudgetNotExceeded,
  assertBudgetExists,
  assertAllocationExists,
  assertBudgetIsActive,
  assertValidFiscalYear,
  assertNoDuplicateBudget,
  assertCanCreateBudget,
  assertCanUpdateBudget,
  assertCanCreateAllocation
} from './budget.guards';
