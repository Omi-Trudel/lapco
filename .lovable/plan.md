

## Fix BUG-A1-03 + Add "instructed" mandate status

### Problem
1. **won_count hardcoded to 0** — `providerService.ts:78` never queries actual wins
2. **No "instructed" status** — when a bidder is awarded, the new mandate gets status `active` instead of `instructed`

### Changes

**1. DB Migration — Add `instructed` to `mandate_status` enum**
```sql
ALTER TYPE mandate_status ADD VALUE IF NOT EXISTS 'instructed';
```

**2. DB Migration — Update `accept_rfp_proposal` function**
- Line 250 currently sets `'active'` for the new mandate → change to `'instructed'`
- This is the only place where awarded mandates are created

**3. Fix won_count in `providerService.ts`**
- Replace hardcoded `const wonCount = 0` (line 78) with a real query:
```sql
SELECT count(*) FROM rfp_invitations
WHERE anbieter_id = providerId AND status = 'accepted'
```
- This counts all RFP invitations where the provider was the winning bidder

**4. Update domain status rules in `src/domain/mandates/index.ts`**
- Add `'instructed'` to `MANDATE_ACTIVE_STATUSES` (line 87)
- Add `'instructed'` to `MANDATE_EDITABLE_STATUSES` (line 88)  
- Add transition from `'instructed'` in `getMandateStatusTransitions` (e.g. → `['active', 'completed', 'archived']`)

**5. Update `src/domain/rfps/index.ts`**
- Add `'instructed'` to `MandateStatus` type (line 34)

**6. No UI changes needed**
- `ProviderCard.tsx` already renders `provider.won_count` — it will just show real data now
- Mandate boards/lists already display the status field dynamically

