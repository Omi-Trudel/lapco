

## Add Jurisdiction & Advisory/Contentious Fields to Matter Creation

### Understanding

You want two new dropdown fields added to the matter creation form on the Mandates page, placed **below** the existing dropdowns (Matter Type, Owner, Template):

1. **Jurisdiction** — A searchable dropdown listing all countries. When the user types, the list filters to matching results (combobox with search). Country list sourced from a static ISO 3166-1 list (no external API needed — hardcoded ~250 countries).

2. **Advisory/Contentious** — A simple dropdown with exactly two options: "Advisory" and "Contentious".

Both values need to be persisted to the database.

### Plan

#### 1. Database Migration
Add two new columns to the `mandates` table:
- `jurisdiction TEXT NULL` — stores the ISO country code (e.g. "DE", "US")
- `matter_category TEXT NULL` — stores "advisory" or "contentious"

#### 2. Create Country List Utility
**New file: `src/utils/countries.ts`**
- Export a static array of `{ code: string, name: string }` for all ~250 countries (ISO 3166-1), sorted alphabetically by name
- Source: standard ISO list hardcoded (reliable, no API dependency)

#### 3. Create Searchable Country Combobox Component
**New file: `src/components/ui/country-combobox.tsx`**
- Uses the existing `Popover` + `Command` (cmdk) components already in the project
- Renders a button trigger showing selected country, opens a popover with `CommandInput` for search filtering and `CommandList` with country items
- Props: `value`, `onValueChange`, `placeholder`

#### 4. Update Mandates Page
**File: `src/pages/Mandates.tsx`**
- Add state: `jurisdiction` and `matterCategory`
- Add the two new fields in a new row below the existing dropdowns row:
  - Country combobox for Jurisdiction
  - Standard `Select` for Advisory/Contentious
- Include both values in `mandateData` passed to `createMandateFromService`

#### 5. Update Translations
**Files: `src/i18n/locales/en/mandates.json` and `de/mandates.json`**
- Add keys: `jurisdiction`, `selectJurisdiction`, `matterCategory`, `advisory`, `contentious`

#### 6. Update useMandateService (if needed)
Ensure the mandate service passes `jurisdiction` and `matter_category` through to the Supabase insert.

### Technical Details

- The searchable country dropdown uses the **cmdk** library (`Command` component) already installed, combined with `Popover` — this is the standard shadcn/ui combobox pattern
- Country list is ~250 entries, small enough to be hardcoded (no API calls, instant load)
- The `matter_category` column uses plain text rather than an enum to keep it flexible

