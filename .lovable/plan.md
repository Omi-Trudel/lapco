

# Status-Inkonsistenzen bereinigen

## Problem

Der Mandate-Status ist an 6 Stellen definiert — jede mit einem anderen Set:

| Stelle | Status-Werte |
|--------|-------------|
| `src/types/index.ts` (Mandate) | `active, rfpd, archived, instructed` |
| `src/types/mandate.ts` (MandateWithMembers) | `active, rfpd, archived, instructed` |
| `src/types/interfaces.ts` (Mandate) | `active, archived, completed` |
| `src/domain/mandates/index.ts` (Rules) | `draft, active, in_progress, rfpd, instructed, completed, cancelled, archived` |
| `src/domain/rfps/index.ts` (MandateStatus) | `active, rfpd, archived, instructed` |
| `src/api/mandates.api.ts` (ToggleMandateStatusParams) | `active, rfpd, archived` |

## Canonical Status Set

Based on the DB function `accept_rfp_proposal` and actual usage, the real lifecycle is:

```text
active → rfpd → instructed → archived
```

- **active**: New mandate, editable, can launch RFP
- **rfpd**: RFP sent, awaiting proposals
- **instructed**: RFP awarded, law firm selected (can start LPM project)
- **archived**: Terminal state

Statuses `draft`, `in_progress`, `completed`, `cancelled` are **never used** in the DB or UI and will be removed.

## Changes

### 1. Create shared status type (`src/types/index.ts`)

Add a canonical type and re-use it everywhere:
```typescript
export type MandateStatus = 'active' | 'rfpd' | 'archived' | 'instructed';
```

Update the `Mandate` interface to use `status: MandateStatus` (already correct, just extract the type).

### 2. Fix `src/types/interfaces.ts`

Change `Mandate.status` from `'active' | 'archived' | 'completed'` to `MandateStatus` (imported from `src/types/index.ts`).

### 3. Fix `src/types/mandate.ts`

Import and use `MandateStatus` in both `MandateWithMembers` and `AccessManagementFormData`.

### 4. Fix `src/domain/mandates/index.ts`

Replace the 3 status arrays with the canonical set:
- `MANDATE_TERMINAL_STATUSES` → `['archived']`
- `MANDATE_ACTIVE_STATUSES` → `['active', 'rfpd', 'instructed']`
- `MANDATE_EDITABLE_STATUSES` → `['active', 'rfpd', 'instructed']`

Update `getMandateStatusTransitions`:
- Remove `draft`, `in_progress`, `completed` cases
- `active` → `['rfpd', 'archived']`
- `rfpd` → `['active', 'archived']` (can withdraw RFP)
- `instructed` → `['active', 'archived']`

### 5. Fix `src/api/mandates.api.ts`

Add `'instructed'` to `ToggleMandateStatusParams.status`:
```typescript
status: MandateStatus;
```

### 6. Fix `src/domain/rfps/index.ts`

Import `MandateStatus` from `src/types/index.ts` instead of re-declaring it. Update `getMandateNextStatuses` to include `instructed` transitions.

---

## Files to edit

| File | Change |
|------|--------|
| `src/types/index.ts` | Export `MandateStatus` type |
| `src/types/interfaces.ts` | Import + use `MandateStatus` |
| `src/types/mandate.ts` | Import + use `MandateStatus` |
| `src/domain/mandates/index.ts` | Fix status arrays + transitions |
| `src/domain/rfps/index.ts` | Import `MandateStatus`, remove duplicate |
| `src/api/mandates.api.ts` | Use `MandateStatus` in params |

**6 files edited. 0 new files. No behavioral changes — only type alignment.**

