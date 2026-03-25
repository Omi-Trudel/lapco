

## Translate Mandates Page to English (Language-Aware)

### Problem
The Mandates page (`src/pages/Mandates.tsx`) has ~60 hardcoded German strings for labels, buttons, badges, toasts, placeholders, and section headers. The English and German translation files (`mandates.json`) already have most keys defined but are not being used.

### Changes

**1. Update `src/pages/Mandates.tsx`** — Replace all hardcoded German strings with `t()` calls using the `mandates` namespace.

Key replacements (grouped by area):

**Page header & document title (lines 166, 705-706):**
- `"Mandate Übersicht – M&A Kanban"` → `t('mandates:pageTitle')`
- `"Mandate"` → `t('mandates:title')`
- `"Verwalten Sie Ihre aktuellen Mandate..."` → `t('mandates:subtitle')`

**New Matter form (lines 711-798):**
- `"Neues Mandat"` → `t('mandates:sections.newMandate')`
- `"Schließen"` / `"Anlegen"` → `t('mandates:form.close')` / `t('mandates:form.create')`
- `"Titel"` → `t('mandates:form.title')`
- `"z. B. Übernahme..."` → `t('mandates:form.titlePlaceholder')`
- `"Beschreibung"` → `t('mandates:form.description')`
- `"Kurzbeschreibung"` → `t('mandates:form.descriptionPlaceholder')`
- `"Mandatstyp"` placeholder → `t('mandates:mandateType')`
- `"Owner"` placeholder → `t('mandates:ownerLabel')`
- `"Vorlage auswählen"` → `t('mandates:selectTemplate')`
- `"Keine Vorlage verwenden"` → `t('mandates:useNoTemplate')`
- `"Unternehmensvorlagen"` → `t('mandates:companyTemplates')`
- `"Persönliche Vorlagen"` → `t('mandates:personalTemplates')`
- `"Vertraulich (nur für...)"` → `t('mandates:confidentialDesc')`
- `"Speichern..."` / `"Erstellen"` → `t('mandates:form.saving')` / `t('mandates:form.create')`
- `"Abbrechen"` → `t('mandates:form.cancel')`

**Toast messages (lines 334-439, 557-680):**
- `"Validierungsfehler"` → `t('mandates:validationError')`
- `"Organisationsfehler"` → `t('mandates:organizationError')`
- `"Template-Warnung"` → `t('mandates:templateWarning')`
- `"Mandat erstellt"` / `"Mandat mit Template erstellt"` → `t('mandates:mandateCreated')` etc.
- `"Fehler beim Erstellen"` → `t('mandates:createError')`
- `"Aktualisierung fehlgeschlagen"` → `t('mandates:updateFailed')`
- `"Mandat gelöscht"` → `t('mandates:mandateDeleted')`
- `"Löschen fehlgeschlagen"` → `t('mandates:deleteFailed')`
- All delete error messages → corresponding `t('mandates:deleteError*')` keys
- `"Mandat aktualisiert"` → `t('mandates:mandateUpdated')`

**Loading state (line 693):**
- `"Lade Mandate..."` → `t('mandates:loadingMandates')`

**Section headers & badges (lines 831-1125):**
- `"Open Matters (not yet rfp'd)"` → `t('mandates:sections.openMatters')`
- `"X Mandate"` count labels → `t('mandates:title')` (lowercase)
- `"Diese Mandate wurden erstellt..."` alert → `t('mandates:openMatterInfo')`
- `"Vertraulich"` badge → `t('mandates:confidential')`
- `"Offen"` badge → `t('mandates:statusOpen')`
- `"Aktive Mandate"` → `t('mandates:sections.activeMatters')`
- `"Aktiv"` badge → `t('mandates:statusActive')`
- `"RfX in progress"` → `t('mandates:sections.rfxInProgress')`
- `"Archiv"` → `t('mandates:sections.archive')`
- `"Archiviert"` badge → `t('mandates:statusArchived')`

**Card buttons (lines 878-1113):**
- `"Kanban"` → `t('mandates:buttons.kanban')`
- `"Bearbeiten"` → `t('mandates:buttons.edit')`
- `"Archivieren"` → `t('mandates:buttons.archive')`
- `"Löschen"` → `t('mandates:buttons.delete')`
- `"RFP erstellen"` → `t('mandates:buttons.createRfp')`
- `"Wiederherstellen"` → `t('mandates:buttons.restore')`

**Card field labels:**
- `"Owner:"` → `t('mandates:ownerLabel')`
- `"Type:"` → `t('mandates:fields.type')`
- `"Created:"` → `t('mandates:fields.created')`
- `"Law Firm:"` → `t('mandates:fields.lawFirm')`
- Matter type display via `getMatterTypeDisplayName(m.matter_type, t)` (pass `t` function)

**Empty states:**
- `"Noch keine Mandate..."` → `t('mandates:noMandatesYet')`
- `"Keine aktiven Mandate..."` → `t('mandates:noActiveMandates')`
- `"Noch keine RFP'd Mandate."` → `t('mandates:noRfpdMandates')`
- `"Keine archivierten Mandate."` → `t('mandates:noArchivedMandates')`

**Error section (lines 803-812):**
- `"Fehler beim Laden der Mandate"` → `t('mandates:loadError')`
- `"Erneut versuchen"` / `"Lädt..."` → `t('mandates:retry')` / `t('mandates:retrying')`

**Edit dialog (lines 1132-1275):**
- `"Mandat bearbeiten"` → `t('mandates:editMandate')`
- All form labels: `"Titel"`, `"Beschreibung"`, `"Mandatstyp"`, `"Eigentümer"`, `"Status"` → corresponding `t()` keys
- All placeholders → corresponding `t()` keys
- Status options: `"Offen"`, `"Aktiv"`, `"RFP'd"`, `"Archiviert"` → `t('mandates:statusOpen')` etc.
- `"Vertraulich"` + description → `t('mandates:confidential')` + `t('mandates:confidentialDesc')`
- `"Zugriff gewähren für"` → `t('mandates:accessManagement.selectUsers')`
- `"Wählen Sie Benutzer aus..."` → `t('mandates:accessManagement.description')`
- `"Abbrechen"` / `"Speichern"` → `t('mandates:form.cancel')` / `t('mandates:form.save')`

**2. Update `useTranslation` call**
- Change from `useTranslation('common')` to `useTranslation(['mandates', 'common'])` to load both namespaces.

**3. Archive matter type display in archive section (line 1095)**
- `m.matter_type` raw display → `getMatterTypeDisplayName(m.matter_type, t)` for consistency.

### No locale file changes needed
Both `en/mandates.json` and `de/mandates.json` already contain all required translation keys.

