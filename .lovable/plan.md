

# New "Instructed" Section on Mandates Page

## Problem
Mandates with status `instructed` are currently mixed into the "Active" section (line 71: `m.status === 'active' || m.status === 'instructed'`). They need their own dedicated section.

## Changes

### 1. `src/hooks/queries/useMandatesQuery.ts`
- Split `activeMandates` filter: remove `instructed` from it
- Add new `instructedMandates` filter: `m.status === 'instructed'`
- Export `instructedMandates` from the hook

### 2. `src/pages/Mandates.tsx`
- Add `instructedExpanded` state (default: `true`)
- Destructure `instructedMandates` from `useMandatesQuery()`
- Add new collapsible section **between Active and RfP sections** with:
  - Title: "Beauftragt" (instructed) with count
  - Badge: green-tinted "Beauftragt" badge
  - Cards showing: title, owner, matter type, awarded law firm, created date
  - Buttons: "Öffnen" (navigate to kanban), "Edit", "Archive", "Delete", and the **LPM "Projekt starten"** button
- Import `LPMActivationButton` component for the instructed cards

### Files

| File | Change |
|------|--------|
| `src/hooks/queries/useMandatesQuery.ts` | Separate `instructedMandates` from `activeMandates` |
| `src/pages/Mandates.tsx` | Add new "Beauftragt" collapsible section with instructed mandate cards |

