

## Current State: Template Visibility & Edit Permissions (RLS Analysis)

### 1. Personal Templates (`personal_templates`)

| Policy | Operation | Who |
|--------|-----------|-----|
| "Users can view personal templates in their org" | SELECT | **Any org member** in the same `organization_id` |
| "Org admins can view all personal templates in their org" | SELECT | Org admins (redundant with above) |
| "Users can manage their own personal templates" | ALL (CRUD) | **Owner only** (`owner_id = auth.uid()`) |

**Problem**: Every colleague in the org can **see** all personal templates (violates confidentiality). Only the owner can edit — that part is correct.

**Required change**: Drop the org-wide SELECT policy so only the owner can see their own templates. Keep the admin oversight SELECT if desired for administrative purposes.

---

### 2. Company Templates (`company_templates`)

| Policy | Operation | Who |
|--------|-----------|-----|
| "Organization members can view company templates" | SELECT | Any org member ✅ |
| "Organization admins can manage company templates" | ALL | Org admins + systemadmins ✅ |
| "Organization members can update company templates" | UPDATE | **Any org member** ❌ |
| "Organization members can delete company templates" | DELETE | **Any org member** ❌ |
| "MVP: Any authenticated user can create company templates" | INSERT | **Any authenticated user** ❌ |

**Problem**: Any org member (and even any authenticated user for INSERT) can update, delete, and create company templates. This should be restricted to org admins only.

**Required change**: Drop the overly permissive UPDATE, DELETE, and INSERT policies. The existing "Organization admins can manage company templates" (ALL) policy already covers admin CRUD correctly.

---

### 3. System Templates (`system_templates`)

| Policy | Operation | Who |
|--------|-----------|-----|
| "All authenticated users can view system templates" | SELECT | Any authenticated user |
| "Only systemadmins can manage system templates" | ALL | Systemadmins only |

**Current state**: Any authenticated user can see system templates; only systemadmins can edit. The requirement says org admins should be able to see and copy (move) system templates to company templates — this works because SELECT is open and the "copy" operation is an INSERT into `company_templates`, not a modification of `system_templates`. ✅

---

### 4. Frontend (`TemplateWorkflow.tsx`)

The `readOnly` flag is set to `true` for system templates and for matter templates not owned by the user. But for company/personal templates, `isReadOnly` defaults to `false` for all users — there's no org admin check for company templates on the frontend.

---

### Summary of Required Fixes

| Template Type | Current Issue | Fix |
|---------------|--------------|-----|
| **Personal** | All org members can SELECT | Drop "Users can view personal templates in their org" policy |
| **Company** | Any org member can UPDATE/DELETE; any auth user can INSERT | Drop 3 permissive policies (the admin ALL policy already covers CRUD) |
| **Company (frontend)** | No read-only enforcement for non-admins | Add `isReadOnly` check using `useOrganizationAdmin` in `TemplateWorkflow.tsx` |
| **System** | Correct as-is | No changes needed |

### Implementation Steps

1. **SQL Migration** — Drop 4 policies:
   - `DROP POLICY "Users can view personal templates in their org" ON personal_templates`
   - `DROP POLICY "Organization members can update company templates" ON company_templates`
   - `DROP POLICY "Organization members can delete company templates" ON company_templates`
   - `DROP POLICY "MVP: Any authenticated user can create company templates" ON company_templates`

2. **Frontend** — In `TemplateWorkflow.tsx`, for company templates set `isReadOnly = !isAdmin` using the existing `useOrganizationAdmin` hook.

3. **Admin TemplateManager** — Hide edit/delete buttons for non-admin users on company template cards; hide drag handles on company templates for non-admins.

