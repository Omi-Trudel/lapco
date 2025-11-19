# eRFP - Electronic Request for Proposal Platform

## Übersicht

eRFP ist eine vollständige Beschaffungs- und Ausschreibungsplattform für juristische Dienstleistungen. Die Plattform verbindet Rechtsabteilungen (Inhouse Counsel) mit externen Rechtsberatern (Law Firms) und ermöglicht einen strukturierten RFP-Prozess von der Mandatserstellung bis zur Anbieterauswahl.

### Zielgruppen

- **Inhouse Counsel (Buy-Side)**: Rechtsabteilungen, die externe Rechtsberatung beschaffen möchten
- **External Counsel (Sell-Side)**: Anwaltskanzleien, die auf RFPs bieten und Leistungen anbieten

## Kernfunktionen

### 1. Mandate Management
- Erstellung und Verwaltung von Mandaten (Matters)
- Zuordnung zu Matter Types mit vorkonfigurierten Templates
- Kanban-Board basierte Workflow-Verwaltung
- Phasen und Work Packages mit detaillierten Aktivitäten
- Budget-Tracking und WIP-Überwachung

### 2. RFP Creation & Management (5-Schritt-Prozess)
1. **RFP Startpoint**: Auswahl des Mandats
2. **RFP Structure**: Überprüfung und Anpassung der Template-Struktur
3. **RFP Settings**: Konfiguration von Einreichungsfristen, Konfliktprüfung, Reverse Auction
4. **Invite Law Firms**: Auswahl und Einladung von Anbietern
5. **Review & Send**: Finale Überprüfung und Versand der RFP-Einladungen

### 3. External Dashboard (Bidder View)
- Konfliktprüfung (optional)
- Zugriff auf RFP-spezifische Kanban-Boards
- Bearbeitung von Work Packages mit Pricing und Fragen
- Einreichung von Proposals
- Deadline-Tracking

### 4. Proposal Comparison
- Excel-Style Comparison Table
- Heatmap-Visualisierung
- AI-gestützte Insights
- Market Intelligence Panel
- What-If Szenarien
- Export-Funktionalität

### 5. Reverse Auctions
- Live-Bidding mit Anti-Sniping Logik
- Mehrphasige Auktionen (Pre-Auction, Live, Post-Auction)
- Bidder Console mit Echtzeit-Updates
- Auction Lobby für Vorbereitung
- Umfassende Audit-Trail

### 6. Provider Management
- Provider-Profile mit Ratings
- Spezialisierungen und Kategorien
- Bewertungssystem nach Mandaten
- Supplier Relationship Management (SRM)
- Annual Reviews und Assessments

### 7. Budget & Financial Management
- Jährliche Budgets mit Fiscal Year Tracking
- Budget Allocations nach Matter Type, Region, Organizational Unit
- Budget Commitments und Consumption Tracking
- Forecasting und Burn Rate Analysis
- Approval Workflows für Budget Adjustments

### 8. Invoice Management
- Upload und Parsing von Invoices (PDF/Excel)
- AI-gestützte Line Item Analysis
- Timesheet Code Matching
- Budget Allocation Verification
- Rejection Workflows mit automatischen Benachrichtigungen

### 9. Analytics & Reporting
- Matter Dashboard mit KPIs
- Legal Spend Analysis
- Savings Calculations
- Performance Metrics
- Custom Time Period Filters

### 10. Communication
- Integriertes Message Board System
- Thread-basierte Kommunikation
- RFP-spezifische und Mandat-spezifische Threads
- Datei-Anhänge Support

### 11. Administration
- Organization Management
- User Management mit Rollen (Admin, User, Viewer)
- Template Management (System, Company, Personal)
- Email Template Configuration
- Rating Criteria Administration
- Organizational Units Management

## Architektur

