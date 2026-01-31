
## Complete i18n Migration - Phases 2-6 Implementation

### Overview
Continue the comprehensive internationalization migration to ensure 100% UI translation coverage. Phase 1 (SRM Module) is complete. This plan covers the remaining Budget, Auctions, Matters, Invoices, Proposals, and common dialogs.

---

### Phase 2: Budget Module

**New Translation File: `budget.json` (DE/EN)**

**Files to Migrate (~14 components):**

| Component | German Text to Replace |
|-----------|----------------------|
| `src/pages/Budget.tsx` | "Budget Management", "Verwalten Sie Ihr Jahresbudget und Allokationen", "Kein Budget vorhanden", "Erstellen Sie ein Jahresbudget für...", "Jahresbudget erstellen", "Exportieren", "Neues Budget", "Übersicht", "Allokationen", "Analysen", "Genehmigungen", "Budgetallokationen", "Verwalten Sie die Verteilung Ihres Budgets", "Neue Allokation" |
| `src/components/budget/BudgetOverviewCards.tsx` | "Gesamtbudget", "Geschäftsjahr · Klicken zum Bearbeiten", "Allokiert", "Vorab verteilt · Klicken für Details", "Gebunden (TBV)", "Vergebene Mandate", "Billed", "% des Gebundenen", "Verfügbar", "Noch verwendbar" |
| `src/components/budget/BudgetAllocationTable.tsx` | "Mandatstyp", "Region", "Org-Einheit", "Allokiert", "Reserviert", "Verbraucht", "Verfügbar", "Auslastung", "Aktionen", "Keine Budgetallokationen vorhanden" |
| `src/components/budget/CreateBudgetDialog.tsx` | "Fehler", "Keine Organisation ausgewählt", "Bitte gültiges Budget eingeben", "Erfolg", "Jahresbudget erfolgreich erstellt", "Neues Jahresbudget erstellen", "Geschäftsjahr", "Gesamtbudget (EUR)", "Notizen (optional)", "Zusätzliche Informationen...", "Abbrechen", "Erstelle...", "Erstellen" |
| `src/components/budget/CreateAllocationDialog.tsx` | "Bitte Mandatstyp auswählen", "Bitte gültigen Betrag eingeben", "Budgetallokation erfolgreich erstellt", "Neue Budgetallokation erstellen", "Mandatstyp wählen", "Region wählen (optional)", "Eigene Region eingeben...", "Laden...", "Einheit wählen (optional)", "Abteilung", "Gesellschaft", "Betrag (EUR)" |
| `src/components/budget/BudgetAlertBanner.tsx` | "Kritische Budgetwarnungen", "Budgetwarnungen" |
| `src/components/budget/BudgetApprovalQueue.tsx` | "Genehmigungswarteschlange", "Budgetanpassungen, die Ihre Genehmigung benötigen", "Keine ausstehenden Genehmigungen", "Typ", "Budget", "Betrag", "Begründung", "Beantragt am", "Aktionen", "Erhöhung", "Verringerung", "Transfer", "Genehmigen", "Ablehnen", "Budgetanpassung ablehnen", "Bitte geben Sie einen Grund für die Ablehnung an.", "Ablehnungsgrund", "Begründung für die Ablehnung..." |
| `src/components/budget/BudgetBurnRateChart.tsx` | "Budget Burn Rate", "Fehler beim Laden der Burn Rate Daten", "Keine Daten verfügbar für dieses Geschäftsjahr", "Kumulativer Budgetverbrauch über das Geschäftsjahr", "Gesamtbudget", "Allokiert", "Gebunden (TBV)", "Billed" |
| `src/components/budget/BudgetYearComparison.tsx` | "Jahresvergleich", "Daten für Vorjahresvergleich nicht verfügbar", "Allokiert", "Verbraucht", "Verfügbar", "Budgetveränderung", "Auslastung" |
| `src/components/budget/BudgetExportDialog.tsx` | "Export erfolgreich", "Budget wurde als ... exportiert", "Export fehlgeschlagen", "Beim Exportieren ist ein Fehler aufgetreten", "Budget exportieren", "Wählen Sie Format und Optionen für den Export", "Exportformat", "Zusätzliche Daten", "Mandate-Commitments einbeziehen", "Anpassungshistorie einbeziehen", "Exportieren", "Exportiere...", "PDF-Export wird in Kürze verfügbar sein" |
| `src/components/budget/BudgetAllocationDrawer.tsx` | "Allokation bearbeiten", "Abbrechen", "Speichern", "Allokierter Betrag", "Minimum:", "Region", "Organisationseinheit", "Organisationseinheit wählen", "Keine", "Notizen", "Zusätzliche Informationen...", "Budget Status", "Bearbeiten", "Zugewiesen", "Reserviert", "Verbraucht", "Verfügbar", "Auslastung", "Budget fast ausgeschöpft", "Aktionen", "Transfer", "Anpassen", "Ungültiger Betrag", "Bitte geben Sie einen gültigen Betrag ein", "Betrag zu niedrig", "Erfolg", "Allokation wurde aktualisiert", "Fehler", "Allokation konnte nicht aktualisiert werden" |
| `src/components/budget/EditTotalBudgetDialog.tsx` | "Gesamtbudget bearbeiten", "Aktuelles Budget:", "Bereits allokiert:", "Neues Gesamtbudget", "Minimum: ... (bereits allokiert)", "Begründung", "Grund für die Budgetänderung...", "Ungültiger Betrag", "Erfolg", "Budget für ... wurde aktualisiert", "Fehler", "Budget konnte nicht aktualisiert werden", "Abbrechen", "Speichern" |
| `src/components/budget/BudgetTransferDialog.tsx` | (Check for German text) |
| `src/components/budget/BudgetAdjustmentDialog.tsx` | (Check for German text) |
| `src/components/budget/BudgetCommitmentsList.tsx` | (Check for German text) |

