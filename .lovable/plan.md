

## Re-create "FP Master" Personal Template

### Situation
The previous migration for "FP Master" exists in `supabase/migrations/20260317130751_31b5bfac-ff58-4d5c-a445-66d83bd52fd4.sql` but was not applied — the template is absent from the `personal_templates` table.

### Plan
Re-execute the same SQL INSERT using the **insert tool** (data operation, not schema change):

- **Table**: `personal_templates`
- **Owner**: `7255ff76-b46c-48a1-9fa5-1a7f0125904a` (at@legal-operations.com)
- **Organization**: `fb47897b-92b3-4d55-9260-cc0ef65cfcb4` (Default Organization)
- **Name**: "FP Master"
- **Content**: 8 buckets, 33 work packages (full PSP covering engagement, structuring, SPA, carve-out, closing, special situations)
- **Source**: The existing migration file `20260317130751` contains the complete JSONB payload — we reuse it verbatim.

### Note
The other 3 FP templates (Competition, Employment, Vendor DD) are also missing from the DB. After this insertion, we should verify whether those need re-insertion too.

### No code file changes
Pure data insert into the database.

