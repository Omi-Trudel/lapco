

## Bug: "record new has no field version"

### Root Cause

A trigger `trigger_update_conflict_version` is attached to `mandate_work_packages` that runs `update_conflict_version()`. This function does `NEW.version = COALESCE(OLD.version, 0) + 1`, but the `mandate_work_packages` table has no `version` column. Every UPDATE fails.

### Fix

**SQL Migration:** Add the missing `version` column to `mandate_work_packages`:

```sql
ALTER TABLE public.mandate_work_packages
ADD COLUMN IF NOT EXISTS version INTEGER DEFAULT 1;
```

Single migration, no code changes needed. The existing trigger will then work correctly, incrementing the version on each update.