---

### Phase 3: Auctions Module

**New Translation File: `auctions.json` (DE/EN)**

**Files to Migrate (~12 components):**

| Component | German Text to Replace |
|-----------|----------------------|
| `src/pages/Auctions.tsx` | "Reverse Auctions", "Verwalten Sie Live-Auktionen für Rechtsmandate", "Live Auktion Demo ansehen", "Setup", "Lobby", "Bieter", "Vergleich", "Activity", "Export" |
| `src/components/auctions/AuctionSetup.tsx` | "Grundeinstellungen", "Konfigurieren Sie die grundlegenden Auktionsparameter", "RFP für Auktion auswählen", "Lade RFPs...", "RFP auswählen", "Fehler beim Laden der RFPs", "Keine geeigneten RFPs verfügbar", "Anbieter", "Titel der Auktion", "z.B. M&A-Transaktion Q1 2024", "Währung", "Zeitzone", "Zeitplan", "Startzeit und Endzeit der Auktion", "Startzeit", "Endzeit", "Time-Extension aktiv:", "Jede Revision in den letzten 5 Minuten verlängert die Auktion um weitere 5 Minuten", "Bieter auswählen", "Wählen Sie die Bieter aus, die zur Auktion eingeladen werden sollen", "verfügbar", "Alle auswählen", "Alle abwählen", "Bitte wählen Sie mindestens einen Bieter aus", "Auktionstyp & Sichtbarkeit", "Bestimmen Sie, welche Informationen für Bieter sichtbar sind", "Auktionstyp", "Rank Only - Nur eigener Rang sichtbar", "Rank + Lowest - Eigener Rang + niedrigstes Gebot", "Rank + All - Eigener Rang + alle Gebote", "Phase Rank + Lowest - Pro Phase Rang + niedrigstes Phasengebot", "Vergleichswert", "Total Price - Gesamtpreis", "Comparison Value - Nur vergleichsrelevante Items", "Erstelle Auktion...", "Auktion erstellen" |
| `src/components/auctions/AuctionLobby.tsx` | (Check for German text) |
| `src/components/auctions/BidderConsole.tsx` | (Check for German text) |
| `src/components/auctions/ComparisonView.tsx` | (Check for German text) |
| `src/components/auctions/ActivityFeed.tsx` | (Check for German text) |
| `src/components/auctions/AuctionExport.tsx` | (Check for German text) |
| `src/components/auctions/live/LiveAuctionDashboard.tsx` | "Auktionsdaten konnten nicht geladen werden", "Live-Auktion Dashboard", "Neues Gebot", "Neues Gebot für €...", "Auktion verlängert", "Die Auktion wurde aufgrund eines Last-Minute-Gebots verlängert", "Auktion nicht gefunden oder Sie haben keine Berechtigung", "Sie sind nicht als Bieter für diese Auktion registriert", "Gebotsverlauf", "Export", "Aktualisieren" |
| `src/components/auctions/live/AuctionTimer.tsx` | (Check for German text) |
| `src/components/auctions/live/BiddingInterface.tsx` | (Check for German text) |
| `src/components/auctions/live/PriceChart.tsx` | (Check for German text) |
| `src/components/auctions/live/BiddersSidebar.tsx` | (Check for German text) |

