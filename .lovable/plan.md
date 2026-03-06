

## Plan: Contract Review Template als Unternehmensvorlage anlegen

Exakt gleicher Ansatz wie Panel RFP und M&A Templates.

### Schritt 1: Data-Datei erstellen
`src/data/contractReviewTemplate.ts` — Kopie der hochgeladenen Datei `contractReviewTemplate.ts`.

### Schritt 2: SQL-Migration
Neue Migration mit exakt dem gleichen Muster wie Panel RFP (`20260306165800`):

```sql
DO $migration$
DECLARE
  v_phases jsonb;
  v_org_id uuid := 'fb47897b-92b3-4d55-9260-cc0ef65cfcb4';
  v_user_id uuid := '7255ff76-b46c-48a1-9fa5-1a7f0125904a';
  v_name text := 'Commercial Contract Review & Negotiation';
  v_description text := '3 Phases, 9 Work Packages, 3 Pricing Models. Standard template for commercial contract review, negotiation, and execution.';
BEGIN
  v_phases := $contract_json$ { ... full JSON from contractReviewTemplate.ts ... } $contract_json$::jsonb;

  INSERT INTO public.company_templates (
    name, description, matter_type, phases, status, status_template,
    organization_id, created_by
  )
  SELECT v_name, v_description, 'contract', v_phases, 'active', 'active',
         v_org_id, v_user_id
  WHERE NOT EXISTS (
    SELECT 1 FROM public.company_templates
    WHERE matter_type = 'contract' AND organization_id = v_org_id
      AND name = v_name
  );
END;
$migration$;
```

- `matter_type`: `'contract'` (passend zum Filter auf der Vorlagen-Seite)
- `status` + `status_template`: beide `'active'`
- Idempotent via `WHERE NOT EXISTS`
- Keine Mandatzuordnung, reine Unternehmensvorlage

### Ergebnis
Contract Review Karte erscheint sofort im Tab **Unternehmensvorlagen** auf `/vorlagen` und `/admin?tab=templates`.

