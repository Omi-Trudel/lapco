

## Enable Drag-and-Drop: System Templates → Company Templates (Copy)

### What's happening now

The Admin template tab has three Kanban columns (System, Company, Personal) with drag-and-drop via `react-beautiful-dnd`. Currently, `handleDragEnd` only handles:
- Reorder within Personal
- Reorder within Company
- Move between Company ↔ Personal

Dragging from the **System** column is silently ignored — there's no handler for `source.droppableId === 'system'`.

### What we'll change

**File: `src/components/admin/TemplateManager.tsx`**

1. **Add a handler in `handleDragEnd`** for `system → company` drops (admin only):
   - When a system template is dropped onto the Company column, **copy** it (not move) using the existing `handleCopyTemplate(template, 'system', 'company')` function — which already handles `source_system_template_id` tracking and inserting into `company_templates`.
   - The system template stays in place (copy semantics, not move).
   - Non-admin users: the drop is ignored (no-op).

2. **Add visual drop-zone feedback on the Company column** when dragging from System — this already works partially via `snapshot.isDraggingOver` styling on the Company `Droppable`.

3. **Make System template cards draggable only for admins** — currently they render via `DraggableTemplateCard` but have no useful drop target. We keep them draggable for admins; for non-admins, the drag grip could be hidden or disabled.

### Code changes (single file)

In `handleDragEnd` (~line 370-416), add after the personal→company block:

```typescript
// Copy from system to company (admin only)
if (source.droppableId === 'system' && destination.droppableId === 'company') {
  if (!isAdmin) {
    toast.error('Nur Administratoren können Systemvorlagen kopieren');
    return;
  }
  const template = systemTemplates.find((t) => t.id === draggableId);
  if (template) {
    await handleCopyTemplate(template, 'system', 'company');
  }
  return;
}
```

This reuses the existing `handleCopyTemplate` which already:
- Creates a copy in `company_templates` with `source_system_template_id` set
- Shows a success toast
- Reloads the data

No database changes needed — the copy function and RLS policies already support this flow.

