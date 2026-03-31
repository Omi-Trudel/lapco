

## Matter Types & Work Types Administration

### What exists today
- `matter_types` table with columns: `id`, `matter_type` (code), `matter_name`, `matter_description`
- Matter types are used across the app (Mandates, RFPs, Templates, Vorlagen) but are not admin-editable — they're managed directly in the database
- No `work_types` concept exists yet

### What we'll build

**1. Database: New `work_types` table**

```sql
CREATE TABLE public.work_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  matter_type_id UUID NOT NULL REFERENCES public.matter_types(id) ON DELETE CASCADE,
  work_type_code TEXT NOT NULL,
  work_type_name TEXT NOT NULL,
  work_type_description TEXT,
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(matter_type_id, work_type_code)
);
```
With RLS policies for authenticated users (read) and admin-only (write).

**2. New Admin Tab: "Rechtsgebiete & Arbeitstypen" (Matter & Work Types)**

A new tab on the Admin panel (`/admin?tab=matter-types`) with:

- **Left panel**: List of all matter types with add/edit/delete buttons
- **Right panel**: When a matter type is selected, shows its work types with add/edit/delete
- Inline editing with dialog modals for create/edit
- Confirmation dialog before delete (cascading warning for matter types with work types)

New component: `src/components/admin/MatterWorkTypeAdmin.tsx`

**3. Update Admin page**

- Add 7th tab to the `TabsList` (grid-cols-7)
- Wire up the new component
- Add i18n keys for both EN and DE

**4. Update Mandate creation**

- After user selects a matter type, show a second dropdown for work type (filtered by selected matter type)
- Work type becomes a required field on mandate creation
- Add `work_type_id` column to `mandates` table (nullable FK to `work_types`)

### Files to create/edit
- **Migration**: New `work_types` table + `mandates.work_type_id` column
- **Create**: `src/components/admin/MatterWorkTypeAdmin.tsx`
- **Edit**: `src/pages/Admin.tsx` (add tab)
- **Edit**: `src/pages/Mandates.tsx` (add work type selector)
- **Edit**: `src/i18n/locales/de/admin.json` and `src/i18n/locales/en/admin.json`