---

### Phase 4: Mandates/Matters Module

**Update existing `mandates.json` with additional keys**

**Files to Migrate (~8 components):**

| Component | German Text to Replace |
|-----------|----------------------|
| `src/pages/Mandates.tsx` | "Mandate Übersicht – M&A Kanban", "Validierungsfehler", "Bitte füllen Sie alle Pflichtfelder aus", "Organisationsfehler", "Keine aktive Organisation gefunden", "Template-Warnung", "Mandat erstellt, aber Template-Verknüpfung fehlgeschlagen", "Mandat mit Template erstellt", "Mandat wurde erfolgreich erstellt", "Template konnte nicht kopiert werden", "Fehler beim Erstellen", "Titel ist erforderlich", and many more form labels and status messages |
| `src/pages/MandateBoard.tsx` | Already partially migrated - verify coverage |
| `src/components/mandates/DroppablePhase.tsx` | (Check for German text) |
| `src/components/mandates/SortableWorkPackageCard.tsx` | (Check for German text) |
| `src/components/mandates/BudgetOverviewCard.tsx` | (Check for German text) |
| `src/components/mandates/BudgetStatusBadge.tsx` | (Check for German text) |
| `src/components/mandates/TimesheetDetailModal.tsx` | (Check for German text) |

---

### Phase 5: Invoices & Proposals

**New Translation Files: `invoices.json`, `proposals.json` (DE/EN)**

**Files to Migrate (~10 components):**

| Component | German Text to Replace |
|-----------|----------------------|
| `src/pages/InvoiceManagement.tsx` | "Invoice Management", "Review and approve external counsel invoices", "Generate Test Data", "Generating...", "Upload Invoice", "Search by invoice number, mandate, or anbieter...", "All Mandates", "Filter by status", "All Statuses", "Pending Review", "Approved", "Rejected", "Corrections Required", "Loading invoices...", "Access Denied", "You don't have permission to access invoice management" |
| `src/pages/ProposalComparison.tsx` | "Fehler beim Laden", "Angebotsdaten konnten nicht geladen werden", "Zurück zu RFPs", "Angebotsvergleich", "Anbieter", "Laden...", "Raten ausblenden", "Raten anzeigen", "What-If", "KI-Analyse", "RFP Details", "Export", "Mandat vergeben", "Eingeladen", "Eingereicht", "In Bearbeitung", "Angebot öffnen", "Detailansicht für ... wird geöffnet", "Verhandlung starten", "Verhandlung mit ... wird eingeleitet", "Fehler", "Mandate ID nicht gefunden", "Mandat vergeben ✓", "... wurde das Mandat zugewiesen. Status: Active.", "Fehler beim Vergeben", "Das Mandat konnte nicht vergeben werden" |
| `src/components/invoices/InvoiceListTable.tsx` | (Check for German text) |
| `src/components/invoices/InvoiceReviewDialog.tsx` | (Check for German text) |
| `src/components/invoices/InvoiceUploadDialogNew.tsx` | (Check for German text) |
| `src/components/invoices/InvoiceAnalysisDialog.tsx` | (Check for German text) |
| `src/components/invoices/InvoiceComparisonDialog.tsx` | (Check for German text) |
| `src/components/proposals/ExcelStyleComparisonTable.tsx` | (Check for German text) |
| `src/components/proposals/ExportDialog.tsx` | (Check for German text) |
| `src/components/proposals/WhatIfPanel.tsx` | (Check for German text) |

---

### Phase 6: Templates, External Dashboard, Common Dialogs

**New Translation Files: `templates.json`, `external.json` (DE/EN)**

**Files to Migrate (~15+ components):**

| Component | German Text to Replace |
|-----------|----------------------|
| `src/pages/Vorlagen.tsx` | Template management page |
| `src/pages/TemplateWorkflow.tsx` | Template workflow labels |
| `src/components/templates/*.tsx` | All template components |
| `src/pages/ExternalDashboard.tsx` | External counsel dashboard |
| `src/pages/ExternalAnbieterBoard.tsx` | External board view |
| `src/components/external/*.tsx` | All external components |
| `src/components/lawfirms/LawFirmCrudDialog.tsx` | All CRUD labels |
| `src/components/providers/ProviderCrudDialog.tsx` | All CRUD labels |
| `src/components/shared/*.tsx` | Shared dialog components |

