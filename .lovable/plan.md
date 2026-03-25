

## Translate Matter Type Dropdown to English (Language-Aware)

### Problem
The matter type dropdown in CreateAllocationDialog (and elsewhere) displays `matter_name` directly from the database, which is always in German. The `matterTypeMapper.ts` also has hardcoded German names.

### Solution
Add i18n translation keys for all matter type codes, then use a helper that translates `matter_type` codes based on the active language.

### Changes

**1. Add matter type translations to locale files**

**`src/i18n/locales/en/common.json`** — add `matterTypes` object:
```json
"matterTypes": {
  "ma": "M&A",
  "litigation": "Litigation",
  "contract": "Contract Law",
  "compliance": "Compliance",
  "employment": "Employment Law",
  "corporate": "Corporate Law",
  "real_estate": "Real Estate Law",
  "tax": "Tax Law",
  "ip": "Intellectual Property",
  "general": "General Legal",
  "panel": "Panel",
  "audit": "Audit",
  "antitrust": "Antitrust"
}
```

**`src/i18n/locales/de/common.json`** — add same keys with German values (matching current DB values).

**2. Update `src/utils/matterTypeMapper.ts`**
- Make `getMatterTypeDisplayName` accept an optional `t` function from i18n
- When `t` is provided, use `t('common:matterTypes.<code>')` with fallback to the static German map

**3. Update `src/components/budget/CreateAllocationDialog.tsx`**
- Instead of displaying `mt.matter_name`, display the translated name:
  ```tsx
  {t(`common:matterTypes.${mt.matter_type}`, mt.matter_name)}
  ```
  This uses the i18n key if available, falls back to the DB `matter_name`.

**4. Update other components using `matter_name` directly** (same pattern):
- `src/components/rfp/RFPSettings.tsx`
- `src/pages/Mandates.tsx`
- `src/components/admin/TemplateManager.tsx`
- `src/components/rfp/RFPStartpoint.tsx`
- `src/components/templates/TemplateKanbanBoard.tsx`

Each dropdown rendering `matter_name` will be changed to `t('common:matterTypes.${code}', matter_name)`.

**5. Update `matterTypeMapper.ts` default fallback**
- Change `'Nicht definiert'` to use translation: `t('common:matterTypes.undefined', 'Undefined')`.

