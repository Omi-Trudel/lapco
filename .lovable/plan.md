

## Product Roadmap: From MVP to Enterprise-Ready Application

### Objective

Transform the existing Lovable MVP into a production-grade, enterprise-ready application built from scratch by 2 developers. The goal is to decompose the entire application into incremental, buildable User Stories that developers can code sequentially -- each increment producing a working, testable piece of software.

---

### Step 1: Understand the Decomposition Methodology

The application has **7 functional domains** that build on top of each other. You cannot build RFPs without Mandates, and you cannot compare proposals without the bidder flow. The correct decomposition follows a **dependency chain**:

```text
Layer 0: Foundation (Auth, Multi-Tenancy, DB Schema)
   |
Layer 1: Core Entities (Organizations, Users, Anbieter)
   |
Layer 2: Matter Management (Mandates, Templates, Kanban)
   |
Layer 3: RFP Process (Creation Wizard, Invitations, Email)
   |
Layer 4: Bidder Flow (External Auth, Conflict Check, Board, Submission)
   |
Layer 5: Evaluation (Proposal Comparison, Reverse Auction)
   |
Layer 6: Post-Award (Invoices, Budget, SRM)
   |
Layer 7: Enterprise Polish (SSO, API, Reporting, Compliance)
```

Each layer depends on the one above it. User Stories within a layer can often be parallelized between two developers.

---

### Step 2: How to Write User Stories from the MVP

For each feature in the MVP, create User Stories using this template:

**Format:**
```text
[Epic-ID].[Story-Number] - Title
As a [role], I want to [action], so that [business value].

Acceptance Criteria:
- [ ] AC1: ...
- [ ] AC2: ...
- [ ] AC3: ...

Technical Notes:
- DB tables: ...
- Key components: ...
- Dependencies: [list of prerequisite stories]
```

**Rules for decomposition:**
1. Each story should be completable in 1-3 days max
2. Each story must produce something testable (a screen, an API endpoint, a DB migration)
3. Group stories into Epics (one Epic per functional domain)
4. Mark dependencies explicitly so developers know the build order
5. Separate backend (DB schema, RLS, Edge Functions) from frontend stories

---

### Step 3: Epic Breakdown with User Stories

Below is the complete decomposition into Epics and Stories. This IS your product roadmap.

---

#### EPIC 0: Foundation and Infrastructure (Week 1-2)

| Story | Title | Description | Dependencies |
|-------|-------|-------------|--------------|
| 0.1 | Project Setup | Set up repo, CI/CD, TypeScript, React, Tailwind, shadcn/ui, testing framework | None |
| 0.2 | Database Schema -- Core Tables | Create organizations, profiles, organization_users tables with enums | 0.1 |
| 0.3 | Authentication -- Registration and Login | Email/password auth, JWT, session management, login/register pages | 0.2 |
| 0.4 | Multi-Tenancy -- Organization Context | Organization switching, OrganizationProvider, tenant-scoped queries | 0.3 |
| 0.5 | RLS Policies -- Core Tables | Row-Level Security for organizations, profiles, org_users | 0.2 |
| 0.6 | Layout Shell | Header, Sidebar, responsive layout, navigation structure | 0.3 |
| 0.7 | i18n Framework | i18next setup, DE/EN support, language switcher | 0.6 |
| 0.8 | Role-Based Access Control | Roles (systemadmin, admin, user, viewer), permission guards, route protection | 0.4 |

**Developer Split:** Dev A: 0.1-0.3-0.6-0.7 (frontend-heavy), Dev B: 0.2-0.4-0.5-0.8 (backend-heavy)

---

#### EPIC 1: Anbieter (Provider) Management (Week 2-3)

| Story | Title | Description | Dependencies |
|-------|-------|-------------|--------------|
| 1.1 | DB Schema -- Anbieter | Create anbieter table with specialties, size, category, risk_rating | 0.2 |
| 1.2 | RLS -- Anbieter | Org-scoped RLS policies for anbieter | 1.1, 0.5 |
| 1.3 | Provider List Page | Grid/list view of providers with filter and search | 1.1, 0.6 |
| 1.4 | Provider CRUD | Create, edit, delete providers with form validation | 1.3 |
| 1.5 | Provider Detail Page | Profile view with specialties, rating, contact info | 1.3 |
| 1.6 | Seniority Levels Constant | Central SENIORITY_LEVELS constant, reusable across app | 0.1 |

