

# Fix: Budget Commitment Not Created for Instructed Mandate

## Root Cause

When "Testmatter 25 March 26" was awarded, the `accept_rfp_proposal` DB function called `auto_create_budget_commitment`, which **requires an `approved` annual budget**. However, the org's 2026 budget (`067a8e7d-...`) has status `draft` — so the function returned early with "No approved annual budget found" and **no commitment was created**.

```text
accept_rfp_proposal → auto_create_budget_commitment
  → SELECT ... WHERE status = 'approved'  ← FINDS NOTHING (budget is 'draft')
  → Returns error silently
  → No budget_commitments row created
```

Additionally, there's no `ma` (M&A) allocation in this budget — only compliance, corporate, antitrust. The function would auto-create one, but it never gets that far due to the status filter.

## Fix (2 steps)

### 1. Update `auto_create_budget_commitment` DB function
- Change the budget lookup from `status = 'approved'` to `status IN ('approved', 'draft')` 
- This allows commitments to be tracked even while budgets are still being planned
- Order by `approved` first so approved budgets take priority

### 2. Retroactively create the missing commitment
- Run the `auto_create_budget_commitment` function for mandate `86042798-...` with TBV = 45,000
- This will auto-create an `ma` allocation and the commitment record

## Files / Changes

| Target | Change |
|--------|--------|
| DB function `auto_create_budget_commitment` | Allow `draft` budgets (migration) |
| Data fix | Execute `auto_create_budget_commitment` for the existing mandate |

No application code changes needed — the UI already reads from `budget_commitments`.

