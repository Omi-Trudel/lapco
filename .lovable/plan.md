

## Plan: Complete i18n Migration - All Remaining German Text

### Problem Analysis

After a thorough scan of the codebase, I've identified that while the i18n infrastructure is in place (8 translation files per language), a large portion of the UI still contains hardcoded German text. This explains why switching to English doesn't translate everything.

### Scope of Remaining Work

#### Currently Translated (8 namespaces):
- `common.json` - Basic words (Save, Cancel, etc.)
- `navigation.json` - Sidebar menu items
- `auth.json` - Login/logout
- `dashboard.json` - Dashboard KPIs
- `providers.json` - Provider overview page
- `anbieter.json` - Provider details tabs
- `mandates.json` - Matters page (partial)
- `rfp.json` - RFP creation (partial)

#### Components with Hardcoded German (Need Migration):

| Component Category | Files | Example German Text |
|-------------------|-------|---------------------|
| **SRM Components** | ~8 files | "Kanzleiprofil", "Bearbeiten", "Speichern", "Bewertung erstellt" |
| **Anbieter Profile** | 2 files | "Kein Profil verfügbar", "Profilbeschreibung" |
| **Anbieter Rate Card** | 1 file | "Stundensätze gespeichert", "Vergleichsmodus", "Kanzleien" |
| **Performance/KPI** | 2 files | "Durchschnittliche Bewertung", "Pünktliche Lieferung" |
| **Documents/Timeline** | 2 files | "Dokument hochgeladen", "Neues Ereignis" |
| **Assessments/Reviews** | 4 files | "Neue Bewertung", "Jahresgespräche" |
| **Budget** | ~6 files | "Kein Budget vorhanden", "Budgetallokationen" |
| **Mandates/Matters** | ~4 files | "Mandat erstellt", "Validierungsfehler" |
| **Auctions** | ~6 files | "Bieter-Ranking", "Gebotsverlauf", "Verbleibend" |
| **Templates** | ~3 files | "Vorlage bearbeiten", "Fehler beim Löschen" |
| **Invoices** | ~5 files | Toast messages, form labels |
| **Proposals** | ~3 files | Comparison views |
| **Dialogs/Forms** | ~20 files | All CRUD dialogs |

**Total: ~60+ components need migration**

---

### Implementation Approach

I will create comprehensive translation files and update each component to use the `useTranslation` hook.

### New Translation Namespaces Required

| Namespace | Content |
|-----------|---------|
| `srm.json` | Supplier Relationship Management (profiles, assessments, reviews, KPIs, documents, timeline) |
| `budget.json` | Budget management (overview, allocations, approvals) |
| `auctions.json` | Auction module (setup, bidding, comparison) |
| `invoices.json` | Invoice management |
| `proposals.json` | Proposal comparison |
| `templates.json` | Template management |
| `forms.json` | Common form labels, validation messages |
| `toasts.json` | Success/error toast messages |

---

### Detailed Component Migration

#### Phase 1: SRM Module (High Priority - Current Page)

**Files to Migrate:**
1. `src/components/anbieter/AnbieterProfile.tsx`
   - "Kanzleiprofil" → `t('srm:lawFirmProfile')`
   - "Bearbeiten" → `t('common:edit')`
   - "Speichern..." → `t('common:saving')`
   - "Profil gespeichert" → `t('srm:profileSaved')`
   
2. `src/components/anbieter/AnbieterRateCard.tsx`
   - "Rate Card" (unchanged - brand term)
   - "Admin - Bearbeitbar" → `t('srm:adminEditable')`
   - "Nur Anzeige" → `t('srm:viewOnly')`
   - "Vergleichsmodus" → `t('srm:comparisonMode')`
   - "Kanzleien" → `t('srm:lawFirms')`
   - "Stundensätze gespeichert" → `t('srm:ratesSaved')`

3. `src/components/srm/PerformanceOverview.tsx`
   - "Durchschnittliche Bewertung" → `t('srm:averageRating')`
   - "Would Rehire Rate" (unchanged - industry term)
   - "Gesamt Assessments" → `t('srm:totalAssessments')`
   - "Pünktliche Lieferung" → `t('srm:onTimeDelivery')`
   - "Aktuelle KPIs" → `t('srm:currentKPIs')`
   
