

## Fix BUG-A0-03: i18n for RFPReviewSend.tsx

### Impact: None on functionality/UI/UX
This is a pure string extraction — no logic, layout, API, or prop changes. German users see identical text (moved to `de/rfp.json`). English users finally see English.

### Implementation

**1. `src/components/rfp/RFPReviewSend.tsx`**
- Add `useTranslation('rfp')` hook
- Replace all ~80 hardcoded German strings with `t('rfp:reviewSend.xxx')` calls
- Import dynamic date-fns locale (`de` or `enUS`) based on `i18n.language`
- Replace hardcoded test email with user's email from Supabase auth

**2. `src/i18n/locales/de/rfp.json`**
- Add `reviewSend` section with all current German strings as values

**3. `src/i18n/locales/en/rfp.json`**
- Add `reviewSend` section with English translations (most keys already exist under `reviewSend` — fill gaps)

### Scope
- 1 component file changed (string replacement only)
- 2 JSON translation files updated (new keys added)
- No other files affected

