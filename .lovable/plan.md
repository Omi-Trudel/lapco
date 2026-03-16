

## Plan: Update M&A Sell-Side Share Deal Template to v2 (29 WPs)

### What changed
The uploaded JSX contains an expanded v2 of the M&A Sell-Side Share Deal template. Compared to the existing v1 (23 WPs), v2 adds **6 new work packages**:

| Phase | New WP | Title |
|-------|--------|-------|
| P1 | WP-1.4 | Pre-Deal Legal Health Check |
| P1 | WP-1.5 | Governance Approval Roadmap |
| P4 | WP-4.6 | Purchase Price Mechanism Design (Sell-Side) |
| P5 | WP-5.4 | Consent & Third-Party Approvals (Sell-Side) |
| P6 | WP-6.5 | Post-Closing GDPR & Data Separation |
| P6 | WP-6.6 | Post-Closing MD Transition & Corporate Housekeeping |

Additionally, existing WPs have **expanded in_scope and out_of_scope items** (e.g., WP-1.1 grew from 6 to 10 in_scope items).

### Implementation Steps

1. **Update `src/data/maSellSideShareDealTemplate.ts`** — Replace the existing 23-WP TemplateData with the full 29-WP v2 version, converting from the JSX phase-nested format to the flat `buckets + workPackages` format used by the app.

2. **Create SQL migration** — Idempotent `INSERT ... WHERE NOT EXISTS` (or `UPDATE`) into `company_templates` for all organizations, following the established pattern used for other templates (M&A Buy-Side, Asset Deal, etc.). The template will have:
   - `matter_type`: `'ma'`
   - `name`: `'M&A Sell-Side Share Deal'`
   - No `mandate_id` (standalone template)
   - Inserted for every organization in `organization_users`

### Technical Notes
- The 6 buckets remain the same (same phases, same colors)
- Pricing models map: `Fixed Fee` → `festpreis`, `Capped Fee` → `cap`, `Time & Material` → `aufwand`
- All 29 WPs get the standard `StandardWorkPackage` shape with `pricing_details`, `questions: []`, etc.
- Migration follows the same pattern as `20260316042111_eeeaf94d` (duplicate across orgs)

