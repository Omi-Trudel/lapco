

## Create "FP Competition" Personal Template via SQL Insert

### Context
The uploaded file `fp_sea_competitionTemplate.ts` contains a complete `TemplateData` object with 6 buckets and 12 work packages for a Foodpanda SEA Competition & Merger Control template. We need to insert this as a personal template for user `at@legal-operations.com`.

### Data Points
- **User ID**: `7255ff76-b46c-48a1-9fa5-1a7f0125904a` (at@legal-operations.com)
- **Organization ID**: `fb47897b-92b3-4d55-9260-cc0ef65cfcb4` (Default Organization)
- **Table**: `personal_templates`

### What We'll Do

**Single SQL INSERT** into `personal_templates` with:
- `name`: "FP Competition"
- `description`: from the meta object in the uploaded file
- `owner_id`: the user's UUID
- `organization_id`: Default Organization UUID
- `matter_type`: "ma"
- `phases`: the full JSON from `FP_SEA_COMPETITION_TEMPLATE` (6 buckets, 12 work packages)
- `status_template`: "active"

No code changes needed — this is a data insert only. The template will immediately appear in the Personal Templates column on the Admin template tab for this user.

### No file changes
The `.ts` and `.jsx` files are reference material only. We don't need to add them to the codebase — the template data goes directly into the database as JSONB.