---

#### EPIC 2: Template System (Week 3-4)

| Story | Title | Description | Dependencies |
|-------|-------|-------------|--------------|
| 2.1 | DB Schema -- Templates | system_templates, company_templates, personal_templates tables with JSONB phases | 0.2 |
| 2.2 | Template Data Model | StandardBucket, StandardWorkPackage TypeScript types, phase/WP structure | 0.1 |
| 2.3 | Template List Page (Vorlagen) | Three-tab view: System, Company, Personal templates | 2.1, 0.6 |
| 2.4 | Template Kanban Board | Drag-and-drop board with phases (columns) and work packages (cards) | 2.2, 2.3 |
| 2.5 | Work Package Drawer | Side drawer with scope (in/out), assumptions, pricing model, questions editor | 2.4 |
| 2.6 | Template Copy Logic | Copy system to company, company to personal, with deep clone of JSONB | 2.3 |
| 2.7 | Matter Types | matter_types table, CRUD, template association per matter type | 2.1 |

---

#### EPIC 3: Mandate Management (Week 4-5)

| Story | Title | Description | Dependencies |
|-------|-------|-------------|--------------|
| 3.1 | DB Schema -- Mandates | mandates, matter_templates, mandate_work_packages, mandate_members tables | 2.1 |
| 3.2 | RLS -- Mandates | Owner, org-member, mandate-member policies | 3.1, 0.5 |
| 3.3 | Mandate List Page | Card grid with status filter, create dialog | 3.1, 0.6 |
| 3.4 | Create Mandate Flow | Select matter_type, select template, create mandate with copied template | 3.3, 2.7 |
| 3.5 | Mandate Kanban Board | Phase-based board from matter_templates.phases, drag-and-drop WPs | 3.4, 2.4 |
| 3.6 | Mandate Work Package Drawer | Edit WP scope, pricing, questions for this specific mandate | 3.5, 2.5 |
| 3.7 | Mandate Members | Add/remove team members, viewer/editor roles | 3.3 |
| 3.8 | Timesheet Codes | Auto-generate timesheet codes per WP (e.g., "1.2" for Phase 1, WP 2) | 3.5 |

---

#### EPIC 4: RFP Creation (Week 5-7)

| Story | Title | Description | Dependencies |
|-------|-------|-------------|--------------|
| 4.1 | DB Schema -- RFPs | rfps, rfp_invitations, rfp_email_templates tables | 3.1, 1.1 |
| 4.2 | RLS -- RFPs | Creator, org-scoped policies | 4.1, 0.5 |
| 4.3 | RFP Wizard -- Step 1 (Startpoint) | Select mandate, display mandate info, begin RFP | 4.1, 3.3 |
| 4.4 | RFP Wizard -- Step 2 (AI Smart Scoping) | Optional AI-assisted scope refinement (can be stub initially) | 4.3 |
| 4.5 | RFP Wizard -- Step 3 (Structure) | Tabs: Summary, Pricing, Questions, Team Staffing, Kanban preview | 4.3, 3.5 |
| 4.6 | Team Staffing Tab | 6-column table: Name, Seniority, Legal Area, Currency, Rate, Work Packages | 4.5, 1.6 |
| 4.7 | RFP Wizard -- Step 4 (Settings) | Conflict check toggle, reverse auction toggle, submission deadline, auction date | 4.5 |
| 4.8 | RFP Wizard -- Step 5 (Invite Law Firms) | Select providers from anbieter list, assign to RFP | 4.7, 1.3 |
| 4.9 | Email Template System | CRUD for email templates with placeholders, preview | 4.1 |
| 4.10 | RFP Wizard -- Step 6 (Review and Send) | Summary view, generate anbieter boards (ringfencing), send emails | 4.8, 4.9 |
| 4.11 | Edge Function -- send-rfp-emails | Deno edge function to send invitation emails via Resend | 4.10 |
| 4.12 | RFP List Page | Overview of all RFPs with status, filters | 4.1, 0.6 |
| 4.13 | Anbieter Board Generation | Copy matter template + team staffing into anbieter_rfp_boards per invited firm | 4.10 |

---

#### EPIC 5: External Counsel / Bidder Flow (Week 7-9)

