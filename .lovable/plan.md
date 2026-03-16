

## Fix: Enable System Template Dragging for Admins

### Problem
Line 629 in `TemplateManager.tsx` sets `isDraggable = type === 'company' || type === 'personal'`, which makes system template cards completely non-draggable. The `handleDragEnd` handler for `system → company` (lines 417-428) is unreachable.

### Solution
**File: `src/components/admin/TemplateManager.tsx`**

Update the `isDraggable` logic to also allow system cards when the user is an admin:

```typescript
// Line 629 — change from:
const isDraggable = type === 'company' || type === 'personal';

// To:
const isDraggable = type === 'company' || type === 'personal' || (type === 'system' && isAdmin);
```

Also update the grip icon visibility (line 649) to show the drag handle for system cards when admin:

```typescript
// From:
{((type === 'personal') || (type === 'company' && isAdmin)) && <GripVertical ... />}

// To:
{((type === 'personal') || ((type === 'company' || type === 'system') && isAdmin)) && <GripVertical ... />}
```

Two line changes, same file. No other modifications needed — the `handleDragEnd` handler and `handleCopyTemplate` function are already correct.

