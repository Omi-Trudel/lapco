

# LPM Kanban Board — Phase 1 Implementation Plan

## Constraint
**No existing functionality will be changed.** All new code is additive: new files, new routes, new DB tables. Existing components, pages, hooks, and services remain untouched.

---

## 1. Database Migration (1 file)

Create `supabase/migrations/..._lpm_tables.sql` with:
- 4 enum types (`lpm_task_status`, `lpm_task_priority`, `lpm_milestone_status`, `lpm_visibility`)
- 10 new tables: `lpm_project_settings`, `lpm_phases`, `lpm_tasks`, `lpm_checklist_items`, `lpm_task_comments`, `lpm_task_attachments`, `lpm_task_dependencies`, `lpm_activity_log`, `lpm_milestones`, `lpm_time_entries`
- Indexes on all foreign keys and common query patterns
- RLS policies: org-member access for buy-side, visibility-filtered access for sell-side (via rfp_invitations chain)
- Triggers: auto-progress calculation (subtask-based, checklist-based), activity log on task updates
- Functions: `calculate_work_package_progress`, `calculate_phase_progress`, `calculate_mandate_progress`

All as specified in the prompt. No changes to existing tables.

---

## 2. TypeScript Types (1 new file)

Create `src/types/lpm.ts` — interfaces for all LPM entities matching the DB schema. No modifications to existing `src/types/workpackage.ts`.

---

## 3. Hooks (4 new files)

- `src/hooks/useLPMActivation.ts` — reads `anbieter_rfp_boards.board_data` from the accepted invitation, transforms phases/work packages into `lpm_phases` + `lpm_tasks` entries, creates `lpm_project_settings`
- `src/hooks/useLPMTasks.ts` — TanStack Query CRUD for `lpm_tasks`
- `src/hooks/useLPMPhases.ts` — TanStack Query CRUD for `lpm_phases`
- `src/hooks/useLPMProgress.ts` — client-side progress aggregation

---

## 4. Components (7 new files)

All in `src/components/lpm/`:

- **`LPMActivationButton.tsx`** — "Projekt starten" button + confirmation dialog. Visible only when `mandate.status === 'instructed'`, user is owner, no active LPM project. After activation, navigates to `/mandates/:id/project`.
- **`LPMBoard.tsx`** — Main Kanban layout. Phase columns + drag-and-drop via `@dnd-kit`. Summary bar at top. Filter bar. "+ Task" button per column.
- **`LPMPhaseColumn.tsx`** — Single column with phase title, progress bar, task cards.
- **`LPMTaskCard.tsx`** — Compact card: title, progress bar, assignee avatar, due date, priority badge, attachment/comment counts, visibility icon, sub-task count.
- **`LPMSummaryBar.tsx`** — 4 KPI cards: overall progress (circle), open tasks count, overdue tasks count (red), next deadline.
- **`LPMFilterBar.tsx`** — Filter dropdowns (assignee, priority, status, due date, tags, visibility) + text search. Active filters shown as removable badges.
- **`LPMProgressBar.tsx`** — Reusable progress bar with color coding (green ≥75%, yellow 25-74%, red <25%).

---

## 5. Page (1 new file)

Create `src/pages/LPMProject.tsx` — wrapper page with Sidebar + Header (same layout pattern as `MandateBoard.tsx`), loads LPM data by `mandate_id` from URL params, renders `LPMBoard`.

---

## 6. Routing (1 edit — additive only)

Add to `src/App.tsx` (before the catch-all route):
```tsx
<Route path="/mandates/:id/project" element={<LPMProject />} />
```

This is the only edit to an existing file — a single new route line. No existing routes are modified.

---

## 7. Integration with MandateBoard (1 edit — additive only)

Add `LPMActivationButton` to `src/pages/MandateBoard.tsx` in the header area, conditionally rendered. This adds a button; it does not modify or remove any existing UI elements.

---

## 8. i18n (2 new files + 1 edit)

- Create `src/i18n/locales/de/lpm.json` and `src/i18n/locales/en/lpm.json` with all LPM labels
- Add `lpm` namespace import to `src/i18n/index.ts` (additive — adds 2 imports and 2 entries to the resources object)

---

## Summary of changes to existing files

| File | Change | Risk |
|------|--------|------|
| `src/App.tsx` | Add 1 route + 1 import | None — additive |
| `src/pages/MandateBoard.tsx` | Add activation button in header | None — conditional render, existing UI untouched |
| `src/i18n/index.ts` | Add lpm namespace | None — additive |

**14 new files created. 3 existing files edited (additive only). Zero existing behavior modified.**

