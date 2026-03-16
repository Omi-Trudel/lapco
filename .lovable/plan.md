

## Fix: Dashboard Shows Hardcoded Budget Data for All Organizations

### Problem
The Dashboard (`/`) displays hardcoded mock budget data that is not org-aware:
1. **KPI Card** (Index.tsx line 88-93): Shows hardcoded `€3,763k`
2. **BudgetOverview component** (BudgetOverview.tsx): Shows 4 hardcoded budget categories with fake spend/budget amounts (M&A Advisory €1.2M/€1.5M, etc.)

When switching to the DH organization, these mock values still appear, giving the false impression that budget data exists.

### Solution
Replace the hardcoded data with real data from the database, using the existing `useBudget` and `useBudgetSummary` hooks which already filter by `activeOrgId`.

#### Changes

1. **`src/components/dashboard/BudgetOverview.tsx`**
   - Replace hardcoded `budgetData` array with data from `useBudget()` and `useBudgetAllocations()`
   - Show real allocations by matter type with actual spent vs allocated amounts
   - Return `null` or an empty state when no budget exists for the active org

2. **`src/pages/Index.tsx`** (KPI Cards section)
   - Replace the hardcoded Budget KPI card (`€3,763k`) with real data from `useBudgetSummary`
   - Replace the hardcoded Savings KPI card (`€473k`) with real data or hide when no data exists
   - Show `€0` or a placeholder when no budget exists for the current org

### Result
- DH org: Dashboard shows empty/zero budget state (correct — no budget created yet)
- Default Organization: Dashboard shows real budget data from the database
- No more misleading hardcoded values

