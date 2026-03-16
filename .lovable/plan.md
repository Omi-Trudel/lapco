

## Fix BUG-A5-01: Total price is 0 for Aufwand work packages

### Problem
In `src/pages/ProposalComparison.tsx`, the proposal-building logic (lines 98-157) has two issues:
1. **Aufwand items get `item_price: null`** (line 134) — the `indicative_amount` from submission data is never extracted
2. **`total_price` uses only `total_festpreis_amount`** (line 148) — ignoring Aufwand contributions entirely

### Fix

**File: `src/pages/ProposalComparison.tsx`**

1. **Lines 123-126** — When processing Aufwand items, also extract `indicative_amount` and set it as `itemPrice`:
```typescript
} else if (submissionData.hourly_rates) {
  feeModel = 'Aufwand';
  hoursEstimate = submissionData.hours_estimate;
  // Use indicative_amount as the item price for Aufwand WPs
  const indicative = submissionData.indicative_amount 
    || submissionData.indikative_gesamtsumme 
    || submissionData.estimated_total;
  if (indicative) {
    itemPrice = typeof indicative === 'number' ? indicative : parseFloat(String(indicative)) || null;
  }
  Object.assign(rateMatrix, submissionData.hourly_rates);
}
```

2. **Also handle Cap pricing** — currently there's no `cap` branch. Add after the Aufwand block:
```typescript
if (submissionData.cap_amount) {
  feeModel = 'Cap';
  itemPrice = typeof submissionData.cap_amount === 'number' 
    ? submissionData.cap_amount 
    : parseFloat(String(submissionData.cap_amount)) || null;
}
```

3. **Line 148** — Compute `total_price` from items instead of the misleadingly-named `total_festpreis_amount`:
```typescript
total_price: items.reduce((sum, item) => sum + (item.item_price || 0), 0),
```

This ensures the total is: **Σ Festpreis + Σ Cap + Σ Indikativer Gesamtbetrag (Aufwand)** — matching the `enhancedProposalService.ts` calculation logic.

