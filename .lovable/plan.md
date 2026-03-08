

## Plan: Translate all hardcoded German strings to support English

### Problem
Many components contain hardcoded German strings instead of using the i18n translation system. When switching to English, these strings remain in German. The issue spans ~30 files across the entire application.

### Approach
Add new i18n translation keys to existing namespace JSON files, then replace hardcoded German strings with `t()` calls. Files that don't yet import `useTranslation` will need it added.

### Affected Files (grouped by priority)

**1. Admin Page (`src/pages/Admin.tsx`)** — Tab headings and all UI text
- Tab labels: "Bewertungskriterien", "Vorlagen", "Organisationseinheiten"
- System maintenance: "System-Wartung", "Reparatur-Tools", "Repariere...", "Anbieter-Boards reparieren", etc.
- All toast messages: "Erfolg", "Fehler", "Benchmark erfolgreich erstellt", etc.
- Form labels: "Kategorie", "Durchschnittliche Sterne", "Peer Group Durchschnitt", "Benchmark erstellen"
- Status/permission text: "Laden...", "Sie haben keine Berechtigung", "Verwaltung von Anbietern, Bewertungen und Benchmarks"

**2. Dashboard components**
- `src/components/dashboard/BudgetOverview.tsx` — "Budget nach Rechtsgebieten", "Ausgegeben", "Verfügbar", category names "M&A Beratung", "Arbeitsrecht", "IP & Patente"
- `src/components/dashboard/RFPQuickStart.tsx` — "Mandate", "Angebotsvergleich", "Vorlagen", all descriptions
- `src/components/budget/BudgetSelector.tsx` — "Geschäftsjahr wählen", "Geschäftsjahr {year}"

**3. Admin sub-components**
- `src/components/admin/CriteriaAdmin.tsx` — "Kriterium erstellt/aktualisiert/gelöscht", "Aktiv"/"Inaktiv", form labels
- `src/components/admin/SizeCategoriesAdmin.tsx` — "Neue Größenkategorie erstellen", "Aktiv"/"Inaktiv"
- `src/components/admin/SpecializationsAdmin.tsx` — "Neue Spezialisierung erstellen", "Aktiv"/"Inaktiv"
- `src/components/admin/OrganizationalUnitsAdmin.tsx` — "Organisationseinheit deaktivieren?"

**4. RFP flow**
- `src/components/rfp/RFPStartpoint.tsx` — "Beschreibung", "Speichere...", "Aktualisieren", "Keine Beschreibung"
- `src/components/rfp/RFPStructure.tsx` — "Zusammenfassung", "Phasenbasierte Preisstruktur", "Stundenbasierte Rate Cards"
- `src/components/rfp/RFPReviewSend.tsx` — "Bearbeiten", "Aktiviert"/"Deaktiviert", "Keine Kanzleien ausgewählt"
- `src/components/rfp/AISmartScoping.tsx` — AI scoping German descriptions

**5. Provider/Law Firm dialogs**
- `src/components/providers/ProviderCrudDialog.tsx` — "Neuen Anbieter erstellen", "Anbieter bearbeiten/löschen"
- `src/components/lawfirms/LawFirmCrudDialog.tsx` — "Neue Kanzlei hinzufügen", "Kanzlei bearbeiten", "Beschreibung", "Kategorie"

**6. External counsel components**
- `src/components/external/ExternalWorkPackageDrawer.tsx` — "Speichern fehlgeschlagen", scope placeholders
- `src/pages/ExternalAnbieterBoard.tsx` — "Fehler beim Laden", "Fehler beim Speichern"

**7. Mandate pages**
- `src/pages/Mandates.tsx` — "Fehler beim Erstellen", "Fehler beim Löschen", permission messages
- `src/pages/MandateBoard.tsx` — "Fehler beim Laden"
- `src/pages/RFPs.tsx` — "Keine RFPs entsprechen den aktuellen Filterkriterien"

**8. Shared/UI components**
- `src/components/shared/UnifiedBoardLayout.tsx` — `saveButtonText = 'Speichern'`
- `src/components/shared/ConflictResolutionDialog.tsx` — "Keine Beschreibung", "Keine Annahmen", labels
- `src/components/shared/EnhancedWorkPackageDrawer.tsx` — scope placeholders
- `src/components/ui/editable-scope-section.tsx` — "Neuen Punkt hinzufügen..."
- `src/components/ui/delete-confirmation-dialog.tsx` — "Löschen" confirmText

**9. SRM components**
- `src/components/srm/AnnualReviewDetailDialog.tsx` — "Jahresgespräch bearbeiten", "Abbrechen", "Speichern"

**10. Auction components**
- `src/components/auctions/AuctionSetup.tsx` — phase names "Untersuchung", "Schriftsätze", etc.
- `src/components/auctions/ActivityFeed.tsx` — "vor 2 Minuten", "Verhandlung"

### i18n JSON changes
New keys will be added to these existing namespace files:
- `en/common.json` + `de/common.json` — shared terms (Active/Inaktiv, save errors, etc.)
- `en/admin.json` + `de/admin.json` — **new namespace** for Admin page
- `en/dashboard.json` + `de/dashboard.json` — budget overview, quick start
- `en/rfp.json` + `de/rfp.json` — RFP flow strings
- `en/mandates.json` + `de/mandates.json` — mandate error messages
- `en/providers.json` + `de/providers.json` — provider CRUD dialogs
- `en/budget.json` + `de/budget.json` — fiscal year selector

### Implementation strategy
1. Create `admin` namespace (en + de JSON files)
2. Extend existing namespace JSONs with missing keys
3. Register `admin` namespace in `src/i18n/index.ts`
4. Update each affected `.tsx` file: add/extend `useTranslation`, replace hardcoded strings with `t()` calls

### Estimated scope
~30 files modified, ~2 new files created, ~200 hardcoded German strings replaced.