---

### Translation File Structure

**Example: `src/i18n/locales/en/budget.json`**
```json
{
  "title": "Budget Management",
  "subtitle": "Manage your annual budget and allocations",
  "noBudget": "No budget available",
  "createBudgetPrompt": "Create an annual budget for {{year}} to get started.",
  "createAnnualBudget": "Create Annual Budget",
  "export": "Export",
  "newBudget": "New Budget",
  
  "tabs": {
    "overview": "Overview",
    "allocations": "Allocations",
    "analytics": "Analytics",
    "approvals": "Approvals"
  },
  
  "cards": {
    "totalBudget": "Total Budget",
    "totalBudgetDesc": "Fiscal Year · Click to Edit",
    "allocated": "Allocated",
    "allocatedDesc": "Pre-distributed · Click for Details",
    "committed": "Committed (TBV)",
    "committedDesc": "Awarded Matters",
    "billed": "Billed",
    "billedDesc": "{{percent}}% of Committed",
    "available": "Available",
    "availableDesc": "Still Usable"
  },
  
  "table": {
    "matterType": "Matter Type",
    "region": "Region",
    "orgUnit": "Org Unit",
    "allocated": "Allocated",
    "reserved": "Reserved",
    "consumed": "Consumed",
    "available": "Available",
    "utilization": "Utilization",
    "actions": "Actions",
    "noAllocations": "No budget allocations available"
  },
  
  "createBudgetDialog": {
    "title": "Create New Annual Budget",
    "fiscalYear": "Fiscal Year",
    "totalBudget": "Total Budget (EUR)",
    "notes": "Notes (optional)",
    "notesPlaceholder": "Additional information...",
    "success": "Annual budget successfully created"
  },
  
  "createAllocationDialog": {
    "title": "Create New Budget Allocation",
    "selectMatterType": "Select matter type",
    "selectRegion": "Select region (optional)",
    "customRegion": "Enter custom region",
    "selectOrgUnit": "Select unit (optional)",
    "amount": "Amount (EUR)",
    "loading": "Loading...",
    "department": "Department",
    "company": "Company",
    "success": "Budget allocation successfully created"
  },
  
  "alerts": {
    "criticalWarnings": "Critical Budget Warnings",
    "warnings": "Budget Warnings"
  },
  
  "approvalQueue": {
    "title": "Approval Queue",
    "description": "Budget adjustments requiring your approval",
    "noPending": "No pending approvals",
    "type": "Type",
    "budget": "Budget",
    "amount": "Amount",
    "reason": "Reason",
    "requestedAt": "Requested At",
    "actions": "Actions",
    "increase": "Increase",
    "decrease": "Decrease",
    "transfer": "Transfer",
    "approve": "Approve",
    "reject": "Reject",
    "rejectDialog": {
      "title": "Reject Budget Adjustment",
      "description": "Please provide a reason for rejection.",
      "reasonLabel": "Rejection Reason",
      "reasonPlaceholder": "Reason for rejection..."
    }
  },
  
  "burnRateChart": {
    "title": "Budget Burn Rate",
    "errorLoading": "Error loading burn rate data",
    "noData": "No data available for this fiscal year",
    "description": "Cumulative budget consumption over the fiscal year",
    "legend": {
      "totalBudget": "Total Budget",
      "allocated": "Allocated",
      "committed": "Committed (TBV)",
      "billed": "Billed"
    }
  },
  
  "yearComparison": {
    "title": "Year Comparison",
    "noDataAvailable": "Data for previous year comparison not available",
    "allocated": "Allocated",
    "consumed": "Consumed",
    "available": "Available",
    "budgetChange": "Budget Change",
    "utilization": "Utilization"
  },
  
  "exportDialog": {
    "title": "Export Budget",
    "description": "Select format and options for export",
    "formatLabel": "Export Format",
    "additionalData": "Additional Data",
    "includeCommitments": "Include matter commitments",
    "includeAdjustments": "Include adjustment history",
    "success": "Export successful",
    "successDesc": "Budget was exported as {{format}}.",
    "error": "Export failed",
    "errorDesc": "An error occurred during export.",
    "exporting": "Exporting...",
    "pdfComingSoon": "PDF export will be available soon."
  },
  
  "drawer": {
    "editAllocation": "Edit Allocation",
    "allocatedAmount": "Allocated Amount",
    "minimum": "Minimum",
    "region": "Region",
    "orgUnit": "Organizational Unit",
    "selectOrgUnit": "Select organizational unit",
    "none": "None",
    "notes": "Notes",
    "notesPlaceholder": "Additional information...",
    "budgetStatus": "Budget Status",
    "edit": "Edit",
    "assigned": "Assigned",
    "reserved": "Reserved",
    "consumed": "Consumed",
    "available": "Available",
    "utilization": "Utilization",
    "budgetNearlyExhausted": "Budget nearly exhausted",
    "actions": "Actions",
    "transfer": "Transfer",
    "adjust": "Adjust",
    "invalidAmount": "Invalid amount",
    "invalidAmountDesc": "Please enter a valid amount.",
    "amountTooLow": "Amount too low",
    "amountTooLowDesc": "The allocated amount ({{amount}}) must not be below the already committed and consumed budget ({{minAmount}}).",
    "success": "Success",
    "allocationUpdated": "Allocation was updated.",
    "error": "Error",
    "updateFailed": "Allocation could not be updated"
  },
  
  "editTotalBudgetDialog": {
    "title": "Edit Total Budget",
    "currentBudget": "Current Budget",
    "alreadyAllocated": "Already Allocated",
    "newTotalBudget": "New Total Budget",
    "minimumAllocated": "Minimum: {{amount}} (already allocated)",
    "reason": "Reason",
    "reasonPlaceholder": "Reason for budget change...",
    "invalidAmount": "Invalid Amount",
    "success": "Success",
    "budgetUpdated": "Budget for {{year}} was updated.",
    "error": "Error",
    "updateFailed": "Budget could not be updated"
  },
  
  "validation": {
    "error": "Error",
    "noOrganization": "No organization selected",
    "invalidBudget": "Please enter a valid budget",
    "selectMatterType": "Please select a matter type",
    "invalidAmount": "Please enter a valid amount"
  }
}
```

