

## Root Cause

The `rfp_invitations_status_check` constraint only allows these values:
`pending`, `accessed`, `submitted`, `conflict_identified`, `completed`, `accepted`

When you accept a bid, the `accept_rfp_proposal` database function does two things:
1. Sets the winning bidder's status to `'accepted'` ✓ (allowed)
2. Sets all **other** bidders' status to `'rejected'` ✗ (**not allowed** by the constraint)

This is why the error fires — `'rejected'` is missing from the check constraint.

## Fix

**Single migration** to add `'rejected'` to the check constraint:

```sql
ALTER TABLE public.rfp_invitations
  DROP CONSTRAINT rfp_invitations_status_check;

ALTER TABLE public.rfp_invitations
  ADD CONSTRAINT rfp_invitations_status_check
  CHECK (status = ANY (ARRAY[
    'pending', 'accessed', 'submitted', 
    'conflict_identified', 'completed', 
    'accepted', 'rejected'
  ]));
```

No code changes needed — the database function already uses `'rejected'`, it just wasn't permitted by the constraint.