### Frontend (`src/`)
```
src/
├── components/          # React Components
│   ├── admin/          # Admin-spezifische Komponenten
│   ├── anbieter/       # Provider/Supplier Komponenten
│   ├── auctions/       # Reverse Auction UI
│   ├── budget/         # Budget Management
│   ├── external/       # External User Dashboard
│   ├── invoices/       # Invoice Management
│   ├── mandates/       # Mandate/Matter Komponenten
│   ├── proposals/      # Proposal Comparison
│   ├── rfp/            # RFP Creation Flow
│   ├── shared/         # Wiederverwendbare Komponenten
│   ├── srm/            # Supplier Relationship Management
│   └── ui/             # shadcn/ui Base Components
├── hooks/              # Custom React Hooks
├── pages/              # Route Pages
├── providers/          # Context Providers
├── services/           # Business Logic & API Calls
├── types/              # TypeScript Type Definitions
└── utils/              # Helper Functions

```

### Backend (`supabase/`)
```
supabase/
├── migrations/         # Database Schema Migrations
└── functions/          # Edge Functions (Serverless)
    ├── send-rfp-emails/
    ├── analyze-invoice/
    ├── submit-bid/
    ├── send-auction-invitations/
    └── ...
```

## Technologie Stack

### Frontend
- **React 18.3** mit TypeScript 5.8
- **Vite 5.4** als Build Tool
- **TanStack Query** für Server State Management
- **Tailwind CSS** für Styling mit Design System
- **shadcn/ui** als Component Library
- **React Router DOM** für Navigation
- **React Hook Form** + Zod für Formular-Validierung
- **Recharts** für Datenvisualisierung
- **DND Kit** für Drag & Drop

### Backend
- **Supabase** (PostgreSQL + Realtime + Auth + Storage)
- **PostgreSQL 13+** als Datenbank
- **Edge Functions** (Deno Runtime) für Serverless Logic
- **Row Level Security (RLS)** für Datensicherheit
- **Resend** für E-Mail-Versand

## Installation & Setup

### Voraussetzungen
- Node.js 18+ und npm
- Supabase Account (für Backend)
- Git

### 1. Repository klonen
```bash
git clone <repository-url>
cd <project-folder>
```

### 2. Dependencies installieren
```bash
npm install
```

### 3. Environment Variables konfigurieren
Erstelle eine `.env` Datei im Root:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Supabase Projekt Setup

#### Datenbank Migrationen ausführen
```bash
# Supabase CLI installieren (falls noch nicht vorhanden)
npm install -g supabase

# Mit deinem Projekt verbinden
supabase link --project-ref your-project-ref

# Migrationen ausführen
supabase db push
```

#### Edge Functions deployen
```bash
# Alle Functions deployen
supabase functions deploy

# Oder einzelne Function deployen
supabase functions deploy send-rfp-emails
```

### 5. Development Server starten
```bash
npm run dev
```

Die App läuft dann auf `http://localhost:8080`

### 6. Admin User erstellen

Nach dem ersten Start:
1. Registriere einen User über die Auth-Seite
2. In Supabase SQL Editor:
```sql
-- User Type auf 'inhouse' setzen
UPDATE profiles 
SET user_type = 'inhouse'
WHERE user_id = 'your-user-id';

-- Zu einer Organisation als Admin hinzufügen
INSERT INTO organization_users (organization_id, user_id, role)
VALUES ('your-org-id', 'your-user-id', 'admin');
```

## Datenbank Struktur

### Wichtige Tabellen (gruppiert nach Funktion)

#### User Management
- `profiles` - User Profile mit user_type (inhouse/external/provider)
- `organizations` - Organisationen/Unternehmen
- `organization_users` - User-zu-Organisation Mapping mit Rollen
- `external_users` - Externe Anbieter-Kontakte
- `external_user_anbieter` - Zuordnung von External Users zu Anbietern