---

### i18n Infrastructure Update

**Update `src/i18n/index.ts`** to register new namespaces:
- `budget`
- `auctions`
- `invoices`
- `proposals`
- `templates`
- `external`

---

### Implementation Pattern

For each component:

```tsx
// Before
<CardTitle>Gesamtbudget</CardTitle>
<Button>Abbrechen</Button>
toast({ title: "Erfolg", description: "Budget erstellt" });

// After
import { useTranslation } from 'react-i18next';

const { t, i18n } = useTranslation(['budget', 'common']);

<CardTitle>{t('budget:cards.totalBudget')}</CardTitle>
<Button>{t('common:cancel')}</Button>
toast({ 
  title: t('common:success'), 
  description: t('budget:createBudgetDialog.success') 
});
```

---

### Date & Number Locale Handling

All components using dates or numbers will implement dynamic locale:

```typescript
import { de, enGB } from 'date-fns/locale';

const { i18n } = useTranslation();
const dateLocale = i18n.language === 'de' ? de : enGB;
const numberLocale = i18n.language === 'de' ? 'de-DE' : 'en-GB';

// Date formatting
format(date, 'dd.MM.yyyy HH:mm', { locale: dateLocale })

// Number/Currency formatting
new Intl.NumberFormat(numberLocale, { 
  style: 'currency', 
  currency: 'EUR' 
}).format(amount)
```

---

### Estimated File Count by Phase

| Phase | New Translation Files | Components to Migrate | Priority |
|-------|----------------------|----------------------|----------|
| Phase 2 | `budget.json` (DE/EN) | ~14 | High |
| Phase 3 | `auctions.json` (DE/EN) | ~12 | Medium |
| Phase 4 | Update `mandates.json` | ~8 | Medium |
| Phase 5 | `invoices.json`, `proposals.json` (DE/EN) | ~10 | Medium |
| Phase 6 | `templates.json`, `external.json` (DE/EN) | ~15+ | Low |

**Total: ~60 components across 8 new translation files**

---

### Common Keys to Add to `common.json`

Keys shared across multiple modules:
- Form actions: "cancel", "save", "create", "delete", "edit", "update"
- Status: "loading", "saving", "error", "success"
- Table: "actions", "noDataAvailable"
- Validation: "required", "invalidInput", "minimumValue"
- Time: "requestedAt", "createdAt", "updatedAt"

---

### Summary

This comprehensive migration will:
1. Create 8 new translation namespaces
2. Migrate ~60 remaining components
3. Ensure 100% UI translation coverage
4. Implement dynamic date/number locale switching
5. Maintain backward compatibility with existing German defaults

Upon completion, switching the language flag will instantly translate the entire application UI.
