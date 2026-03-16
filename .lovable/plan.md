

## Analysis: BUG-A4-04 + Enterprise "Invitation To" Multi-Email Field

### BUG-A4-04 Status
The hardcoded email bug was **already fixed** in a previous session. The current `handleSendTest` (line 450) uses `user?.email` from Supabase auth. No action needed here.

### Enterprise Feature: Multi-Email "Invitation To" Field

**Current state:**
- The `anbieter` table has a single `ansprechpartner` TEXT column storing JSON like `{"name": "...", "email": "..."}`
- The `send-rfp-emails` edge function parses this to extract one contact email per provider (lines 198-219)
- The `InviteLawFirms` component (Step 5) lets users select providers by checkbox but has no visibility into or control over recipient emails

**Proposed changes:**

### 1. Database Migration
Add a new `invitation_emails` column to the `anbieter` table:
```sql
ALTER TABLE anbieter ADD COLUMN IF NOT EXISTS invitation_emails TEXT[] DEFAULT '{}';
```
This stores multiple email addresses per provider (e.g., `{"partner@firm.com", "procurement@firm.com"}`).

### 2. Provider/Anbieter Management UI
- Add an "Invitation To" field in the provider detail/edit view where users can manage multiple email addresses per firm
- Display as a tag-input or multi-line email list with add/remove controls
- Validate email format on entry

### 3. InviteLawFirms Component (RFP Step 5)
- When a buyer selects firms to invite, show the `invitation_emails` for each selected firm
- Allow the buyer to review and optionally override which emails receive the invitation
- Pass the resolved email list to the RFP send flow

### 4. Edge Function `send-rfp-emails`
- Update provider query to include `invitation_emails`
- For each selected provider, send to **all** addresses in `invitation_emails` (falling back to `ansprechpartner.email` for backward compatibility)
- Create one `rfp_invitation` record per provider (not per email), but send the email to all listed addresses
- Track which emails were sent in the response

### 5. Backward Compatibility
- If `invitation_emails` is empty, fall back to the existing `ansprechpartner` JSON email
- Existing providers continue working without migration of their data

### Files to modify:
- **New migration**: Add `invitation_emails TEXT[]` column to `anbieter`
- **`src/components/rfp/InviteLawFirms.tsx`**: Show invitation emails per selected firm, allow review
- **`supabase/functions/send-rfp-emails/index.ts`**: Read `invitation_emails`, send to all addresses
- **Provider management UI** (likely in `src/pages/` or provider detail component): Add multi-email editor for the "Invitation To" field
- **`src/types/provider.ts`**: Add `invitation_emails?: string[]` to the Provider interface

