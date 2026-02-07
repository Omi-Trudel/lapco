

## Plan: Add Currency and Work Package Columns to Team Staffing Form

### Context

The previously approved Team Staffing form (not yet implemented) defines a table where lawyers are listed with: Name, Seniority Level, Legal Area, Hourly Rate. This plan extends that table with two additional columns and implements the entire feature end-to-end.

---

### New Columns

| Column | Type | Behavior | Mandatory |
|--------|------|----------|-----------|
| **Currency** | Dropdown (EUR, USD, GBP, CHF) | Only required when a lawyer name has been entered in that row | Yes (when name is filled) |
| **Work Packages** | Multi-select of available work packages from the Kanban board | Allows selecting one or many work packages the lawyer will work on | No (optional for now) |

---

### Implementation

#### 1. Create Currency Constants File

A new file `src/constants/currencies.ts` to centralize currency options across the application:

```typescript
export const SUPPORTED_CURRENCIES = [
  { code: 'EUR', label: 'EUR', symbol: '\u20AC' },
  { code: 'USD', label: 'USD', symbol: '$' },
  { code: 'GBP', label: 'GBP', symbol: '\u00A3' },
  { code: 'CHF', label: 'CHF', symbol: 'CHF' },
] as const;

export type CurrencyCode = typeof SUPPORTED_CURRENCIES[number]['code'];
```

No database table is needed -- currencies are a small, static list best served as a frontend constant.

#### 2. Create `RFPTeamStaffing.tsx` (Inhouse Counsel Side)

New component at `src/components/rfp/RFPTeamStaffing.tsx` rendered inside the RFPStructure "Team" tab.

**Table columns (6 total):**

| # | Column | Control | Required |
|---|--------|---------|----------|
| 1 | Lawyer Name | Text input | Optional (placeholder for bidder) |
| 2 | Seniority Level | Dropdown from `SENIORITY_LEVELS` | Yes |
| 3 | Legal Area | Text input | Optional |
| 4 | Currency | Dropdown from `SUPPORTED_CURRENCIES` (default: EUR) | Only when name is filled |
| 5 | Hourly Rate | Number input | Optional (placeholder for bidder) |
| 6 | Work Packages | Multi-select popover with checkboxes | Optional (not mandatory) |

**Work Package data source:** The component receives the Kanban template work packages from `kanbanTemplate` (already loaded in RFPStructure via `checkForKanbanBoard`). These are passed as a list of `{ id, title, bucket_id }` for the multi-select.

**Data structure saved to `step_data.teamStaffing`:**
```json
[
  {
    "id": "ts-1",
    "name": "",
    "seniorityLevel": "partner",
    "legalArea": "M&A",
    "currency": "EUR",
    "hourlyRate": null,
    "workPackageIds": ["wp-abc", "wp-def"]
  }
]
```

#### 3. Update `RFPStructure.tsx`

- Add a "Team" tab alongside the existing Summary, Pricing, Questions, and Kanban tabs
- Import and render `RFPTeamStaffing` inside the new tab
- Pass `kanbanTemplate` work packages to the team staffing component so the work package multi-select has data
- Add `teamStaffing` state management (load from `data.teamStaffing`, save with other step data)
- Update `handleSaveAsDraft` and `handleNext` to include `teamStaffing` in the output data
- Update `TabsList` grid columns from `grid-cols-3/4` to `grid-cols-4/5`

#### 4. Update `RFPReviewSend.tsx` -- Ringfencing

In the `generateAnbieterBoards` function, include `teamStaffing` from the RFP `step_data` into each anbieter board's `board_data`:

```typescript
boardData = {
  phases: [...],
  work_packages: [...],
  team_staffing: data.teamStaffing || []  // <-- copied per bidder
};
```

Each invited law firm receives their own independent copy of the team staffing template inside their `anbieter_rfp_boards.board_data`.

#### 5. Create `ExternalTeamStaffingForm.tsx` (Bidder Side)

New component at `src/components/external/ExternalTeamStaffingForm.tsx` rendered on the External Anbieter Board page.

**Behavior:**
- Pre-populated with template rows from inhouse counsel
- Bidder fills in: Name, adjusts Seniority, Legal Area, selects Currency, enters Hourly Rate, optionally assigns Work Packages
- Currency and Hourly Rate are required only when a Name has been entered (conditional validation)
- Work Package multi-select shows the work packages from the board (passed from `templateData.workPackages`)
- Bidder can add additional team members beyond the template
- Save writes back to the `team_staffing` key within `anbieter_rfp_boards.board_data`

