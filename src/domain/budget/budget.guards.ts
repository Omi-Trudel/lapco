/**
 * Domain Layer: Budget State Guards
 * Explicit state precondition validation - returns structured errors, never modifies state
 */

import { ErrorCode } from '@/types/result';
import { guardPass, guardFail, combineGuards, type GuardResult } from '../shared/guards';

// ============= AMOUNT GUARDS =============

/**
 * Assert amount is positive (greater than zero)
 */
export function assertPositiveAmount(amount: number, fieldName: string = 'Betrag'): GuardResult {
  if (amount <= 0) {
    return guardFail(
      ErrorCode.VALIDATION_FAILED,
      `${fieldName} muss größer als 0 sein`
    );
  }
  return guardPass();
}

/**
 * Assert budget amount is valid (positive and >= min allocation)
 */
export function assertValidBudgetAmount(amount: number, minAllocation: number): GuardResult {
  if (amount <= 0) {
    return guardFail(
      ErrorCode.VALIDATION_FAILED,
      'Budget muss größer als 0 sein'
    );
  }
  
  if (amount < minAllocation) {
    return guardFail(
      ErrorCode.BUDGET_EXCEEDED,
      `Budget (${amount.toLocaleString('de-DE')}€) darf nicht unter der Summe der Allokationen (${minAllocation.toLocaleString('de-DE')}€) liegen`
    );
  }
  
  return guardPass();
}

/**
 * Assert allocation amount is within limits
 */
export function assertValidAllocationAmount(
  amount: number,
  minAmount: number,
  totalBudget: number,
  otherAllocationsSum: number
): GuardResult {
  if (amount <= 0) {
    return guardFail(
      ErrorCode.VALIDATION_FAILED,
      'Allokation muss größer als 0 sein'
    );
  }
  
  if (amount < minAmount) {
    return guardFail(
      ErrorCode.VALIDATION_FAILED,
      `Allokation darf nicht unter ${minAmount.toLocaleString('de-DE')}€ liegen (reserviert + verbraucht)`
    );
  }
  
  if (amount + otherAllocationsSum > totalBudget) {
    return guardFail(
      ErrorCode.BUDGET_EXCEEDED,
      'Summe aller Allokationen würde das Gesamtbudget überschreiten'
    );
  }
  
  return guardPass();
}

/**
 * Assert budget is not exceeded by new commitment
 */
export function assertBudgetNotExceeded(
  newAmount: number,
  availableBudget: number
): GuardResult {
  if (newAmount > availableBudget) {
    return guardFail(
      ErrorCode.BUDGET_EXCEEDED,
      `Betrag (${newAmount.toLocaleString('de-DE')}€) überschreitet verfügbares Budget (${availableBudget.toLocaleString('de-DE')}€)`
    );
  }
  return guardPass();
}

// ============= STATE GUARDS =============

/**
 * Assert budget exists and is valid
 */
export function assertBudgetExists(budget: { id?: string } | null | undefined): GuardResult {
  if (!budget || !budget.id) {
    return guardFail(
      ErrorCode.NOT_FOUND,
      'Budget nicht gefunden'
    );
  }
  return guardPass();
}

/**
 * Assert allocation exists and is valid
 */
export function assertAllocationExists(
  allocation: { id?: string } | null | undefined
): GuardResult {
  if (!allocation || !allocation.id) {
    return guardFail(
      ErrorCode.NOT_FOUND,
      'Allokation nicht gefunden'
    );
  }
  return guardPass();
}

/**
 * Assert budget is in active fiscal year (can be modified)
 */
export function assertBudgetIsActive(status: string): GuardResult {
  if (status === 'closed' || status === 'archived') {
    return guardFail(
      ErrorCode.INVALID_STATE_TRANSITION,
      `Budget ist gesperrt (Status: ${status})`
    );
  }
  return guardPass();
}

// ============= FISCAL YEAR GUARDS =============

/**
 * Assert fiscal year is valid
 * @param year - The fiscal year to validate
 * @param currentYear - The current year (REQUIRED for idempotency)
 */
export function assertValidFiscalYear(year: number, currentYear: number): GuardResult {
  if (year < currentYear - 5 || year > currentYear + 2) {
    return guardFail(
      ErrorCode.VALIDATION_FAILED,
      `Ungültiges Geschäftsjahr: ${year}`
    );
  }
  return guardPass();
}

/**
 * Assert no duplicate budget for fiscal year
 */
export function assertNoDuplicateBudget(
  existingBudgetForYear: boolean
): GuardResult {
  if (existingBudgetForYear) {
    return guardFail(
      ErrorCode.ALREADY_EXISTS,
      'Ein Budget für dieses Geschäftsjahr existiert bereits'
    );
  }
  return guardPass();
}

// ============= COMPOSITE GUARDS =============

/**
 * Assert can create new budget
 * @param fiscalYear - The fiscal year for the budget
 * @param amount - The budget amount
 * @param existingBudgetForYear - Whether a budget already exists for this year
 * @param currentYear - The current year (REQUIRED for idempotency)
 */
export function assertCanCreateBudget(
  fiscalYear: number,
  amount: number,
  existingBudgetForYear: boolean,
  currentYear: number
): GuardResult {
  return combineGuards(
    assertValidFiscalYear(fiscalYear, currentYear),
    assertPositiveAmount(amount, 'Gesamtbudget'),
    assertNoDuplicateBudget(existingBudgetForYear)
  );
}

/**
 * Assert can update budget amount
 */
export function assertCanUpdateBudget(
  budget: { id?: string; status?: string } | null | undefined,
  newAmount: number,
  currentAllocationsSum: number
): GuardResult {
  return combineGuards(
    assertBudgetExists(budget),
    assertBudgetIsActive(budget?.status || 'draft'),
    assertValidBudgetAmount(newAmount, currentAllocationsSum)
  );
}

/**
 * Assert can create allocation
 */
export function assertCanCreateAllocation(
  budget: { id?: string; status?: string; total_budget?: number } | null | undefined,
  amount: number,
  existingAllocationsSum: number
): GuardResult {
  return combineGuards(
    assertBudgetExists(budget),
    assertBudgetIsActive(budget?.status || 'draft'),
    assertPositiveAmount(amount, 'Allokationsbetrag'),
    assertBudgetNotExceeded(amount + existingAllocationsSum, budget?.total_budget || 0)
  );
}
