

## Root Cause Analysis — Two Separate Bugs

### Issue 1: Bidder (Big Law) sees NO work packages

**Root cause:** The `generateAnbieterBoards` function in `RFPReviewSend.tsx` (line 212-216) queries `mandate_work_packages` but gets **zero results** for this mandate, even though the DB has 2 rows.

The database confirms: `anbieter_rfp_boards.board_data` = `{ phases: [], work_packages: [] }` — empty boards were generated.

This is an **RLS issue**. The `mandate_work_packages` query at board generation time returned 0 rows, so the fallback `getMandateStructure` was used (which also returned empty), producing empty boards.

Looking at the flow: when the RFP is sent, the code queries `mandate_work_packages` with `.eq('mandate_id', ...)`. If the RLS policy on `mandate_work_packages` doesn't allow the sending user to read the rows (e.g., policy requires matching `owner_id` but the rows have no `owner_id` set, or the policy is too restrictive), the query silently returns 0 rows.

I need to verify the RLS on `mandate_work_packages`.

### Issue 2: Default Company user sees work packages but `document_upload_enabled` is `false`

**Root cause confirmed in the database:** The `mandate_work_packages` table stores the questions with `document_upload_enabled: false` for all 3 questions. The user checked the boxes, but the save flow reset them.

This is the **validator bug recurrence** — but in a different code path. The `MandateWorkPackageService.saveWorkPackage()` calls `standardWorkPackageToRow()` which serializes questions. However, the issue is that the `document_upload_enabled` checkbox value was never persisted to the `mandate_work_packages` row because the save happened **before** the validator fix, OR the template save flow strips the field.

Looking at the `prepareForStorage` function (workPackageService.ts line 160-163): it spreads `...q` which DOES preserve `document_upload_enabled`. The `fixQuestion` validator was already patched. So the checkbox values should persist now.

The most likely scenario: the user checked the boxes, but the save was done **before the validator fix was deployed**. The current DB data shows `document_upload_enabled: false` because the old validator stripped it. The anbieter boards were then generated from this already-stripped data.

### Fix Plan

**Fix 1: Investigate and fix RLS on `mandate_work_packages`** to ensure the RFP sender can read work packages for their mandate. Then regenerate the anbieter boards.

**Fix 2: No code fix needed** — the validator was already fixed. The user needs to re-check the upload boxes and re-save. The DB currently has `false` because it was saved before the fix.

**Fix 3: Add a "regenerate boards" mechanism** or re-send the RFP to push corrected data to anbieter boards.

### Steps

1. **Check RLS policies on `mandate_work_packages`** — query the database for existing policies
2. **Fix RLS** if the policy prevents the RFP sender from reading mandate work packages
3. **Verify the data flow**: after fixing RLS, the user should re-check upload boxes, save, and re-send the RFP (or we add a board regeneration button)

Let me present the actual fix after checking RLS — one moment, I need to query it first. But since I'm in plan mode, I'll note that the implementation should:

1. Check and fix `mandate_work_packages` RLS policies to allow authenticated users to read work packages for mandates they own (or belong to their organization)
2. Provide a way to regenerate anbieter boards after data corrections (e.g., a "Boards aktualisieren" button on the RFP page, or automatic regeneration on re-send)
3. Verify the `document_upload_enabled` field persists correctly end-to-end now that the validator is fixed

### Files to modify

| File | Change |
|------|--------|
| SQL Migration | Fix RLS on `mandate_work_packages` if broken |
| `src/components/rfp/RFPReviewSend.tsx` | Add logging to confirm work packages are found; potentially add board regeneration |

