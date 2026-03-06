

## Problem

1. The Panel RFP template was never inserted into `company_templates` — the seed button exists but was apparently not clicked or failed silently.
2. The matter type filter dropdown in Vorlagen.tsx doesn't include "panel" as an option, so the template would be hidden when filtering.

## Fix

### Step 1: Insert the template via SQL migration
Insert the Panel RFP template directly into `company_templates` using a SQL migration, using the data from `src/data/panelRfpTemplate.ts`. This ensures it exists immediately without requiring a button click.

### Step 2: Add "panel" to the matter type filter
Add a `<SelectItem value="panel">Panel RFP</SelectItem>` option to the filter dropdown in `src/pages/Vorlagen.tsx` (around line 320).

### Step 3: Remove the seed button
Remove the "Panel RFP Vorlage erstellen" button from the company templates tab header since the template will already exist. Clean up `handleSeedPanelRfp` and related imports.

### Files to modify
| File | Change |
|------|--------|
| SQL Migration | Insert Panel RFP template into `company_templates` |
| `src/pages/Vorlagen.tsx` | Add "panel" filter option, remove seed button |

