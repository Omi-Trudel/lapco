

## Root Cause

The "Test upload" personal template has `organization_id = NULL` in the database. When creating a mandate, the `loadTemplates` function filters personal templates with:

```sql
.eq("organization_id", activeOrgId)
```

Since `NULL` never equals any value, the template is excluded from the dropdown.

Your active organization is `fb47897b-92b3-4d55-9260-cc0ef65cfcb4`, but the template's `organization_id` is `NULL`.

## Fix

**Option A (Data fix):** Update the template record to set the correct `organization_id`. This is a one-line SQL update.

**Option B (Code fix):** In `src/pages/Mandates.tsx`, change the personal templates query (line 201) to also allow `NULL` organization IDs for personal templates owned by the current user. Since personal templates are already filtered by `owner_id = user.id`, the `organization_id` filter is redundant for them.

## Recommended Approach

Apply both fixes:

1. **Data fix** — Update the existing "Test upload" template to set `organization_id` to the correct value.
2. **Code fix** — Modify `loadTemplates` in `src/pages/Mandates.tsx` to use `.or()` filter for personal templates: match either the active org OR null org (since `owner_id` already ensures ownership). This prevents the issue from recurring when users create personal templates without an org context.

### Code Change (single file)

In `src/pages/Mandates.tsx` line 201, change the personal templates query from:
```typescript
let personalQuery = sb.from("personal_templates").select("*")
  .eq("organization_id", activeOrgId)
  .eq("owner_id", user.id)
  .eq("status_template", "active");
```
to:
```typescript
let personalQuery = sb.from("personal_templates").select("*")
  .eq("owner_id", user.id)
  .eq("status_template", "active")
  .or(`organization_id.eq.${activeOrgId},organization_id.is.null`);
```

This ensures personal templates with a missing org ID still appear for their owner.

