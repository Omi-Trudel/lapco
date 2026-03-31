

# Phase 3: ExternalLPMBoard + Realtime + Presence

## What we're building

1. **ExternalLPMBoard** — A restricted Kanban view for law firms (sell-side) at `/external/mandate/:id/project`
2. **Realtime hook** — Live updates when tasks/comments/checklist items change
3. **Presence** — Show active users viewing the board (avatar row)

## Constraint
All changes are additive. No existing files are modified except `src/App.tsx` (1 new route) and i18n files (new keys).

---

## 1. ExternalLPMBoard page (`src/pages/ExternalLPMProject.tsx`)

- Wrapped in `ExternalAuthProvider` (same pattern as other external routes)
- Uses `useExternalAuth()` to get user + anbieter info
- Loads LPM phases and tasks via existing hooks, but **filters out `internal_only` tasks** client-side (RLS also enforces this server-side)
- Renders `LPMBoard` with restrictions:
  - **No drag-and-drop** between phases (no `onMoveTask`)
  - **No "Add Task" button** at phase level (no `onAddTask` for top-level)
  - Read-only phase headers
- Task drawer opens with `readOnly` partially — external users can:
  - Update status/progress on tasks assigned to their org
  - Add comments, attachments
  - Cannot change priority, visibility, assignee outside own org, or phase assignment

New component: `ExternalLPMBoard.tsx` wrapping `LPMBoard` with restricted props.

## 2. Restricted Board component (`src/components/lpm/ExternalLPMBoard.tsx`)

A thin wrapper that:
- Filters tasks to `visibility === 'shared'` only
- Disables drag-and-drop (passes no-op handlers)
- Hides "Add Task" buttons (passes no-op `onAddTask`)
- Passes `readOnly` context to child components
- Shows presence avatars

## 3. Realtime hook (`src/hooks/useLPMRealtime.ts`)

```typescript
useLPMRealtime(mandateId: string)
```
- Subscribes to Supabase Realtime on `lpm_tasks`, `lpm_checklist_items`, `lpm_task_comments`, `lpm_task_attachments` (INSERT/UPDATE/DELETE)
- On any change, invalidates the relevant TanStack Query cache keys (`lpm-tasks`, `lpm-checklist`, `lpm-comments`, `lpm-attachments`)
- Cleanup on unmount

## 4. Presence hook (`src/hooks/useLPMPresence.ts`)

```typescript
useLPMPresence(mandateId: string, userId: string, displayName: string)
```
- Joins Supabase Realtime presence channel `lpm-presence:{mandateId}`
- Tracks current user with `{ userId, displayName, joinedAt }`
- Returns `presenceUsers: { userId, displayName }[]`
- Cleanup on unmount

## 5. Presence UI (`src/components/lpm/LPMPresenceAvatars.tsx`)

- Row of small avatars (max 5 + "+N" overflow) showing users currently viewing the board
- Tooltip with display name on hover
- Placed in the board header area

## 6. Integration

- **`LPMProject.tsx`** (edit): Add `useLPMRealtime(mandateId)` and `useLPMPresence(...)` calls, add `LPMPresenceAvatars` in header
- **`ExternalLPMProject.tsx`** (new): Same realtime/presence integration
- **`App.tsx`** (edit): Add route `/external/mandate/:id/project` wrapped in `ExternalAuthProvider`

## 7. i18n additions

Add to `lpm.json` (both DE/EN):
```json
"external": {
  "title": "Project Board",
  "restricted": "You have limited editing rights",
  "backToDashboard": "Back to Dashboard"
},
"presence": {
  "viewing": "Currently viewing",
  "moreUsers": "+{{count}} more"
}
```

---

## Files to create
| File | Purpose |
|------|---------|
| `src/pages/ExternalLPMProject.tsx` | External page wrapper |
| `src/components/lpm/ExternalLPMBoard.tsx` | Restricted board wrapper |
| `src/hooks/useLPMRealtime.ts` | Realtime subscriptions |
| `src/hooks/useLPMPresence.ts` | Presence tracking |
| `src/components/lpm/LPMPresenceAvatars.tsx` | Presence avatar row |

## Files to edit (additive only)
| File | Change |
|------|--------|
| `src/App.tsx` | Add 1 route + 2 imports |
| `src/pages/LPMProject.tsx` | Add realtime + presence hooks + avatar component |
| `src/i18n/locales/de/lpm.json` | Add `external` + `presence` keys |
| `src/i18n/locales/en/lpm.json` | Add `external` + `presence` keys |

**7 total files touched. 5 new, 4 edited. Zero existing behavior modified.**