| Story | Title | Description | Dependencies |
|-------|-------|-------------|--------------|
| 5.1 | DB Schema -- External | external_users, external_user_anbieter, anbieter_rfp_boards, external_work_package_submissions | 4.1 |
| 5.2 | RLS -- External | Token-based + user-scoped RLS for external tables | 5.1 |
| 5.3 | External Auth | Separate login/register flow, ExternalAuthProvider, token-based access | 5.1, 0.3 |
| 5.4 | External Dashboard | List of RFPs the firm is invited to, status per RFP, deadlines | 5.3 |
| 5.5 | Conflict Check Flow | Modal with confirmation, saves to rfp_invitations.conflict_check_data | 5.4, 4.7 |
| 5.6 | External Anbieter Board | Ringfenced Kanban board loaded from anbieter_rfp_boards.board_data | 5.4, 4.13 |
| 5.7 | External Work Package Drawer | Bidder fills pricing, answers questions, saves to external_work_package_submissions | 5.6 |
| 5.8 | External Team Staffing Form | Ringfenced team staffing table, fill names/rates/currency/WPs | 5.6, 4.6 |
| 5.9 | Proposal Submission | Validate all WPs complete, submit proposal, update invitation status | 5.7, 5.8 |
| 5.10 | Edge Function -- password-reset | Password reset flow for external users | 5.3 |

---

#### EPIC 6: Proposal Comparison (Week 9-10)

| Story | Title | Description | Dependencies |
|-------|-------|-------------|--------------|
| 6.1 | Proposal Data Aggregation | Service to read all submissions per RFP, normalize pricing | 5.9 |
| 6.2 | Comparison Table | Excel-style side-by-side comparison of all bidder proposals | 6.1 |
| 6.3 | Pricing Calculations | TBV calculation, weighted blended rates, spread/delta analysis | 6.1, 1.6 |
| 6.4 | Award Decision | Select winning bidder, update statuses, create budget commitment | 6.2 |

---

#### EPIC 7: Reverse Auction (Week 10-12)

| Story | Title | Description | Dependencies |
|-------|-------|-------------|--------------|
| 7.1 | DB Schema -- Auctions | auctions, bidders, bids tables | 4.1 |
| 7.2 | Auction Setup | Create auction from RFP, configure parameters, invite bidders | 7.1, 4.7 |
| 7.3 | Edge Function -- send-auction-invitations | Email invitations to bidders | 7.2 |
| 7.4 | Auction Lobby | Waiting room with countdown, connection status | 7.2, 5.3 |
| 7.5 | Live Bidding Interface | Real-time bidding with Supabase Realtime, bid validation | 7.4 |
| 7.6 | Anti-Sniping Engine | Auto-extend auction on late bids, max extension logic | 7.5 |
| 7.7 | Price Chart | Real-time price chart with all bidder lines | 7.5 |
| 7.8 | Auction Results and Export | Final results, winner, export to CSV/PDF | 7.5 |
| 7.9 | Edge Function -- submit-bid | Server-side bid validation and storage | 7.5 |

---

#### EPIC 8: Invoice Management (Week 12-14)

| Story | Title | Description | Dependencies |
|-------|-------|-------------|--------------|
| 8.1 | DB Schema -- Invoices | invoices, timesheet_line_items, invoice_allocations tables | 3.1, 1.1 |
| 8.2 | Invoice List Page | Table with status filters, upload button | 8.1, 0.6 |
| 8.3 | Invoice Upload | CSV import of timesheet data, parsing, validation | 8.2 |
| 8.4 | Invoice Review Dialog | Line-item review with approve/reject per line | 8.3 |
| 8.5 | Timesheet Code Matching | Match line items to mandate work packages via timesheet codes | 8.3, 3.8 |
| 8.6 | Edge Function -- analyze-invoice | AI-powered invoice analysis (optional, can stub) | 8.4 |
| 8.7 | Invoice Allocation to Budget | Link approved invoices to budget commitments | 8.4, 9.1 |

---

#### EPIC 9: Budget Management (Week 14-15)