**UI layout:** Collapsible card section above the Kanban board on the ExternalAnbieterBoard page with a table layout and a "Save Team" button.

#### 6. Update `ExternalAnbieterBoard.tsx`

- Import and render `ExternalTeamStaffingForm` between the RFP Info Card and the Kanban Board
- Pass `templateData.workPackages` to the form for the work package multi-select
- Extract initial `team_staffing` from `anbieterBoard.board_data.team_staffing`
- Wire up save handler to update `anbieter_rfp_boards.board_data` with the updated `team_staffing` array (preserving other board data)

#### 7. Translation Updates

**Add to `src/i18n/locales/de/rfp.json`:**
```json
{
  "teamStaffing": {
    "title": "Team-Besetzung",
    "description": "Definieren Sie die erwartete Teamzusammensetzung fur dieses Mandat",
    "lawyerName": "Name des Anwalts",
    "seniorityLevel": "Senioritat",
    "legalArea": "Rechtsgebiet",
    "currency": "Wahrung",
    "hourlyRate": "Stundensatz",
    "workPackages": "Arbeitspakete",
    "addMember": "Teammitglied hinzufugen",
    "removeMember": "Entfernen",
    "placeholder": "Wird vom Anbieter ausgefullt",
    "noMembers": "Noch keine Teammitglieder definiert",
    "selectCurrency": "Wahrung wahlen",
    "selectWorkPackages": "Arbeitspakete zuordnen",
    "wpSelected": "{{count}} ausgewahlt",
    "saveTeam": "Team speichern",
    "teamSaved": "Team-Besetzung gespeichert",
    "requiredWhenNamed": "Pflichtfeld wenn Name eingetragen"
  }
}
```

**Add to `src/i18n/locales/en/rfp.json`:**
```json
{
  "teamStaffing": {
    "title": "Team Staffing",
    "description": "Define the expected team composition for this matter",
    "lawyerName": "Lawyer Name",
    "seniorityLevel": "Seniority Level",
    "legalArea": "Legal Area",
    "currency": "Currency",
    "hourlyRate": "Hourly Rate",
    "workPackages": "Work Packages",
    "addMember": "Add Team Member",
    "removeMember": "Remove",
    "placeholder": "To be filled by provider",
    "noMembers": "No team members defined yet",
    "selectCurrency": "Select currency",
    "selectWorkPackages": "Assign work packages",
    "wpSelected": "{{count}} selected",
    "saveTeam": "Save Team",
    "teamSaved": "Team staffing saved",
    "requiredWhenNamed": "Required when name is entered"
  }
}
```

---

### Files to Create

| File | Purpose |
|------|---------|
| `src/constants/currencies.ts` | Centralized currency code constants |
| `src/components/rfp/RFPTeamStaffing.tsx` | Inhouse counsel team staffing form (6-column table) |
| `src/components/external/ExternalTeamStaffingForm.tsx` | Bidder-side ringfenced team staffing form |

### Files to Modify

| File | Change |
|------|--------|
| `src/components/rfp/RFPStructure.tsx` | Add "Team" tab, pass kanban work packages, include teamStaffing in save/next |
| `src/components/rfp/RFPReviewSend.tsx` | Copy `teamStaffing` into each anbieter board's `board_data` |
| `src/pages/ExternalAnbieterBoard.tsx` | Render ExternalTeamStaffingForm, wire save handler |
| `src/i18n/locales/de/rfp.json` | Add teamStaffing translation keys |
| `src/i18n/locales/en/rfp.json` | Add teamStaffing translation keys |

---

### Data Flow

```text
Inhouse Counsel (RFP Creation, Step 3)
  |
  | RFPStructure > "Team" Tab > RFPTeamStaffing
  | Defines rows: Name | Seniority | Legal Area | Currency | Rate | Work Packages
  |
  v
rfps.step_data.teamStaffing = [
  { id, name, seniorityLevel, legalArea, currency, hourlyRate, workPackageIds }
]
  |
  | Step 6: RFPReviewSend > generateAnbieterBoards()
  | Copies teamStaffing array into each board
  |
  v
anbieter_rfp_boards.board_data = {
  phases: [...],
  work_packages: [...],
  team_staffing: [...]   <-- ringfenced copy per bidder
}
  |
  | External Counsel opens their board
  |
  v
ExternalAnbieterBoard > ExternalTeamStaffingForm
  | Fills in names, currencies, rates, assigns work packages
  | Saves back to their own anbieter_rfp_boards row only
```

No new database tables or migrations are needed. All data is stored in existing JSONB columns (`step_data` and `board_data`).

