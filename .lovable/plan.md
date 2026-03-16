

## Plan: New "Buy-side" Organization for UAT

### Current State Analysis

**Organizations in the system:**
- `Contoso` (08a02237...) — development/test org
- `lopco` (c5857388...) — development/test org  
- `Default Organization` (fb47897b...) — holds all 11 company templates

**Tenant isolation status:**

| Area | Isolated by org_id? | Mechanism |
|------|---------------------|-----------|
| Mandates | Yes | `organization_id` column + RLS |
| Company Templates | Yes | `organization_id` + RLS via `organization_users` |
| Matter Templates | Yes | `organization_id` + RLS |
| Personal Templates | Yes | `organization_id` + `owner_id` |
| RFPs | Inherited | Via `mandates.organization_id` join in RLS |
| Invoices | Inherited | Via `mandates` join in RLS |
| Work Packages | Inherited | Via `mandates` join in RLS |
| Budgets | Yes | `organization_id` column + RLS |
| Message Threads | Inherited | Via `rfp_id` chain |
| **Anbieter (Law Firms)** | **NO — shared globally** | All authenticated users can view |
| **Auctions** | **Partial** | Owner-based + participant-based, no org filter |

### Critical Issue: Anbieter are Global

The `anbieter` table has no `organization_id`. All law firms are visible to all authenticated users. This is architecturally intentional (law firms exist across tenants), but the new Buy-side customer will see all existing law firms (Meridian, newlaw, BigLaw, etc.).

**Decision needed:** Is this acceptable for UAT, or should anbieter also be org-scoped?

### Implementation Steps

#### Step 1: Create the new Organization (SQL migration)
```sql
INSERT INTO organizations (id, name)
VALUES (gen_random_uuid(), 'Buy-side Customer');
```

#### Step 2: Create UAT User Account(s)
- Create user(s) via Supabase Auth Dashboard
- Assign to new org in `organization_users` with role `admin`
- Assign system-level role in `user_roles`

#### Step 3: Provision Company Templates for the new Org
All 11 existing company templates are tied to `Default Organization`. The new org needs its own copies. SQL migration will duplicate all templates with the new `organization_id`.

#### Step 4: Fix Template Provisioning SQL
Current template migration inserts use hardcoded `organization_id` for Default Organization. New migration will insert copies for the Buy-side org.

#### Step 5: Verify RLS Isolation (audit checklist)
Confirm that a user logged into the Buy-side org cannot see:
- Mandates from other orgs
- RFPs from other orgs
- Invoices from other orgs
- Templates from other orgs
- Budget data from other orgs

### What the Buy-side User Will See

- **Dashboard:** Empty (no mandates, no RFPs, no budget data)
- **Templates (Vorlagen):** Full set of 11 company templates (newly provisioned)
- **Anbieter:** All existing law firms (global — by design)
- **All features:** Fully functional, ready to create new mandates, RFPs, etc.

### Scope of Changes

1. **One SQL migration**: Create org + duplicate company templates
2. **Manual step**: Create user account(s) in Supabase Auth + assign roles
3. **No code changes needed** — the application already scopes queries by `activeOrgId` from `OrganizationProvider`

### Risk Assessment

- **Low risk:** Mandates, RFPs, invoices, budgets are already org-isolated via RLS
- **Medium risk:** Anbieter visibility is global — acceptable for UAT but needs discussion for production
- **Verify:** The `ensure_user_has_organization` trigger auto-assigns new users to "Default Organization" — this must be bypassed or the user must be re-assigned after creation