#### Mandate & Template Management
- `mandates` - Hauptentität für Matters/Mandates
- `system_templates` - System-bereitgestellte Templates
- `company_templates` - Unternehmens-spezifische Templates
- `personal_templates` - Persönliche User Templates
- `matter_types` - Verfügbare Matter Types
- `template_phases` - Phasen in Templates
- `template_work_packages` - Work Packages in Templates
- `template_activities` - Aktivitäten in Templates

#### RFP & Bidding
- `rfps` - RFP Hauptdaten
- `rfp_invitations` - Einladungen an Anbieter
- `anbieter` - Provider/Supplier Stammdaten
- `anbieter_rfp_boards` - Anbieter-spezifische RFP Board Daten
- `external_work_package_submissions` - Anbieter-Antworten zu Work Packages

#### Auctions
- `auctions` - Reverse Auction Daten
- `auction_access_tokens` - Zugang für Bidder
- `bidders` - Teilnehmende Bieter
- `bids` - Abgegebene Gebote
- `bid_revisions` - Änderungshistorie

#### Budget & Finance
- `annual_budgets` - Jährliche Budgets
- `budget_allocations` - Budget-Zuweisungen
- `budget_commitments` - Budget-Reservierungen
- `budget_adjustments` - Budget-Anpassungen mit Approval
- `budget_forecasts` - Budget-Prognosen

#### Invoice Management
- `invoices` - Rechnungen
- `timesheet_line_items` - Timesheet-Positionen
- `invoice_line_item_analysis` - AI-Analyse Ergebnisse
- `invoice_allocations` - Zuordnungen zu Work Packages

#### SRM & Performance
- `supplier_assessments` - Anbieter-Bewertungen
- `assessment_criteria_scores` - Detail-Scores
- `annual_review_meetings` - Jahresgespräche
- `bewertungen` - Legacy Bewertungssystem

#### Misc
- `message_threads` - Kommunikations-Threads
- `thread_messages` - Nachrichten
- `audit_events` - Audit-Log
- `kyc_documents` - KYC-Dokumente

### Wichtige RPC Functions

- `create_mandate_with_template` - Mandat mit Template-Kopie erstellen
- `update_mandate_wip_totals` - WIP-Summen aktualisieren
- `get_eligible_rfps_for_external_user` - Verfügbare RFPs für External User
- `calculate_budget_utilization` - Budget-Auslastung berechnen

## User Roles & Permissions

### User Types (in `profiles.user_type`)
- **inhouse**: Inhouse Counsel / Buy-Side
- **external**: External Counsel / Sell-Side
- **provider**: Provider/Supplier Admin

### Organization Roles (in `organization_users.role`)
- **admin**: Volle Rechte in der Organisation
- **user**: Standard-Zugriffsrechte
- **viewer**: Nur Lese-Rechte

### Permissions Matrix

| Feature | Inhouse Admin | Inhouse User | External | Provider Admin |
|---------|---------------|--------------|----------|----------------|
| Mandate erstellen | ✅ | ✅ | ❌ | ❌ |
| RFP erstellen | ✅ | ✅ | ❌ | ❌ |
| RFP beantworten | ❌ | ❌ | ✅ | ❌ |
| Proposals vergleichen | ✅ | ✅ | ❌ | ❌ |
| Auctions verwalten | ✅ | ✅ | ❌ | ❌ |
| Bieten in Auction | ❌ | ❌ | ✅ | ❌ |
| Provider verwalten | ✅ | ❌ | ❌ | ✅ |
| Budget verwalten | ✅ | Teilweise | ❌ | ❌ |
| Invoices prüfen | ✅ | ✅ | ❌ | ❌ |
| Admin Einstellungen | ✅ | ❌ | ❌ | ✅ |

## Workflow

### Kompletter RFP-Prozess