| Story | Title | Description | Dependencies |
|-------|-------|-------------|--------------|
| 9.1 | DB Schema -- Budget | annual_budgets, budget_allocations, budget_commitments tables | 0.2 |
| 9.2 | Budget Overview Page | KPI cards, total/allocated/committed/consumed breakdown | 9.1, 0.6 |
| 9.3 | Budget Allocation CRUD | Create/edit allocations by matter type, region, org unit | 9.2 |
| 9.4 | Budget Commitments | Auto-create on award, track consumed via approved invoices | 9.3, 6.4 |
| 9.5 | Burn Rate Chart | Visualization of budget consumption over time | 9.2 |
| 9.6 | Budget Alerts | Threshold-based alerts, Edge Function for email notification | 9.4 |

---

#### EPIC 10: Supplier Relationship Management (Week 15-16)

| Story | Title | Description | Dependencies |
|-------|-------|-------------|--------------|
| 10.1 | DB Schema -- SRM | bewertungen, supplier_assessments, rating_criteria, annual_review_meetings | 1.1 |
| 10.2 | Assessment Creation | Create assessment for a provider, score on criteria | 10.1 |
| 10.3 | Assessment Dashboard | KPIs, spider/radar chart, performance overview | 10.2 |
| 10.4 | Annual Review Meetings | Schedule, document, track annual reviews | 10.1 |

---

#### EPIC 11: Enterprise Hardening (Week 16-20)

| Story | Title | Description | Dependencies |
|-------|-------|-------------|--------------|
| 11.1 | Audit Logging | Comprehensive audit_log table with triggers on key tables | All |
| 11.2 | Soft Deletes | deleted_at/deleted_by on key tables, filter in queries | All |
| 11.3 | Organization Admin Page | User management, invite users, assign roles | 0.8 |
| 11.4 | Dashboard with KPIs | Main dashboard with active mandates, RFPs, budget overview | 3.3, 4.12, 9.2 |
| 11.5 | Message Board | Thread-based messaging between mandate members | 3.7 |
| 11.6 | KYC Document Portal | Document upload, categorization, status tracking per provider | 1.1 |
| 11.7 | Rate Card Management | Rate cards per provider, comparison across firms | 1.1, 1.6 |
| 11.8 | Law Firm Profile Pages | Public-facing firm profiles with lawyers, practice areas | 1.1 |

---

### Step 4: What You Need To Do Now

1. **Export the database schema** from Supabase (SQL dump) -- this is the single most important artifact for developers. Run `pg_dump` or export via Supabase Dashboard > Database > Schema.

2. **Export the BUSINESS_CASE_DOCUMENTATION.md** -- this file already contains 90% of what developers need for context.

3. **Create a project management board** (Jira, Linear, or GitHub Projects) with:
   - 11 Epics (as listed above)
   - User Stories within each Epic (copy from above, flesh out acceptance criteria)
   - Dependencies marked between stories

4. **Prioritize for customer testing**: If a real customer will test, focus on Epics 0-6 first (Foundation through Proposal Comparison). This is the core RFP lifecycle and represents the minimum viable product for a customer pilot.

5. **Reference the Lovable codebase**: For each story, point developers to the corresponding files in this MVP. The component names, service files, and data structures can be directly reused or adapted:
   - `src/components/rfp/*` maps to Epic 4
   - `src/components/external/*` maps to Epic 5
   - `src/services/*` maps to backend logic per Epic
   - `src/types/*` maps to data models
   - `src/domain/*` contains pure business logic ready for server-side extraction

6. **Create a shared glossary**: Use Anhang A from BUSINESS_CASE_DOCUMENTATION.md so all developers use the same terminology.

---

### Timeline Summary (2 Developers)

| Weeks | Epics | Milestone |
|-------|-------|-----------|
| 1-2 | 0: Foundation | Auth, Multi-Tenancy, Layout working |
| 2-3 | 1: Providers | Provider management complete |
| 3-5 | 2-3: Templates + Mandates | Kanban board, mandate creation working |
| 5-7 | 4: RFP Creation | Full 6-step wizard, email sending |
| 7-9 | 5: Bidder Flow | External counsel can receive, fill, submit proposals |
| 9-10 | 6: Comparison | Side-by-side proposal comparison, award decision |
| 10-12 | 7: Auctions | Live reverse auction (if needed for pilot) |
| 12-16 | 8-10: Post-Award | Invoices, Budget, SRM |
| 16-20 | 11: Enterprise | Audit, Admin, Messaging, KYC |

**Total: approximately 20 weeks (5 months) for 2 developers** to rebuild the full application with enterprise-grade architecture.

