

## Problem

The Panel RFP template is **not in the database**. All other templates (M&A, Fintech, etc.) exist in `company_templates`, but the Panel RFP does not.

**Root cause:** In `seedPanelRfpTemplate.ts` line 29, the insert uses `status_template: 'active'` instead of `status: 'active'`. The `status` column is a required enum, so the insert either fails silently or inserts with a null status that gets rejected. Either way, the template never appears.

## Fix

**File: `src/utils/seedPanelRfpTemplate.ts`** — Change `status_template: 'active'` to `status: 'active'` on line 29.

That single fix will make the auto-seed succeed on next page load, and the template will appear as a card in Unternehmensvorlagen exactly like all other templates.

