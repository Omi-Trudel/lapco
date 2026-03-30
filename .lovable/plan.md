

## Investigation Results

**Root cause**: Work package `wp-6-4-warranty-defense` has status `draft` in the database. The `submitProposal` method (line 83-89 of `externalService.ts`) requires ALL work package submissions to be non-draft before allowing proposal submission.

**Database state** for invitation `4f0b5f7f-bdde-4f6c-a2f7-b73dac7312db`:
- `wp-2-1-vdd` → status: `final` ✓
- `wp-6-4-warranty-defense` → status: `draft` ✗ (blocking submission)

There's also a secondary issue: a `duplicate key constraint` error on board refresh after save, but it doesn't block the save itself.

## Fix Options

**Option A — Quick data fix**: Update the draft submission to `final` via a migration so you can proceed with the demo. This is a one-time fix.

**Option B — Code fix**: Change the submission logic so that when external counsel clicks "Submit Proposal," any remaining `draft` work packages are automatically promoted to `final` status before the validation check runs. This way partial submissions don't block the overall proposal.

### Recommended: Option B (code change)

**File: `src/services/externalService.ts`** (lines 82-89)

Before checking for draft submissions, auto-finalize them:

```typescript
// Auto-finalize any draft submissions before validation
const draftSubmissions = submissions.filter(sub => sub.status === 'draft');
if (draftSubmissions.length > 0) {
  const { error: updateError } = await supabase
    .from('external_work_package_submissions')
    .update({ status: 'final', submitted_at: new Date().toISOString() })
    .eq('rfp_invitation_id', invitationId)
    .eq('status', 'draft');
  
  if (updateError) {
    return { data: null, error: ErrorHandler.handleSupabaseError(updateError) };
  }
}
```

This removes the draft-blocking validation and auto-finalizes all work packages when the proposal is submitted, which aligns with the user intent — clicking "Submit Proposal" means everything is ready.

### Technical Details

- Only `src/services/externalService.ts` needs to change
- The duplicate key constraint error on refresh is cosmetic and doesn't affect functionality

