

## Plan: Rename Organization & Assign Admin Role

### What needs to happen

1. **Rename** "Buy-side Customer" → "DH" (org ID: `a1b2c3d4-e5f6-7890-abcd-ef1234567890`)
2. **Add** user `at@legal-operations.com` (ID: `7255ff76-b46c-48a1-9fa5-1a7f0125904a`) as **admin** to the "DH" organization

### Current state

The user `at@legal-operations.com` is already admin in:
- Contoso
- lopco  
- Default Organization

They are **not yet** a member of the new "Buy-side Customer" / "DH" organization.

### Implementation

A single SQL migration with two statements:

```sql
-- Rename organization
UPDATE organizations SET name = 'DH' WHERE id = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';

-- Add user as admin to DH org
INSERT INTO organization_users (user_id, organization_id, role)
VALUES ('7255ff76-b46c-48a1-9fa5-1a7f0125904a', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'admin')
ON CONFLICT (user_id, organization_id) DO UPDATE SET role = 'admin';
```

No code changes required — the `OrganizationSwitcher` will automatically show "DH" as a selectable organization once the data is in place.

