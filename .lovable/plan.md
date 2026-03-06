
Ziel  
Panel Template exakt wie die M&A Templates implementieren: einmalig per SQL-Migration in `company_templates` anlegen (kein Client-Seed), damit die Karte zuverlässig in **Unternehmensvorlagen** erscheint.

Ist-Zustand (Vergleich mit funktionierender M&A-Implementierung)
- M&A Templates sind per Migration direkt in `public.company_templates` angelegt.
- Panel ist aktuell nur über Client-Seed (`Vorlagen.tsx` + `seedPanelRfpTemplate.ts`) vorgesehen.
- In der DB gibt es derzeit kein `company_templates`-Record mit `matter_type = 'panel'`.
- Daher ist es kein UI-Rendering-Problem, sondern ein Persistenz-/Provisioning-Problem.

Umsetzung (exakt gleicher Ansatz wie M&A)
1) SQL-Migration im gleichen Stil wie M&A
- Neue Migration anlegen, die **ein** `INSERT INTO public.company_templates (...) VALUES (...)` ausführt.
- Feldsatz wie bei M&A:
  - `name`: `Law Firm Panel RFP: 3-Tier Selection`
  - `description`: Panel-Beschreibung
  - `matter_type`: `panel`
  - `phases`: JSON aus `src/data/panelRfpTemplate.ts` (bzw. hochgeladene Version)
  - `status`: `active`
  - `status_template`: `active`
  - `organization_id`: gleiche Ziel-Org wie die M&A-Templates
  - `created_by`: gleicher Seeder-User wie bei M&A-Templates
- Kein Trigger, kein „all orgs“, kein Auto-Seed: exakt M&A-Muster.

2) Client-Seed entfernen (damit es wirklich identisch ist)
- In `src/pages/Vorlagen.tsx` entfernen:
  - Import `seedPanelRfpTemplate`
  - `autoSeedPanelRfp` Callback
  - den Effekt, der `autoSeedPanelRfp().then(() => loadData())` aufruft
- `loadData()` bleibt normaler Read-Flow ohne Insert-Logik.
- Optional: `src/utils/seedPanelRfpTemplate.ts` entfernen (nicht mehr benötigt).

3) Upload-Abgleich
- Prüfen, ob `user-uploads://panelRfpTemplate-2.ts` inhaltlich dem aktuellen `src/data/panelRfpTemplate.ts` entspricht.
- Falls Unterschiede: `src/data/panelRfpTemplate.ts` auf die Upload-Version angleichen, bevor JSON in Migration übernommen wird.

Validierung
1. DB-Check:
- `company_templates` enthält genau einen Panel-Datensatz für die Ziel-Org.
2. UI-Check:
- `/admin?tab=templates` → Panel-Karte in Unternehmensvorlagen sichtbar.
- `/vorlagen` → Panel-Karte im Tab Unternehmensvorlagen sichtbar (Filter `all` und `panel`).
3. Stabilität:
- Reload erzeugt keine neue Karte (kein Runtime-Seed mehr).

Technische Hinweise
- Das ist 1:1 das bewährte MA/Fintech-Prinzip: Daten per Migration provisionieren, UI nur lesen.
- Dadurch entfallen Timing-/Route-Abhängigkeiten und fehleranfällige Frontend-Inserts vollständig.
