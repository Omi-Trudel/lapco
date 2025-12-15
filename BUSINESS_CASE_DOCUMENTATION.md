# eRFP Platform - Vollständige Technische Dokumentation für Business Case

**Dokumentversion:** 1.0  
**Erstellungsdatum:** 2025-12-15  
**Zweck:** Technische und funktionale Dokumentation für Gründungs-Business-Case und Enterprise-Lizenzierung

---

## Inhaltsverzeichnis

1. [Executive Summary](#1-executive-summary)
2. [Geschäftsprozesse und Workflows](#2-geschäftsprozesse-und-workflows)
3. [Benutzerrollen und Berechtigungen](#3-benutzerrollen-und-berechtigungen)
4. [UI-Architektur und Frontend](#4-ui-architektur-und-frontend)
5. [Backend-Architektur und Datenbank](#5-backend-architektur-und-datenbank)
6. [Sicherheitsarchitektur](#6-sicherheitsarchitektur)
7. [Integrationspunkte](#7-integrationspunkte)
8. [Enterprise Gaps](#8-enterprise-gaps)
9. [Technologie-Stack](#9-technologie-stack)
10. [Deployment und Infrastruktur](#10-deployment-und-infrastruktur)

---

## 1. Executive Summary

### 1.1 Produktbeschreibung

**eRFP (electronic Request for Proposal)** ist eine zweiseitige B2B-SaaS-Plattform für das Legal Procurement. Die Plattform verbindet:

- **Buy-Side (Inhouse Counsel):** Rechtsabteilungen von Unternehmen, die externe Rechtsberatung beschaffen
- **Sell-Side (External Counsel):** Kanzleien, die ihre Dienstleistungen anbieten

### 1.2 Kernfunktionen

| Funktionsbereich | Beschreibung |
|------------------|--------------|
| **Mandatsverwaltung** | Strukturierte Erfassung von Rechtsmandaten mit Kanban-Board |
| **RFP-Erstellung** | 6-stufiger Wizard zur Erstellung von Ausschreibungen |
| **Angebotsvergleich** | Tabellarischer Vergleich aller Angebote mit Preisanalyse |
| **Reverse Auctions** | Live-Auktionen mit Anti-Sniping-Mechanismus |
| **Rechnungsprüfung** | KI-gestützte Analyse und Freigabe von Rechnungen |
| **Budgetverwaltung** | Drei-Ebenen-Budgetmodell (Gesamt → Allokiert → Gebunden) |
| **Supplier Relationship Management** | Bewertung und Jahresgespräche mit Kanzleien |

### 1.3 Marktpositionierung

**Feeval.com - Transforming Fees into Value**

Zielmarkt: Große Unternehmen mit signifikanten Ausgaben für externe Rechtsberatung (>1M EUR/Jahr)

---

## 2. Geschäftsprozesse und Workflows

### 2.1 Hauptprozess: RFP-Lebenszyklus

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         RFP LIFECYCLE OVERVIEW                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌────────────┐ │
│  │   MANDATE    │───▶│   RFP        │───▶│  BIDDING     │───▶│  AWARD     │ │
│  │   CREATION   │    │   CREATION   │    │   PHASE      │    │  DECISION  │ │
│  └──────────────┘    └──────────────┘    └──────────────┘    └────────────┘ │
│         │                   │                   │                   │        │
│         ▼                   ▼                   ▼                   ▼        │
│   - Matter Type       - 6-Step Wizard     - Proposals         - Comparison  │
│   - Template          - Law Firm Invite   - Conflict Check    - Auction     │
│   - Work Packages     - Deadline Set      - Q&A               - Selection   │
│   - Pricing Model     - Email Dispatch    - Submissions       - Contract    │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 2.2 Detaillierter Prozess: Mandatserstellung

**Prozesseigner:** Inhouse Counsel  
**Trigger:** Neuer Bedarf an externer Rechtsberatung  

| Schritt | Aktion | System-Reaktion |
|---------|--------|-----------------|
| 1 | User navigiert zu "Mandate" | Dashboard zeigt aktive Mandate |
| 2 | User klickt "Neues Mandat" | Formular-Dialog öffnet sich |
| 3 | User wählt `matter_type` | System lädt passende Templates |
| 4 | User wählt Template-Typ | System-/Unternehmens-/Persönliche Vorlage |
| 5 | User bestätigt Erstellung | Mandat wird in DB angelegt |
| 6 | System kopiert Template | `matter_templates` wird aus Vorlage erstellt |
| 7 | User öffnet Kanban-Board | Phasen und Work Packages werden angezeigt |
| 8 | User passt Work Packages an | Scope, Fragen, Pricing werden definiert |

**Datenfluss:**
```
system_templates / company_templates / personal_templates
          │
          ▼ (Copy on Create)
    matter_templates (mandate_id = new mandate)
          │
          ▼ (Extract for display)
    mandate_work_packages (separate relational table)
```

### 2.3 Detaillierter Prozess: RFP-Erstellung

**6-Stufen-Wizard:**

| Schritt | Name | Funktion |
|---------|------|----------|
| **1** | Startpunkt | Mandat-Auswahl, Grunddaten erfassen |
| **2** | AI Smart Scoping | KI-Unterstützung für Scope-Definition (optional) |
| **3** | Strukturierung | Work Packages und Phasen finalisieren |
| **4** | Einstellungen | Konfliktprüfung, Reverse Auction, Einreichungsfrist |
| **5** | Kanzlei-Einladung | Anbieter auswählen (aus `anbieter`-Tabelle) |
| **6** | Review & Versand | Zusammenfassung, E-Mail-Template, Versand |

**Datenmodell RFP:**
```typescript
rfps {
  id: UUID
  mandate_id: UUID (FK → mandates)
  user_id: UUID (creator)
  step_data: JSONB {
    selectedMandate: {...},
    selectedProviders: UUID[],
    conflictCheckEnabled: boolean,
    reverseAuctionEnabled: boolean,
    einreichungsfrist: ISO-Date,
    selectedEmailTemplate: UUID
  }
  current_step: 1-6
  status: 'open' | 'sent' | 'ready_for_auction' | 'completed'
}
```

### 2.4 Detaillierter Prozess: Bidder Journey (External Counsel)

**Prozesseigner:** External Counsel (Kanzlei)  
**Trigger:** E-Mail mit RFP-Einladung  

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    EXTERNAL COUNSEL BIDDER JOURNEY                       │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  1. E-Mail erhalten                                                      │
│     └──▶ Deep-Link mit access_token                                      │
│                                                                          │
│  2. Login/Registrierung                                                  │
│     └──▶ /external/auth (ExternalAuthProvider)                          │
│     └──▶ external_users + external_user_anbieter (Verknüpfung)          │
│                                                                          │
│  3. Konfliktprüfung (wenn aktiviert)                                    │
│     └──▶ ConflictCheckModal                                             │
│     └──▶ rfp_invitations.conflict_check_data = {...}                    │
│                                                                          │
│  4. Proposal-Board öffnen                                               │
│     └──▶ anbieter_rfp_boards (kopierte Matter-Template-Struktur)        │
│     └──▶ Jeder Anbieter hat eigene, isolierte Board-Daten               │
│                                                                          │
│  5. Work Packages bearbeiten                                            │
│     └──▶ EnhancedWorkPackageDrawer                                      │
│     └──▶ Pricing ausfüllen, Fragen beantworten                          │
│     └──▶ external_work_package_submissions speichern                    │
│                                                                          │
│  6. Angebot einreichen                                                  │
│     └──▶ Validierung: Alle WPs müssen 'final' sein                      │
│     └──▶ rfp_invitations.status = 'submitted'                           │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

**Schlüssel-Tabellen:**
- `rfp_invitations`: Einladung pro Anbieter, Status-Tracking
- `anbieter_rfp_boards`: Kopierte Board-Struktur für jeden Anbieter
- `external_work_package_submissions`: Pricing/Antworten pro Work Package

### 2.5 Detaillierter Prozess: Reverse Auction

**Voraussetzungen:**
- RFP mit `reverseAuctionEnabled: true`
- Mindestens 2 eingereichte Proposals
- Auktionstermin definiert

**Phasen:**
```
setup → lobby → active → extended (optional) → ended
```

| Phase | Beschreibung |
|-------|--------------|
| **setup** | Auktion konfigurieren, Bidder einladen |
| **lobby** | Bidder warten, Countdown bis Start |
| **active** | Live-Bidding, Echtzeit-Updates |
| **extended** | Anti-Sniping: Verlängerung bei Gebot in letzten X Minuten |
| **ended** | Auktion beendet, Gewinner ermittelt |

**TBV-Berechnung (Total Bid Value):**
```sql
TBV = Σ(Festpreise) + Σ(Indikative Beträge) + Σ(Caps)
```

### 2.6 Detaillierter Prozess: Rechnungsprüfung

**Invoice Lifecycle:**
```
draft → pending_review → approved | rejected | corrections_required
```

**Datenfluss:**
```
CSV-Import (Timesheet-Daten)
        │
        ▼
timesheet_line_items (individuelle Zeilen)
        │
        ▼
Matching via timesheet_code → mandate_work_packages
        │
        ▼
AI-Analyse (optional, via Edge Function)
        │
        ▼
Review durch Inhouse Counsel
        │
        ▼
Allokation zu Budget (budget_commitments)
```

### 2.7 Detaillierter Prozess: Budgetverwaltung

**Drei-Ebenen-Modell:**

```
┌─────────────────────────────────────────────────────────────────┐
│ GESAMTBUDGET (annual_budgets.total_budget)                      │
│ ═══════════════════════════════════════════                     │
│ Konstante Referenz für das Fiskaljahr                           │
│                                                                  │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │ ALLOKIERT (Σ budget_allocations.allocated_amount)       │   │
│   │ ───────────────────────────────────────────────         │   │
│   │ Vorab zugeordnet zu Regions/Rechtsgebieten              │   │
│   │                                                          │   │
│   │   ┌─────────────────────────────────────────────────┐   │   │
│   │   │ GEBUNDEN/TBV (Σ budget_commitments)             │   │   │
│   │   │ ─────────────────────────────────               │   │   │
│   │   │ Tatsächlich an Kanzleien vergeben               │   │   │
│   │   │                                                  │   │   │
│   │   │   ┌─────────────────────────────────────────┐   │   │   │
│   │   │   │ VERBRAUCHT (consumed_amount)            │   │   │   │
│   │   │   │ Freigegebene Rechnungen                 │   │   │   │
│   │   │   └─────────────────────────────────────────┘   │   │   │
│   │   └─────────────────────────────────────────────────┘   │   │
│   └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. Benutzerrollen und Berechtigungen

### 3.1 Rollenübersicht

| Rolle | Kontext | Beschreibung |
|-------|---------|--------------|
| **systemadmin** | Global | Vollzugriff auf alle Daten und Funktionen |
| **admin** | Organisation | Admin einer Kunden-Organisation |
| **user** | Organisation | Standard-Mitarbeiter einer Rechtsabteilung |
| **viewer** | Organisation | Nur-Lese-Zugriff |
| **external** | External Counsel | Kanzlei-Mitarbeiter (separate Auth) |

### 3.2 Datenbank-Enums

```sql
-- App-weite Rollen
CREATE TYPE app_role AS ENUM ('admin', 'user');

-- Organisations-Rollen
CREATE TYPE organization_role AS ENUM ('admin', 'user', 'viewer');

-- Mandats-Rollen
CREATE TYPE mandate_member_role AS ENUM ('viewer', 'editor');
```

### 3.3 Multi-Tenancy-Struktur

```
organizations
├── organization_users (user_id, organization_id, role)
│
├── mandates (organization_id)
│   └── mandate_members (user_id, mandate_id, role)
│
├── annual_budgets (organization_id)
│   └── budget_allocations
│       └── budget_commitments
│
├── supplier_assessments (organization_id)
│
└── company_templates (organization_id)
```

### 3.4 Row-Level Security (RLS) Policies

**Beispiel: mandates-Tabelle**

```sql
-- Owners can view their mandates
CREATE POLICY "Owners can view their mandates"
ON mandates FOR SELECT
USING (owner_id = auth.uid());

-- Organization members can view mandates
CREATE POLICY "Organization members can view mandates"
ON mandates FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM organization_users ou
    WHERE ou.organization_id = mandates.organization_id
    AND ou.user_id = auth.uid()
  )
);

-- Mandate members can view
CREATE POLICY "Mandate members can view"
ON mandates FOR SELECT
USING (is_member_of_mandate(id, auth.uid()));
```

### 3.5 Berechtigungsmatrix

| Aktion | systemadmin | org admin | user | viewer | external |
|--------|:-----------:|:---------:|:----:|:------:|:--------:|
| Mandate erstellen | ✅ | ✅ | ✅ | ❌ | ❌ |
| Mandate lesen (eigene Org) | ✅ | ✅ | ✅ | ✅ | ❌ |
| RFP erstellen | ✅ | ✅ | ✅ | ❌ | ❌ |
| RFP versenden | ✅ | ✅ | ✅ | ❌ | ❌ |
| Proposal einreichen | ❌ | ❌ | ❌ | ❌ | ✅ |
| Auktion erstellen | ✅ | ✅ | ✅ | ❌ | ❌ |
| Auktion bieten | ❌ | ❌ | ❌ | ❌ | ✅ |
| Rechnung prüfen | ✅ | ✅ | ✅ | ❌ | ❌ |
| Budget verwalten | ✅ | ✅ | ❌ | ❌ | ❌ |
| User verwalten | ✅ | ✅ | ❌ | ❌ | ❌ |
| Anbieter verwalten | ✅ | ✅ | ❌ | ❌ | ❌ |

---

## 4. UI-Architektur und Frontend

### 4.1 Technologie-Stack

| Technologie | Version | Zweck |
|-------------|---------|-------|
| React | 18.3.1 | UI-Framework |
| TypeScript | - | Type Safety |
| Vite | - | Build Tool |
| Tailwind CSS | - | Styling |
| shadcn/ui | - | Component Library |
| React Router | 6.30.1 | Routing |
| TanStack Query | 5.87.1 | Server State Management |
| Recharts | 2.15.4 | Charts |
| React Beautiful DnD | 13.1.1 | Drag & Drop |
| Framer Motion | - | Animations |

### 4.2 Seitenstruktur (Routes)

```
/                          → Index (Dashboard)
/home                      → Home (Category Selection)
/auth                      → Authentication

# Mandate Management
/mandates                  → Mandate List
/mandates/:id              → Mandate Kanban Board

# RFP Process
/rfp                       → RFP Creation Wizard
/rfps                      → RFP List
/proposals                 → Proposal Comparison

# Auctions
/auctions                  → Auction List
/auctions/:id/live         → Live Auction View
/auction-dashboard/:id     → Auction Admin Dashboard

# Templates
/vorlagen                  → Template Management
/template-workflow/:id     → Template Editor

# Supplier Management
/providers                 → Provider Overview
/providers/:id             → Provider Details
/kanzleiprofile            → Law Firm Profiles
/kanzleiprofile/:id        → Law Firm Detail
/rate-cards                → Rate Card Management

# Financial
/invoices                  → Invoice Management
/budget                    → Budget Management

# Communication
/messages                  → Message Board
/kyc-portal                → KYC Document Portal

# Administration
/admin                     → Admin Panel
/org-admin                 → Organization User Management

# External Counsel Routes
/external/auth             → External Login
/external/dashboard        → External Dashboard
/external/rfp/:rfpId/board → RFP Board Access
/external/anbieter-board/:rfpId/:anbieterId → Anbieter-specific Board

# Auction Bidder Routes
/auction-auth              → Auction Authentication
/auctions/:auctionId/lobby → Auction Lobby
```

### 4.3 Layout-Struktur

```
┌─────────────────────────────────────────────────────────────────┐
│ Header                                                           │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Logo │ Org Switcher │ "Feeval.com" Branding │ User Menu     │ │
│ └─────────────────────────────────────────────────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│ ┌──────────┐ ┌──────────────────────────────────────────────┐  │
│ │ Sidebar  │ │ Main Content Area                             │  │
│ │          │ │                                                │  │
│ │ - Home   │ │ ┌────────────────────────────────────────────┐│  │
│ │ - Dash   │ │ │                                            ││  │
│ │ - Mandate│ │ │  Page-specific content                     ││  │
│ │ - RFP    │ │ │  (Cards, Tables, Kanban, Forms, etc.)      ││  │
│ │ - ...    │ │ │                                            ││  │
│ │          │ │ └────────────────────────────────────────────┘│  │
│ └──────────┘ └──────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### 4.4 Komponentenhierarchie

```
App.tsx
├── AuthProvider (Context)
├── ProviderContextProvider (Context)
├── OrganizationProvider (Context)
│
├── Header.tsx
│   ├── OrganizationSwitcher.tsx
│   └── User Menu (Avatar, Logout)
│
├── Sidebar.tsx
│   └── Navigation Items (filtered by category)
│
└── Routes
    ├── Index.tsx (Dashboard)
    │   ├── KPICard.tsx
    │   ├── ActiveMandates.tsx
    │   ├── ActiveRFPsCard.tsx
    │   ├── RecentActivity.tsx
    │   └── BudgetOverview.tsx
    │
    ├── Mandates.tsx
    │   └── MandateCard.tsx (per mandate)
    │
    ├── MandateBoard.tsx
    │   ├── DroppablePhase.tsx
    │   ├── SortableWorkPackageCard.tsx
    │   └── EnhancedWorkPackageDrawer.tsx
    │       ├── Scope Sections
    │       ├── Questions Section
    │       ├── Pricing Section
    │       └── Comments Section
    │
    ├── RFPCreation.tsx
    │   ├── RFPStartpoint.tsx (Step 1)
    │   ├── AISmartScoping.tsx (Step 2)
    │   ├── RFPStructure.tsx (Step 3)
    │   ├── RFPSettings.tsx (Step 4)
    │   ├── InviteLawFirms.tsx (Step 5)
    │   └── RFPReviewSend.tsx (Step 6)
    │
    ├── ProposalComparison.tsx
    │   └── ExcelStyleComparisonTable.tsx
    │
    ├── InvoiceManagement.tsx
    │   ├── InvoiceListTable.tsx
    │   ├── InvoiceUploadDialog.tsx
    │   └── InvoiceReviewDialog.tsx
    │
    └── Budget.tsx
        ├── BudgetOverviewCards.tsx
        ├── BudgetAllocationTable.tsx
        ├── BudgetBurnRateChart.tsx
        └── BudgetCommitmentsList.tsx
```

### 4.5 Design System

**Tailwind Config:**
```typescript
// tailwind.config.ts
colors: {
  'legal-gray': 'hsl(var(--legal-gray))',
  'legal-accent': 'hsl(var(--legal-accent))',
  'primary-soft': 'hsl(var(--primary-soft))',
  // ... semantic tokens
}
```

**CSS Variables (index.css):**
```css
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --primary: 222.2 47.4% 11.2%;
  --primary-foreground: 210 40% 98%;
  --legal-gray: 220 14% 20%;
  --legal-accent: 217 91% 60%;
  --gradient-subtle: linear-gradient(...);
  --shadow-elegant: ...;
}
```

---

## 5. Backend-Architektur und Datenbank

### 5.1 Supabase-Architektur

```
┌─────────────────────────────────────────────────────────────────┐
│                     SUPABASE BACKEND                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌───────────┐ │
│  │ PostgreSQL │  │ Auth       │  │ Edge       │  │ Storage   │ │
│  │ Database   │  │ (GoTrue)   │  │ Functions  │  │ (S3-like) │ │
│  └────────────┘  └────────────┘  └────────────┘  └───────────┘ │
│        │               │               │               │        │
│        ▼               ▼               ▼               ▼        │
│   - 50+ Tables     - Email/Pass   - Deno Runtime  - Buckets    │
│   - RLS Policies   - OAuth        - HTTP Endpoints- Files      │
│   - Functions      - JWT Tokens   - Scheduled Jobs             │
│   - Triggers       - User Mgmt    - External APIs              │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 5.2 Datenbank-Schema (Kerntabellen)

#### 5.2.1 Organizations & Users

```sql
organizations (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ
)

organization_users (
  user_id UUID REFERENCES auth.users,
  organization_id UUID REFERENCES organizations,
  role organization_role,
  created_at TIMESTAMPTZ,
  PRIMARY KEY (user_id, organization_id)
)

profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users,
  display_name TEXT,
  user_type TEXT, -- 'internal' | 'external'
  created_at TIMESTAMPTZ
)
```

#### 5.2.2 Mandates & Templates

```sql
mandates (
  id UUID PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  matter_type TEXT,
  status mandate_status, -- 'open' | 'active' | 'rfpd' | 'archived'
  owner_id UUID REFERENCES auth.users,
  organization_id UUID REFERENCES organizations,
  template_id UUID REFERENCES matter_templates,
  confidential BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)

matter_templates (
  id UUID PRIMARY KEY,
  mandate_id UUID REFERENCES mandates,
  phases JSONB, -- {buckets: [], workPackages: []}
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)

mandate_work_packages (
  id UUID PRIMARY KEY,
  mandate_id UUID REFERENCES mandates,
  work_package_id TEXT NOT NULL,
  timesheet_code TEXT, -- e.g., "1.2" for Phase 1, WP 2
  pricing_details JSONB,
  wip_total_billed NUMERIC DEFAULT 0,
  wip_last_updated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)
```

#### 5.2.3 RFP & Invitations

```sql
rfps (
  id UUID PRIMARY KEY,
  mandate_id UUID REFERENCES mandates,
  user_id UUID REFERENCES auth.users,
  step_data JSONB, -- Wizard state
  current_step INTEGER DEFAULT 1,
  status rfp_status, -- 'open' | 'sent' | 'ready_for_auction' | 'completed'
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)

rfp_invitations (
  id UUID PRIMARY KEY,
  rfp_id UUID REFERENCES rfps,
  anbieter_id UUID REFERENCES anbieter,
  access_token TEXT UNIQUE,
  status TEXT, -- 'pending' | 'accessed' | 'conflict_identified' | 'submitted'
  conflict_check_required BOOLEAN DEFAULT false,
  conflict_check_completed BOOLEAN DEFAULT false,
  conflict_check_data JSONB,
  invited_at TIMESTAMPTZ
)
```

#### 5.2.4 Anbieter & External Users

```sql
anbieter (
  id UUID PRIMARY KEY,
  name VARCHAR NOT NULL,
  description TEXT,
  logo_url TEXT,
  size_desc VARCHAR,
  specialties JSONB,
  afa_rate NUMERIC,
  category panel_category,
  preferred_supplier BOOLEAN DEFAULT false,
  risk_rating supplier_risk_rating,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)

external_users (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES auth.users,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)

external_user_anbieter (
  id UUID PRIMARY KEY,
  external_user_id UUID REFERENCES external_users,
  anbieter_id UUID REFERENCES anbieter,
  created_at TIMESTAMPTZ
)

anbieter_rfp_boards (
  id UUID PRIMARY KEY,
  rfp_id UUID REFERENCES rfps,
  anbieter_id UUID REFERENCES anbieter,
  board_data JSONB, -- Kopie der matter_templates.phases
  access_token TEXT,
  status TEXT DEFAULT 'pending',
  total_festpreis_amount NUMERIC DEFAULT 0,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)

external_work_package_submissions (
  id UUID PRIMARY KEY,
  rfp_invitation_id UUID REFERENCES rfp_invitations,
  external_user_id UUID REFERENCES external_users,
  work_package_id TEXT NOT NULL,
  pricing_data JSONB,
  question_answers JSONB,
  status TEXT, -- 'open' | 'draft' | 'final'
  progress_percentage INTEGER,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)
```

#### 5.2.5 Auctions

```sql
auctions (
  id UUID PRIMARY KEY,
  rfp_id UUID REFERENCES rfps,
  project_name TEXT NOT NULL,
  created_by UUID REFERENCES auth.users,
  status TEXT, -- 'draft' | 'active' | 'ended'
  current_phase auction_phase, -- 'setup' | 'lobby' | 'active' | 'extended' | 'ended'
  start_time TIMESTAMPTZ,
  scheduled_end_time TIMESTAMPTZ,
  current_end_time TIMESTAMPTZ,
  minimum_bid_decrement NUMERIC DEFAULT 1000,
  anti_sniping_window_min INTEGER DEFAULT 5,
  anti_sniping_extension_min INTEGER DEFAULT 5,
  max_extensions INTEGER DEFAULT 10,
  extension_count INTEGER DEFAULT 0,
  reserve_price NUMERIC,
  visibility_mode TEXT DEFAULT 'rank_only',
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)

bidders (
  id UUID PRIMARY KEY,
  auction_id UUID REFERENCES auctions,
  anbieter_id UUID REFERENCES anbieter,
  name TEXT NOT NULL,
  initial_price NUMERIC NOT NULL, -- TBV
  color CHAR(7), -- Hex color
  is_connected BOOLEAN DEFAULT false,
  connection_status TEXT DEFAULT 'offline',
  last_activity_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ
)

bids (
  id UUID PRIMARY KEY,
  auction_id UUID REFERENCES auctions,
  bidder_id UUID REFERENCES bidders,
  price_eur NUMERIC NOT NULL,
  user_id UUID,
  triggered_extension BOOLEAN DEFAULT false,
  time_remaining_seconds INTEGER,
  is_valid BOOLEAN DEFAULT true,
  validation_message TEXT,
  note TEXT,
  created_at TIMESTAMPTZ
)
```

#### 5.2.6 Invoices

```sql
invoices (
  id UUID PRIMARY KEY,
  invoice_number TEXT NOT NULL,
  mandate_id UUID REFERENCES mandates,
  anbieter_id UUID REFERENCES anbieter,
  invoice_date DATE NOT NULL,
  currency TEXT DEFAULT 'EUR',
  total_amount NUMERIC NOT NULL,
  status invoice_status, -- 'draft' | 'pending_review' | 'approved' | 'rejected'
  billing_period_from DATE,
  billing_period_to DATE,
  reviewed_by UUID,
  reviewed_at TIMESTAMPTZ,
  rejection_reason TEXT,
  version_number INTEGER DEFAULT 1,
  parent_invoice_id UUID, -- für Korrekturen
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)

timesheet_line_items (
  id UUID PRIMARY KEY,
  invoice_id UUID REFERENCES invoices,
  timesheet_code TEXT NOT NULL, -- Verknüpfung zu work_packages
  line_type line_type, -- 'aufwand' | 'cap' | 'fixed_fee'
  line_amount NUMERIC NOT NULL,
  narrative TEXT,
  hours_worked NUMERIC,
  hourly_rate NUMERIC,
  lawyer_name TEXT,
  seniority_level TEXT,
  entry_date DATE,
  status line_item_status, -- 'pending' | 'approved' | 'rejected'
  rejection_reason TEXT,
  ai_confidence_score NUMERIC,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)
```

#### 5.2.7 Budget

```sql
annual_budgets (
  id UUID PRIMARY KEY,
  organization_id UUID REFERENCES organizations,
  fiscal_year INTEGER NOT NULL,
  total_budget NUMERIC NOT NULL,
  status TEXT DEFAULT 'draft',
  approved_by UUID,
  approved_at TIMESTAMPTZ,
  notes TEXT,
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)

budget_allocations (
  id UUID PRIMARY KEY,
  annual_budget_id UUID REFERENCES annual_budgets,
  matter_type TEXT NOT NULL,
  region TEXT,
  organizational_unit_id UUID REFERENCES organizational_units,
  allocated_amount NUMERIC DEFAULT 0,
  reserved_amount NUMERIC DEFAULT 0,
  consumed_amount NUMERIC DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)

budget_commitments (
  id UUID PRIMARY KEY,
  budget_allocation_id UUID REFERENCES budget_allocations,
  mandate_id UUID REFERENCES mandates,
  rfp_invitation_id UUID REFERENCES rfp_invitations,
  commitment_amount NUMERIC DEFAULT 0, -- TBV at award
  consumed_amount NUMERIC DEFAULT 0,
  commitment_date TIMESTAMPTZ DEFAULT now(),
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)
```

### 5.3 Datenbank-Funktionen (RPC)

| Funktion | Beschreibung |
|----------|--------------|
| `get_user_organizations()` | Liefert Organisationen des aktuellen Users |
| `is_systemadmin(user_id)` | Prüft Systemadmin-Rolle |
| `has_org_role(user_id, org_id, role)` | Prüft Org-Rolle |
| `is_member_of_mandate(mandate_id, user_id)` | Prüft Mandatsmitgliedschaft |
| `calculate_festpreis_total(rfp_id, anbieter_id, board_data)` | Berechnet TBV |
| `submit_auction_bid(auction_id, bidder_id, price)` | Validiert und speichert Gebot |
| `validate_bid_amount(auction_id, bidder_id, price)` | Validiert Gebotshöhe |
| `accept_rfp_proposal(invitation_id)` | Vergabe an Kanzlei |

### 5.4 Edge Functions

| Funktion | Zweck |
|----------|-------|
| `send-rfp-emails` | E-Mail-Versand für RFP-Einladungen |
| `send-auction-invitations` | E-Mail-Versand für Auktionen |
| `send-budget-alert` | Budget-Warnungen per E-Mail |
| `send-invoice-rejection-email` | Ablehnungs-Benachrichtigung |
| `submit-bid` | Gebots-Validierung und -Speicherung |
| `analyze-invoice` | KI-gestützte Rechnungsanalyse |
| `import-timesheet-data` | CSV-Import von Zeiterfassungsdaten |
| `password-reset` / `password-reset-verify` | Passwort-Reset-Flow |
| `daily-wip-sync` | Tägliche WIP-Synchronisation |

---

## 6. Sicherheitsarchitektur

### 6.1 Authentifizierung

**Interne User (Inhouse Counsel):**
```
┌─────────────────────────────────────────────────────────────────┐
│ Supabase Auth (GoTrue)                                           │
├─────────────────────────────────────────────────────────────────┤
│ - E-Mail/Passwort-Login                                          │
│ - JWT Token (access + refresh)                                   │
│ - Session-Management via Supabase Client                         │
│ - Hook: useAuth() → AuthContext                                  │
└─────────────────────────────────────────────────────────────────┘
```

**Externe User (External Counsel):**
```
┌─────────────────────────────────────────────────────────────────┐
│ Token-basierter Zugang + Supabase Auth                           │
├─────────────────────────────────────────────────────────────────┤
│ 1. E-Mail mit Deep-Link (enthält access_token)                   │
│ 2. Login/Registrierung via /external/auth                        │
│ 3. Verknüpfung: auth.users → external_users → anbieter          │
│ 4. Hook: useExternalAuth() → ExternalAuthContext                 │
│ 5. Separate Route-Protection                                     │
└─────────────────────────────────────────────────────────────────┘
```

### 6.2 Autorisierung (Row-Level Security)

**Schichtmodell:**

```
┌─────────────────────────────────────────────────────────────────┐
│ Layer 1: Global Admin Check                                      │
│ is_systemadmin(auth.uid()) → Full Access                        │
├─────────────────────────────────────────────────────────────────┤
│ Layer 2: Organization Scope                                      │
│ has_org_role(auth.uid(), org_id, role) → Org-specific Access    │
├─────────────────────────────────────────────────────────────────┤
│ Layer 3: Resource Ownership                                      │
│ owner_id = auth.uid() → Own Resources                           │
├─────────────────────────────────────────────────────────────────┤
│ Layer 4: Explicit Membership                                     │
│ is_member_of_mandate(id, auth.uid()) → Shared Resources         │
├─────────────────────────────────────────────────────────────────┤
│ Layer 5: External Access                                         │
│ Token + User Verification → External Counsel Access             │
└─────────────────────────────────────────────────────────────────┘
```

### 6.3 Tenant-Isolierung

**Garantien:**
- Jede Abfrage enthält implizite `organization_id` Filterung via RLS
- Anbieter-Boards sind strikt isoliert (`anbieter_id`-Check)
- Cross-Tenant-Zugriff nur für Systemadmins möglich

### 6.4 Daten-Sensitivität

| Datentyp | Klassifikation | Schutzmaßnahmen |
|----------|----------------|-----------------|
| Personendaten | Hoch | RLS, Verschlüsselung at rest |
| Preisdaten | Hoch | Bidder-Isolierung, Audit-Log |
| Vertragsdaten | Hoch | RLS, Backup-Verschlüsselung |
| Rechnungsdaten | Mittel | RLS, Versionierung |
| Kommunikation | Mittel | RLS, Thread-Isolation |

---

## 7. Integrationspunkte

### 7.1 E-Mail-Integration (Resend)

**Konfiguration:**
```
Secret: RESEND_API_KEY
Provider: Resend (resend.com)
```

**Verwendung in Edge Functions:**
```typescript
import { Resend } from 'resend';
const resend = new Resend(Deno.env.get('RESEND_API_KEY'));

await resend.emails.send({
  from: 'noreply@feeval.com',
  to: recipient,
  subject: subject,
  html: emailBody
});
```

### 7.2 Template-System für E-Mails

**Tabelle:** `rfp_email_templates`

**Platzhalter:**
- `{{anbieter_name}}` → Kanzleiname
- `{{einreichungsfrist}}` → Deadline
- `{{rfp_link}}` → Deep-Link zum RFP
- `{{absender_name}}` → Inhouse Counsel Name

### 7.3 Zukünftige Integrationen (Enterprise Gaps)

| Integration | Status | Priorität |
|-------------|--------|-----------|
| LDAP/AD (SSO) | Nicht implementiert | Hoch |
| SAP (ERP) | Nicht implementiert | Hoch |
| DocuSign (eSignature) | Nicht implementiert | Mittel |
| MS Teams | Nicht implementiert | Mittel |
| Legal Tech APIs | Nicht implementiert | Niedrig |

---

## 8. Enterprise Gaps

### 8.1 Multi-Tenancy (Enterprise Grade)

| Feature | Aktueller Status | Enterprise-Anforderung |
|---------|------------------|------------------------|
| Tenant-Isolierung | RLS-basiert | Physische DB-Trennung Option |
| White-Labeling | Nicht vorhanden | Custom Branding pro Tenant |
| Custom Domains | Nicht vorhanden | tenant.feeval.com |
| Data Residency | EU (Supabase) | Regionale Optionen |

### 8.2 Compliance & Regulatorik

| Anforderung | Status | Gap |
|-------------|--------|-----|
| GDPR/DSGVO | Teilweise | Vollständige DPA, Löschanträge |
| SOC 2 Type II | Nicht vorhanden | Audit erforderlich |
| ISO 27001 | Nicht vorhanden | Zertifizierung erforderlich |
| HIPAA | Nicht vorhanden | Falls US-Gesundheitssektor |
| Audit Trail | Basis vorhanden | Erweiterung für Compliance |

### 8.3 Skalierbarkeit

| Bereich | Aktuell | Enterprise-Anforderung |
|---------|---------|------------------------|
| Concurrent Users | ~100 | 10,000+ |
| Database Size | ~10GB | 100GB+ |
| File Storage | Nicht implementiert | Unbegrenzt |
| Real-time Events | Basis | Enterprise Pub/Sub |
| Geographic Distribution | Single Region | Multi-Region |

### 8.4 Internationalisierung (i18n)

| Bereich | Status |
|---------|--------|
| UI-Sprachen | Nur Deutsch | Multi-Language Support |
| Währungen | EUR fokussiert | Multi-Currency |
| Zeitzonen | CEST/CET | User-spezifisch |
| Datumsformate | DE-Format | Lokalisiert |
| Rechtssysteme | DACH | Internationale Templates |

### 8.5 Enterprise Features (Fehlend)

| Feature | Beschreibung | Aufwand |
|---------|--------------|---------|
| **SSO/SAML** | Enterprise Identity Provider | Hoch |
| **API für Drittanbieter** | REST/GraphQL Public API | Hoch |
| **Bulk Operations** | Massen-Import/-Export | Mittel |
| **Advanced Reporting** | BI-Integration, Custom Dashboards | Mittel |
| **Workflow Engine** | Konfigurierbare Genehmigungsprozesse | Hoch |
| **Mobile App** | Native iOS/Android | Hoch |
| **Offline Capability** | Progressive Web App | Mittel |
| **AI/ML Features** | Preisvorhersage, Risk Scoring | Hoch |
| **Contract Management** | Vertragslebenszykus | Mittel |
| **E-Billing Integration** | LEDES, Tymetrix | Mittel |

### 8.6 Empfohlene Enterprise-Roadmap

**Phase 1 (0-6 Monate): Compliance & Security**
- SOC 2 Type II Vorbereitung
- GDPR-Vollständigkeit
- SSO/SAML Implementation
- Erweitertes Audit-Logging

**Phase 2 (6-12 Monate): Skalierung**
- Multi-Region Deployment
- Performance-Optimierung
- API Development
- E-Billing Standards (LEDES)

**Phase 3 (12-18 Monate): Funktionserweiterung**
- Mobile App
- AI/ML Features
- Workflow Engine
- Advanced Analytics

---

## 9. Technologie-Stack

### 9.1 Frontend

| Kategorie | Technologie | Details |
|-----------|-------------|---------|
| Framework | React 18.3 | Hooks, Functional Components |
| Language | TypeScript | Strict Mode |
| Build | Vite | Fast HMR, Optimized Builds |
| Styling | Tailwind CSS | Utility-first, Custom Tokens |
| Components | shadcn/ui | Radix Primitives, Accessible |
| State | TanStack Query | Server State Management |
| Routing | React Router 6 | Nested Routes, Loaders |
| Forms | React Hook Form | Validation with Zod |
| Charts | Recharts, Nivo | Data Visualization |
| DnD | react-beautiful-dnd, @dnd-kit | Kanban Boards |
| Animations | Framer Motion | Micro-interactions |

### 9.2 Backend

| Kategorie | Technologie | Details |
|-----------|-------------|---------|
| Platform | Supabase | BaaS, Managed PostgreSQL |
| Database | PostgreSQL 15 | RLS, JSONB, Full-text Search |
| Auth | Supabase Auth (GoTrue) | JWT, OAuth, Magic Links |
| Edge Functions | Deno | TypeScript, V8 Isolates |
| Realtime | Supabase Realtime | WebSocket, Postgres Changes |
| Storage | Supabase Storage | S3-compatible (geplant) |

### 9.3 Infrastructure

| Kategorie | Technologie | Details |
|-----------|-------------|---------|
| Hosting | Lovable | Frontend Deployment |
| Database | Supabase Cloud | Managed PostgreSQL (EU) |
| CDN | Cloudflare (Lovable) | Edge Caching |
| Monitoring | Supabase Dashboard | Logs, Metrics |
| Email | Resend | Transactional Emails |

### 9.4 Development

| Kategorie | Technologie | Details |
|-----------|-------------|---------|
| Version Control | Git | Feature Branches |
| Code Quality | ESLint, Prettier | Consistent Formatting |
| Type Checking | TypeScript Strict | Compile-time Safety |
| Testing | (Geplant) | Jest, React Testing Library |
| CI/CD | Lovable | Auto-Deploy on Push |

---

## 10. Deployment und Infrastruktur

### 10.1 Aktuelle Architektur

```
┌─────────────────────────────────────────────────────────────────┐
│                    PRODUCTION ENVIRONMENT                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Lovable Platform                                         │   │
│  │ ┌─────────────┐                                          │   │
│  │ │ React App   │ ◄── CDN Distribution                     │   │
│  │ │ (Static)    │                                          │   │
│  │ └─────────────┘                                          │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              │                                   │
│                              ▼                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Supabase Cloud (EU - Frankfurt)                          │   │
│  │ ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐ │   │
│  │ │ PostgreSQL│ │ Auth      │ │ Edge      │ │ Realtime  │ │   │
│  │ │ Database  │ │ (GoTrue)  │ │ Functions │ │ (WS)      │ │   │
│  │ └───────────┘ └───────────┘ └───────────┘ └───────────┘ │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              │                                   │
│                              ▼                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ External Services                                         │   │
│  │ ┌───────────┐                                            │   │
│  │ │ Resend    │ ◄── Email Delivery                         │   │
│  │ └───────────┘                                            │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 10.2 Environment-Konfiguration

**Secrets (Supabase Edge Functions):**
- `RESEND_API_KEY` - E-Mail-Versand

**Supabase Project:**
- Project ID: `xzwxcctxbwrqcrmwntja`
- Region: EU (Frankfurt)

### 10.3 Deployment-Prozess

```
Developer Commit → Lovable Auto-Build → CDN Distribution
                                    ↓
                    Edge Functions Auto-Deploy
```

---

## Anhang A: Glossar

| Begriff | Bedeutung |
|---------|-----------|
| **Inhouse Counsel** | Jurist in Unternehmens-Rechtsabteilung |
| **External Counsel** | Anwalt einer externen Kanzlei |
| **Mandate/Mandat** | Rechtsangelegenheit/Fall |
| **Matter Type** | Kategorie des Rechtsgebiets (M&A, Litigation, etc.) |
| **Work Package** | Arbeitspaket innerhalb einer Phase |
| **TBV** | Total Bid Value - Gesamtangebotswert |
| **RFP** | Request for Proposal - Ausschreibung |
| **RLS** | Row-Level Security - Postgres-Zugriffskontrolle |
| **WIP** | Work in Progress / Billed Amount |
| **AFA** | Außergerichtliche Folgeaufträge |

---

## Anhang B: Tabellenübersicht

| Kategorie | Tabellen |
|-----------|----------|
| **Core** | organizations, organization_users, profiles |
| **Mandates** | mandates, mandate_members, matter_templates, mandate_work_packages |
| **Templates** | system_templates, company_templates, personal_templates |
| **RFP** | rfps, rfp_invitations, rfp_email_templates |
| **External** | anbieter, external_users, external_user_anbieter, anbieter_rfp_boards, external_work_package_submissions |
| **Auctions** | auctions, bidders, bids, bid_revisions, auction_access_tokens, auction_participants |
| **Invoices** | invoices, timesheet_line_items, invoice_allocations, invoice_line_item_analysis |
| **Budget** | annual_budgets, budget_allocations, budget_commitments, budget_adjustments, budget_forecasts |
| **SRM** | bewertungen, supplier_assessments, assessment_criteria_scores, annual_review_meetings, rating_criteria |
| **Audit** | audit_events |

---

## Anhang C: API Endpoints (Edge Functions)

| Endpoint | Methode | Beschreibung |
|----------|---------|--------------|
| `/send-rfp-emails` | POST | RFP-Einladungen versenden |
| `/send-auction-invitations` | POST | Auktions-Einladungen |
| `/submit-bid` | POST | Auktions-Gebot abgeben |
| `/analyze-invoice` | POST | KI-Rechnungsanalyse |
| `/import-timesheet-data` | POST | Timesheet-CSV importieren |
| `/password-reset` | POST | Passwort-Reset initiieren |
| `/password-reset-verify` | POST | Reset-Code verifizieren |
| `/send-budget-alert` | POST | Budget-Warnung senden |
| `/send-invoice-rejection-email` | POST | Ablehnungs-E-Mail |

---

*Ende der Dokumentation*
