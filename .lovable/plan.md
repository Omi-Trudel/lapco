

## Problem

When a law firm is awarded a mandate from the Proposal Comparison page, no email is sent to the winning firm. The user wants:
1. An instruction email sent to the winning law firm after award
2. The link in that email must lead directly to the law firm's matter Kanban board (`/external/anbieter-board/:rfpId/:anbieterId?token=...`)

## Current State

- `acceptProposal` (in `enhancedProposalService.ts`) calls the `accept_rfp_proposal` RPC — updates statuses only, no email
- `confirmAwardMandate` (in `ProposalComparison.tsx`) and `handleAcceptProposal` (in `ExcelStyleComparisonTable.tsx`) both call `acceptProposal` but don't send emails
- The `send-rfp-emails` edge function already handles email sending with Resend and generates access tokens + board links — this pattern can be reused
- External board route: `/external/anbieter-board/:rfpId/:anbieterId?token=<access_token>`
- The `rfp_invitations` table already has `access_token` for each invited firm

## Plan

### 1. Create `send-instruction-email` Edge Function
New edge function in `supabase/functions/send-instruction-email/index.ts` that:
- Accepts `rfpId`, `anbieterId`, `mandateTitle`, `baseUrl` in the request body
- Looks up the anbieter's email and name from the `anbieter` table
- Looks up the existing `rfp_invitations` record to get the `access_token`
- Constructs a board link: `${baseUrl}/external/anbieter-board/${rfpId}/${anbieterId}?token=${access_token}`
- Sends an HTML email via Resend with the instruction notification and the direct board link
- Uses the same Resend pattern as `send-rfp-emails`

### 2. Update `ExcelStyleComparisonTable.tsx` — Send email after accept
After successful `acceptProposal`, invoke the new edge function:
```typescript
await supabase.functions.invoke('send-instruction-email', {
  body: {
    rfpId,
    anbieterId,
    mandateTitle: tableData.title,
    baseUrl: window.location.origin
  }
});
```

### 3. Update `ProposalComparison.tsx` — Send email after award
Same invocation in `confirmAwardMandate` after successful RPC call, using `proposalComparison.rfp_id`, `selectedWinner.id`, and the mandate title.

### Files to create/edit
- **Create**: `supabase/functions/send-instruction-email/index.ts`
- **Edit**: `src/components/proposals/ExcelStyleComparisonTable.tsx` (add email invoke after accept)
- **Edit**: `src/pages/ProposalComparison.tsx` (add email invoke after award)

