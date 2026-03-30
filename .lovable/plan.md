

## Add "Monthly Retainer" Fee Model

### Understanding

You want a 4th fee model option called **"Monthly Retainer"** added to the Fee Model dropdown in the work package drawer. When selected, two cards appear:

1. **"Monthly Retainer"** card — identical layout to the existing Fixed Fee card (€ currency input for the monthly retainer amount)
2. **"Monthly Retainer Hours"** card — a separate card with a numerical input field and "h" abbreviation to the right (like the €/h pattern in hourly rates)

This applies to ALL work package drawers across matters and Matter Scoping Templates.

### Files to Change

**1. `src/constants/pricingTypes.ts`** — Add `MONTHLY_RETAINER: 'monthly_retainer'` to all constant maps (values, labels, English labels, legacy mappings, color function).

**2. `src/types/workpackage.ts`** — Extend `pricing_type` union to include `'monthly_retainer'`. Add `monthly_retainer_amount?: number | null` and `monthly_retainer_hours?: number | null` to `pricing_details`.

**3. `src/components/shared/EnhancedWorkPackageDrawer.tsx`**:
- Add monthly retainer to `feeModelOptions` array
- Add state for `monthlyRetainerDisplay` (currency) and `monthlyRetainerHoursDisplay` (number)
- Initialize from `pricing_details` in the `useEffect`
- Add currency handlers for `monthly_retainer_amount` in `handleCurrencyFocus`/`handleCurrencyBlur`/`getCurrencyDisplayValue`
- Render two new cards when `pricing_type === 'monthly_retainer'`:
  - Card 1: "Monthly Retainer" with `€ [input]` (same as Fixed Fee card)
  - Card 2: "Monthly Retainer Hours" with `[input] h`
- Update `scanAllFields` to handle the new pricing type's fields

**4. `src/i18n/locales/en/mandates.json`** — Add translation keys: `drawer.feeModelMonthlyRetainer`, `drawer.monthlyRetainer`, `drawer.monthlyRetainerHelp`, `drawer.monthlyRetainerHours`, `drawer.monthlyRetainerHoursHelp`.

**5. `src/i18n/locales/de/mandates.json`** — Add German equivalents.

**6. `src/components/templates/MigratedTemplateWorkflowBoard.tsx`** — Add `'monthly_retainer'` to the pricing_type cast union.

### Technical Details

- The monthly retainer amount uses the same German currency formatting as Fixed Fee (`formatGermanCurrency`/`parseGermanCurrency`)
- The hours field is a plain numeric input (no currency formatting), with "h" text displayed to the right
- Both values stored in `pricing_details.monthly_retainer_amount` and `pricing_details.monthly_retainer_hours`
- Badge color: a new distinct color class (e.g. `bg-purple-100 text-purple-800`)