```mermaid
graph TD
    A[Inhouse Counsel Login] --> B[Mandat erstellen]
    B --> C[Matter Type & Template wählen]
    C --> D[Template anpassen]
    D --> E[RFP initiieren]
    
    E --> F[RFP Creation Step 1: Mandat wählen]
    F --> G[Step 2: Struktur überprüfen]
    G --> H[Step 3: Settings konfigurieren]
    H --> I[Step 4: Law Firms einladen]
    I --> J[Step 5: Review & Send]
    
    J --> K[E-Mail an External Counsel]
    
    K --> L[External Counsel Login]
    L --> M{Konfliktprüfung<br/>aktiviert?}
    
    M -->|Ja| N[Konfliktprüfung durchführen]
    M -->|Nein| O[Direkt zum Board]
    N --> O
    
    O --> P[Anbieter-Board bearbeiten]
    P --> Q[Work Packages ausfüllen]
    Q --> R[Pricing angeben]
    R --> S[Save & Submit]
    
    S --> T[Angebotsvergleich]
    T --> U{Reverse Auction<br/>geplant?}
    
    U -->|Ja| V[Auction durchführen]
    U -->|Nein| W[Anbieter auswählen]
    V --> W
    
    W --> X[Mandat zuweisen]
    X --> Y[Invoice Management]
    Y --> Z[Performance Assessment]
```

## API & Services

### Service Layer Organisation

Die Business Logic ist in Services organisiert (`src/services/`):

#### Core Services
- `supabaseService.ts` - Basis Supabase Wrapper
- `authService.ts` - Authentication & User Management
- `dashboardService.ts` - Dashboard Statistiken

#### Unified Services (`unified/`)
- `UnifiedWorkPackageService.ts` - Zentrale Work Package Operationen
- `UnifiedTemplateService.ts` - Template Management
- `ConsolidatedDataService.ts` - Generische CRUD Operationen
- `AtomicOperationService.ts` - Transaktionssichere Operationen

#### RFP & Auction Services
- `rfpInvitationService.ts` - RFP Einladungsmanagement
- `externalService.ts` - External User RFP-Zugriff
- `externalSubmissionService.ts` - Proposal Submissions
- `liveBiddingService.ts` - Reverse Auction Logic
- `auctionIntegrationService.ts` - Auction Integration

#### Budget & Finance Services
- `budgetService.ts` - Budget-Operationen
- `budgetAllocationMatcher.ts` - Budget-Matching
- `budgetCommitmentService.ts` - Commitment Tracking
- `budgetAlertService.ts` - Alert Management

#### Invoice Services
- `invoiceService.ts` - Invoice CRUD
- `invoiceAllocationService.ts` - Allocation zu Work Packages
- `invoiceAnalysisService.ts` - AI-gestützte Analyse
- `InvoiceImportService.ts` - PDF/Excel Import

#### Provider & SRM Services
- `providerService.ts` - Provider Management
- `srmService.ts` - Supplier Relationship Management
- `lawFirmService.ts` - Law Firm Profile Management

#### Analytics Services
- `matterDashboardService.ts` - Matter Analytics
- `savingsCalculationService.ts` - Savings Tracking
- `wipTrackingService.ts` - WIP Monitoring

#### Utility Services
- `TemplateService.ts` - Template Helpers
- `StatusMapper.ts` - Status Transformationen
- `PricingDataBridge.ts` - Pricing Data Handling

## Edge Functions

### Produktions-Functions

#### 1. `send-rfp-emails`
**Zweck**: Versendet RFP-Einladungen an ausgewählte Law Firms

**Trigger**: Manuell via API Call nach RFP Finalisierung

**Input**:
```typescript
{
  rfpId: string;
  invitationIds: string[];
}
```

**Ablauf**:
1. RFP-Daten und Template laden
2. Für jeden Invitation Record:
   - Access Token generieren
   - Personalisierte URL erstellen
   - E-Mail via Resend senden
   - Status auf 'sent' aktualisieren

#### 2. `analyze-invoice`
**Zweck**: AI-gestützte Analyse von Invoice Line Items

