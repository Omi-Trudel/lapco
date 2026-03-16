

## Plan: Fix Template Drag-and-Drop Persistence

### Issues Found

1. **Company templates not loaded by `sort_order`** (line 94): Loads by `created_at` instead of `sort_order`, so reorder changes are lost on reload.

2. **Cross-section moves ignore destination index**: `handleMoveTemplate` always appends to the end of the target list. The `destination.index` from `handleDragEnd` is never passed through, so the template doesn't land at the dropped position.

3. **No sort_order recalculation after cross-section move**: After inserting into the target table, the sort_order of existing items at the destination isn't updated to make room.

### Fix

**Step 1 — Fix company template load order** (line 94):
Change `.order('created_at', { ascending: false })` to `.order('sort_order', { ascending: true })` matching personal templates.

**Step 2 — Pass destination index to `handleMoveTemplate`**:
Add `destinationIndex` parameter. After inserting into target table, update sort_order for all items in the destination list to reflect the new position.

**Step 3 — Update `handleDragEnd`**:
Pass `destination.index` to `handleMoveTemplate` calls.

**Step 4 — Optimistic UI update for cross-moves**:
Before the async call, immediately update both `companyTemplates` and `personalTemplates` state arrays so the UI reflects the move instantly, with rollback via `loadData()` on error.

