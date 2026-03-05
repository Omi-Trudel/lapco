

## Plan: M&A Share Deal Template als Systemvorlage einfügen

### Was passiert

Die beiden hochgeladenen Dateien enthalten ein vollstandiges M&A Buy-Side Share Deal Template mit 6 Phasen und 26 Arbeitspaketen. Dieses soll als **Systemvorlage** (system_templates) in die Datenbank eingefugt werden -- ohne Zuordnung zu einem Mandat.

### Vorgehen

1. **TypeScript-Datei ins Projekt kopieren**: `maShareDealTemplate.ts` nach `src/data/maShareDealTemplate.ts` kopieren. Diese Datei exportiert das `MA_SHARE_DEAL_TEMPLATE` Objekt im korrekten `TemplateData`-Format.

2. **SQL-Seed ausfuhren**: Die SQL-Datei `seed_ma_share_deal_template.sql` direkt uber den Supabase SQL Editor ausfuhren. Diese fugt einen Eintrag in die `system_templates` Tabelle ein mit:
   - `name`: "M&A Buy-Side Share Deal"
   - `matter_type`: "ma" (muss in `matter_types` existieren)
   - `phases`: Das komplette JSONB mit buckets und workPackages
   - `status`: "active"

   Alternativ kann das INSERT auch uber das Supabase migration tool ausgefuhrt werden.

3. **Matter Type prufen**: Es muss ein Eintrag in `matter_types` mit `matter_type = 'ma'` existieren (wegen Foreign Key `system_templates_matter_type_fkey`). Falls nicht vorhanden, wird dieser zuerst angelegt.

### Technische Details

- Die `system_templates` Tabelle erwartet: `name` (required), `matter_type` (required, FK to matter_types), `phases` (JSONB), `status` (default), `status_template` (default "active")
- Die Vorlagen-Seite (`/vorlagen`) ladt system_templates automatisch und zeigt sie im Tab "Systemvorlagen" an
- Von dort kann das Template per "Offnen" im Kanban Board bearbeitet werden

### Umsetzung

Ich werde:
1. Die TS-Datei nach `src/data/maShareDealTemplate.ts` kopieren
2. Die SQL-Seed-Migration ausfuhren, die das Template in `system_templates` einfugt
3. Sicherstellen, dass der matter_type "ma" existiert