**Input**:
```typescript
{
  invoiceId: string;
  lineItems: Array<{
    id: string;
    description: string;
    amount: number;
    hours?: number;
  }>;
}
```

**Ablauf**:
1. Line Items mit Work Package Daten abgleichen
2. Rate Caps und Authorization prüfen
3. Anomalien erkennen (Duplikate, Excessive Hours)
4. AI-Reasoning für Allocations
5. Ergebnisse in `invoice_line_item_analysis` speichern

#### 3. `submit-bid`
**Zweck**: Verarbeitet Gebote in Reverse Auctions mit Anti-Sniping

**Input**:
```typescript
{
  auctionId: string;
  bidderId: string;
  priceEur: number;
}
```

**Ablauf**:
1. Auction Status & Rules validieren
2. Bid Decrement Check
3. Gebot in `bids` speichern
4. Anti-Sniping: Verlängert Auction bei Last-Minute Bids
5. Audit Event loggen

#### 4. `send-auction-invitations`
**Zweck**: Versendet Auction-Einladungen mit Zugangslinks

**Input**:
```typescript
{
  auctionId: string;
}
```

**Ablauf**:
1. Auction & Access Tokens laden
2. Email Template abrufen
3. Personalisierte E-Mails senden
4. `invitation_sent_at` aktualisieren

#### 5. `import-timesheet-data`
**Zweck**: Importiert Timesheet-Daten aus strukturierten Files

**Input**: Multipart Form Data mit Excel/CSV

**Ablauf**:
1. File parsen
2. Daten validieren (Required Fields, Formats)
3. Batch Insert in `timesheet_line_items`
4. Validation Report zurückgeben

#### 6. `daily-wip-sync`
**Zweck**: Tägliche Synchronisation von WIP-Totals für aktive Mandates

**Trigger**: Cron Job (täglich)

**Ablauf**:
1. Alle Mandates mit Status 'rfpd' laden
2. Für jedes Mandat: `update_mandate_wip_totals()` aufrufen
3. Success/Failure Report zurückgeben

#### 7. `send-budget-alert`
**Zweck**: Versendet Budget-Warnungen bei Schwellenwert-Überschreitung

**Trigger**: Automatisch bei Budget Threshold Events

**Input**:
```typescript
{
  allocationId: string;
  utilizationPct: number;
  allocationName: string;
  organizationId: string;
}
```

**Ablauf**:
1. Org Admins ermitteln
2. Alert Email mit Details generieren
3. Via Resend versenden
4. In `budget_alert_history` loggen

### Weitere Helper Functions
- `send-test-email` - Test-E-Mail Versand
- `password-reset` - Password Reset Token Generation
- `password-reset-verify` - Token Verification & Password Update
- `send-invoice-rejection-email` - Rejection Notifications

## Deployment

### Lovable Deployment (Staging/Production)

Die App ist auf Lovable gehostet:
- **Staging**: Automatisch deployed bei jedem Commit
- **Production**: Manuell via "Publish" Button

**Frontend Update**: Klick auf "Update" im Publish Dialog erforderlich
**Backend**: Edge Functions & Migrations deployen automatisch

### Self-Hosting

#### Option 1: Vercel
```bash
npm run build
vercel --prod
```

#### Option 2: Netlify
```bash
npm run build
netlify deploy --prod --dir=dist
```

#### Option 3: Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 8080
CMD ["npm", "run", "preview"]
```

### Edge Functions Deployment

```bash
# Alle Functions
supabase functions deploy

# Mit Secrets
supabase secrets set RESEND_API_KEY=your-key
supabase secrets set RESEND_FROM_EMAIL=noreply@yourdomain.com
```

## Development

### Projekt-Struktur Best Practices

#### Component Organization
- **Seiten-spezifische Components** → `src/components/{feature}/`
- **Wiederverwendbare Components** → `src/components/shared/`
- **UI Primitives** → `src/components/ui/`

#### State Management
- **Server State**: TanStack Query (React Query)
- **Local UI State**: React useState/useReducer
- **Global State**: Context API (OrganizationProvider, ProviderContextProvider)

#### Custom Hooks Pattern
```typescript
// Daten-Fetching Hook
export function useMandate(mandateId: string) {
  return useQuery({
    queryKey: ['mandate', mandateId],
    queryFn: () => mandateService.getMandate(mandateId),
  });
}

