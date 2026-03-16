

## Fix BUG-A6-01: Stop freeze-and-copy, update mandate in-place

### Problem
`accept_rfp_proposal` archives the original mandate (hiding it from all views) and creates a new copy with "(Active)" suffix. The user's working mandate disappears.

### Root Cause
Lines 57-84 of the function freeze the original mandate (`is_proposal_template=true`, `status='archived'`) and INSERT a new mandate with `title || ' (Active)'`. Since `getMandatesForUser` filters `is_proposal_template = false`, the original vanishes.

### Fix: Single migration to replace `accept_rfp_proposal`

Replace the freeze-and-copy logic with an in-place update:

1. **Remove**: The `UPDATE mandates SET is_proposal_template = true, status = 'archived'` block
2. **Remove**: The `INSERT INTO mandates ... title || ' (Active)'` block
3. **Replace with**: `UPDATE mandates SET status = 'instructed', source_rfp_id = _rfp_id WHERE id = v_mandate_id`
4. **Change work package insertion** to use `v_mandate_id` (original) instead of `v_new_mandate_id`
5. **Return** `mandate_id` instead of `original_mandate_id` + `new_active_mandate_id`
6. **Budget commitment**: Pass `v_mandate_id` instead of `v_new_mandate_id`

### Caller update

**`src/services/enhancedProposalService.ts`** — The `acceptProposal` method reads the response and may navigate to `new_active_mandate_id`. Update it to use the single `mandate_id` from the new response shape.

### Files to modify
- **New migration**: `DROP FUNCTION` + `CREATE OR REPLACE FUNCTION accept_rfp_proposal` with in-place logic
- **`src/services/enhancedProposalService.ts`**: Update response handling after `accept_rfp_proposal` RPC call

### Cleanup of existing bad data
- A repair query to un-hide any mandates that were incorrectly frozen: `UPDATE mandates SET is_proposal_template = false, status = 'instructed' WHERE is_proposal_template = true AND frozen_at IS NOT NULL AND active_copy_of IS NULL`
- Delete orphaned "(Active)" copy mandates if they exist, or merge them back