4. `src/components/srm/AssessmentsList.tsx`
   - Status labels: "Entwurf", "Interne Prüfung", "Abgeschlossen"
   - Type labels: "Post-Mandat", "Quartalsweise", "Jährlich"
   - "Neues Assessment" → `t('srm:newAssessment')`
   
5. `src/components/srm/AnnualReviewsList.tsx`
   - "Jahresgespräche" → `t('srm:annualReviews')`
   - "Abgeschlossen" / "Geplant" → status translations
   
6. `src/components/srm/DocumentManagement.tsx`
   - Document type labels
   - "Dokument hinzufügen", "Dokument hochgeladen"
   
7. `src/components/srm/TimelineManagement.tsx`
   - Event type labels
   - "Beziehungsverlauf", "Neues Ereignis"
   
8. `src/components/srm/SupplierRelationshipTab.tsx`
   - "Lieferantenbeziehung", "Bevorzugter Lieferant"
   - Risk ratings: "Niedrig", "Mittel", "Hoch"
   
9. `src/components/srm/KPIDashboard.tsx`
   - KPI labels
   
10. `src/components/srm/SRMReportingPanel.tsx`
    - Report labels, export text

#### Phase 2: Budget Module

**Files to Migrate:**
- `src/pages/Budget.tsx`
- `src/components/budget/*.tsx` (all budget components)

#### Phase 3: Auctions Module

**Files to Migrate:**
- `src/pages/Auctions.tsx`
- `src/components/auctions/*.tsx`
- `src/components/auctions/live/*.tsx`

#### Phase 4: Mandates/Matters Module

**Files to Migrate:**
- `src/pages/Mandates.tsx`
- `src/pages/MandateBoard.tsx`
- Related components

#### Phase 5: Templates, Invoices, Proposals

**Files to Migrate:**
- Template management components
- Invoice management components
- Proposal comparison components

#### Phase 6: Common Dialogs & Forms

**Files to Migrate:**
- All CRUD dialogs
- Form validation messages
- Toast notifications

---

### Translation File Structure