// Business Logic Hook
export function useMandateOperations() {
  const queryClient = useQueryClient();
  
  const createMutation = useMutation({
    mutationFn: mandateService.createMandate,
    onSuccess: () => {
      queryClient.invalidateQueries(['mandates']);
    },
  });
  
  return { create: createMutation.mutate };
}
```

#### Service Layer Pattern
```typescript
// services/exampleService.ts
class ExampleService {
  async getData(id: string) {
    const { data, error } = await supabase
      .from('table')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  }
}

export default new ExampleService();
```

### Code Quality

#### TypeScript
- Strikte Type Definitions in `src/types/`
- Keine `any` verwenden (außer für Legacy-Kompatibilität)
- Interface über Type Alias bevorzugen

#### Styling
- **Semantic Tokens** aus `index.css` verwenden
- Keine Hardcoded Colors (z.B. `text-white`)
- Responsive Design mit Tailwind Breakpoints

#### Error Handling
```typescript
try {
  const result = await service.operation();
  toast.success('Erfolgreich gespeichert');
} catch (error) {
  ErrorHandler.handle(error, {
    title: 'Fehler beim Speichern',
    logError: true,
  });
}
```

### Testing

**TODO**: Testing Setup mit Vitest und React Testing Library

### Database Migrations

Neue Migration erstellen:
```bash
supabase migration new migration_name
```

Best Practices:
- Immer mit Transaction Blocks arbeiten
- `IF NOT EXISTS` für idempotente Migrations
- RLS Policies nicht vergessen
- Rollback-Strategie dokumentieren

### Git Workflow

1. **Feature Branch** erstellen: `git checkout -b feature/new-feature`
2. **Commits**: Aussagekräftige Commit Messages
3. **Pull Request** erstellen
4. **Review** abwarten
5. **Merge** in `main`
6. **Deploy** via Lovable oder CI/CD

## Wichtige Hinweise

### Bekannte Einschränkungen
- **RLS Policies**: Müssen für jede neue Tabelle manuell konfiguriert werden
- **Edge Function Cold Start**: Erste Anfrage kann ~2-3 Sekunden dauern
- **File Upload Size**: Max 50MB für Supabase Storage
- **Real-time Connections**: Limitiert je nach Supabase Plan

### Best Practices
1. **Immer mit Organization Context arbeiten** - Alle Queries sollten organization_id Filter haben
2. **RLS testen** - Nach jeder Schema-Änderung RLS Policies verifizieren
3. **Migrations testen** - Vor Production immer in Staging testen
4. **Error Boundaries** - Kritische Components mit Error Boundaries wrappen
5. **Loading States** - Immer Loading & Error States in UI berücksichtigen

### Security Checklist
- [ ] RLS Policies für alle User-facing Tables
- [ ] JWT Token Validation in Edge Functions
- [ ] Input Validation (Zod Schemas)
- [ ] CORS Headers korrekt konfiguriert
- [ ] Secrets in Environment Variables
- [ ] Rate Limiting für kritische Endpoints
- [ ] SQL Injection Prevention (Prepared Statements via Supabase Client)

## Support & Kontakt

- **Issues**: GitHub Issues für Bug Reports
- **Dokumentation**: Siehe `/docs` (wenn vorhanden)
- **Lovable**: [https://docs.lovable.dev/](https://docs.lovable.dev/)

## Lizenz

[Lizenz einfügen]

---

**Version**: 1.0.0  
**Letztes Update**: 2025-11-19  
**Erstellt mit**: [Lovable](https://lovable.dev)