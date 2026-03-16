

## Plan: Scope Item Move & Delete with Confirmation

### What Changes

The `EditableScopeSection` component (used everywhere for in_scope/out_of_scope) will be enhanced with two new capabilities for buyers:

1. **Move items between scopes**: Each item gets an arrow icon to move it from In Scope → Out of Scope and vice versa
2. **Delete with confirmation**: The existing X button triggers a `DeleteConfirmationDialog` before removing the item
3. **Bidder restriction**: Both features are disabled when `readOnly=true` (already the case for bidders via `mode === 'bidder'`)

### Components Affected

**`src/components/ui/editable-scope-section.tsx`** — Core changes:
- Add new props: `onMoveItem?: (index: number) => void` and `moveTooltip?: string` (e.g. "Move to Out of Scope")
- Add delete confirmation dialog state; wrap existing remove logic with the dialog
- Add a move arrow button (e.g. `ArrowRightLeft` icon) next to each item that calls `onMoveItem`
- Both buttons hidden when `readOnly=true`

**`src/components/shared/EnhancedWorkPackageDrawer.tsx`** (lines 882-905) — Wire up move:
- In Scope section: `onMoveItem` removes from `in_scope`, appends to `out_of_scope`
- Out of Scope section: `onMoveItem` removes from `out_of_scope`, appends to `in_scope`

**`src/components/external/ExternalWorkPackageDrawer.tsx`** (lines 475-491) — Same wiring for the external/bidder drawer. Bidders already get `readOnly={mode === 'bidder'}` so no move/delete buttons appear.

### No other files need changes
The `EditableScopeSection` is the single source component used across all templates (personal, company, system) and all drawers. Enhancing it once applies everywhere.

### Bidder Protection
- `readOnly=true` already hides all interactive controls in `EditableScopeSection`
- `ExternalWorkPackageDrawer` sets `readOnly={mode === 'bidder'}` — no change needed
- `EnhancedWorkPackageDrawer` uses `readOnly={isReadOnly}` — no change needed

### Implementation Steps

1. **Edit `editable-scope-section.tsx`**: Add `onMoveItem` prop, delete confirmation dialog, move button
2. **Edit `EnhancedWorkPackageDrawer.tsx`**: Pass `onMoveItem` handlers to both scope sections
3. **Edit `ExternalWorkPackageDrawer.tsx`**: Pass `onMoveItem` handlers (buyer mode only)