**Example: `src/i18n/locales/en/srm.json`**
```json
{
  "lawFirmProfile": "Law Firm Profile",
  "profileDescription": "Profile Description",
  "noProfileAvailable": "No profile available",
  "clickEditToCreate": "Click \"Edit\" to create a profile for this law firm.",
  "profileSaved": "Profile saved",
  "profileSavedDesc": "The profile was successfully updated.",
  "profileSaveError": "Could not save the profile.",
  
  "rateCard": "Rate Card",
  "adminEditable": "Admin - Editable",
  "viewOnly": "View Only",
  "comparisonMode": "Comparison Mode",
  "lawFirms": "Law Firms",
  "lawFirmsSelected": "{{count}} selected",
  "ratesSaved": "Hourly rates saved",
  "ratesSavedDesc": "The rate cards were successfully updated.",
  
  "averageRating": "Average Rating",
  "totalAssessments": "Total Assessments",
  "onTimeDelivery": "On-Time Delivery",
  "currentKPIs": "Current KPIs",
  "totalSpend": "Total Spend",
  "costSavings": "Cost Savings",
  "budgetAdherence": "Budget Adherence",
  
  "assessments": "Assessments",
  "newAssessment": "New Assessment",
  "createFirstAssessment": "Create First Assessment",
  "noAssessmentsYet": "No assessments created yet.",
  "startAssessing": "Start assessing this provider.",
  "assessmentCreated": "Assessment created",
  "assessmentCreatedDesc": "The assessment was successfully created.",
  
  "assessmentStatus": {
    "draft": "Draft",
    "internal_review": "Internal Review",
    "shared_with_supplier": "Shared with Supplier",
    "supplier_feedback_received": "Feedback Received",
    "finalized": "Finalized"
  },
  
  "assessmentType": {
    "post_matter": "Post-Matter",
    "quarterly": "Quarterly",
    "annual": "Annual",
    "ad_hoc": "Ad hoc"
  },
  
  "annualReviews": "Annual Reviews",
  "newAnnualReview": "New Annual Review",
  "planFirstMeeting": "Plan First Meeting",
  "noReviewsYet": "No annual reviews documented yet.",
  "planStrategicReview": "Plan your first strategic review meeting.",
  "completed": "Completed",
  "planned": "Planned",
  "nextReview": "Next Review",
  
  "documents": "Documents",
  "addDocument": "Add Document",
  "uploadNewDocument": "Upload New Document",
  "documentUploaded": "Document uploaded",
  "documentUploadedDesc": "The document was successfully added.",
  "documentDeleted": "Document deleted",
  "noDocuments": "No documents available",
  
  "documentType": {
    "contract": "Contract",
    "insurance": "Insurance",
    "assessment_report": "Assessment Report",
    "annual_review": "Annual Report",
    "rate_card": "Fee Schedule",
    "case_study": "Case Study",
    "presentation": "Presentation",
    "other": "Other"
  },
  
  "relationshipTimeline": "Relationship Timeline",
  "newEvent": "New Event",
  "noTimelineEvents": "No events in timeline",
  "eventCreated": "Event created",
  
  "eventType": {
    "first_contact": "First Contact",
    "first_rfp": "First RfP",
    "first_matter": "First Matter",
    "assessment": "Assessment",
    "annual_review": "Annual Review",
    "contract_signed": "Contract Signed",
    "issue_escalation": "Issue Escalation",
    "achievement": "Achievement",
    "note": "Note"
  },
  
  "supplierRelationship": "Supplier Relationship",
  "preferredSupplier": "Preferred Supplier",
  "markAsPreferred": "Mark as preferred supplier",
  "riskRating": "Risk Rating",
  "riskLow": "Low",
  "riskMedium": "Medium",
  "riskHigh": "High",
  "contractEnd": "Contract End",
  "nextReviewDue": "Next Review",
  "notSet": "Not set",
  "onboardingCompleted": "Onboarding Completed",
  "onboardingDate": "Onboarding Date",
  "internalNotes": "Internal Notes",
  "noNotesAvailable": "No notes available",
  "saved": "Saved",
  "relationshipInfoUpdated": "The relationship information was updated.",
  
  "reporting": "Reporting",
  "exportReport": "Export Report",
  "avgRating": "Avg. Rating",
  "fromAssessments": "from {{count}} assessments",
  "rehireRate": "Rehire Rate",
  "currentStatus": "Current Status",
  "recentActivities": "Recent Activities",
  "lastAssessment": "Last Assessment",
  "lastAnnualReview": "Last Annual Review"
}
```

---

### Date/Locale Handling

Components using date formatting need dynamic locale switching:

```typescript
import { useTranslation } from 'react-i18next';
import { de, enGB } from 'date-fns/locale';

const { i18n } = useTranslation();
const dateLocale = i18n.language === 'de' ? de : enGB;

// Usage
formatDistanceToNow(new Date(timestamp), { addSuffix: true, locale: dateLocale })
new Date(date).toLocaleDateString(i18n.language === 'de' ? 'de-DE' : 'en-GB')
```

---

### Implementation Order

| Phase | Scope | Estimated Components |
|-------|-------|---------------------|
| 1 | SRM Module (current page) | ~10 components |
| 2 | Budget Module | ~8 components |
| 3 | Auctions Module | ~10 components |
| 4 | Mandates/Matters | ~6 components |
| 5 | Templates/Invoices/Proposals | ~10 components |
| 6 | Common dialogs, forms, toasts | ~20 components |

---

### Technical Implementation

For each component, the migration follows this pattern:

```tsx
// Before
<CardTitle>Kanzleiprofil</CardTitle>
<Button>Bearbeiten</Button>
toast({ title: "Profil gespeichert" });

// After
import { useTranslation } from 'react-i18next';

const { t, i18n } = useTranslation(['srm', 'common']);
const dateLocale = i18n.language === 'de' ? de : enGB;

<CardTitle>{t('srm:lawFirmProfile')}</CardTitle>
<Button>{t('common:edit')}</Button>
toast({ title: t('srm:profileSaved') });
```

---

### Summary

This plan will ensure **100% UI translation coverage** when the user switches to English. All hardcoded German text will be replaced with translation keys that dynamically switch based on the language selector flag.

