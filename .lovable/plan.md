
Ziel: Die Panel-Vorlage soll als normale Karte in **Unternehmensvorlagen** erscheinen – identisch zum M&A-/Fintech-Ansatz (DB-seeded, nicht UI-seeded).

1) Befund (bereits verifiziert)
- In `company_templates` existiert aktuell **kein** Datensatz mit Panel-Template-Namen.
- Netzwerk-Log zeigt nur `GET company_templates`, **kein INSERT** für Panel.
- Aktuelle Implementierung seeded nur clientseitig über `src/pages/Vorlagen.tsx` und ist fragil:
  - läuft nur auf Route `/vorlagen` (nicht `/admin`, wo du gerade arbeitest),
  - Effekt hat leere Dependency-Liste und kann vor fertig geladener Auth laufen.

2) Umsetzungsansatz (gleiches Muster wie M&A/Fintech)
- **One-time DB seed** in `company_templates` mit idempotentem INSERT (`WHERE NOT EXISTS`) für:
  - `name = 'Law Firm Panel RFP: 3-Tier Selection'`
  - `matter_type = 'panel'`
  - `phases = PANEL_RFP_TEMPLATE` (exakte JSON-Struktur)
  - `status = 'active'`
  - `status_template = 'active'`
  - `organization_id` + `created_by` passend zur Zielorganisation
- Damit liegt die Vorlage dauerhaft in Unternehmensvorlagen und wird von allen bestehenden Listen automatisch angezeigt.

3) Code-Aufräumen (wichtig für Stabilität)
- In `src/pages/Vorlagen.tsx` entfernen:
  - `seedPanelRfpTemplate` Import
  - `autoSeedPanelRfp` Callback
  - `useEffect` mit `autoSeedPanelRfp().then(() => loadData())`
- Optional: `src/utils/seedPanelRfpTemplate.ts` entfernen, wenn nicht mehr benötigt.
- Ergebnis: kein versteckter Route-/Timing-Seed mehr, exakt wie bei den anderen Standard-Unternehmensvorlagen.

4) Verifikation (E2E)
- DB-Check: Panel-Datensatz in `company_templates` vorhanden.
- UI-Check 1: `/admin?tab=templates` → Karte sichtbar in Unternehmensvorlagen.
- UI-Check 2: `/vorlagen` → Karte sichtbar im Tab Unternehmensvorlagen, sowohl bei Filter „all“ als auch „panel“.
- Duplikat-Schutz prüfen: Reload/erneutes Öffnen erzeugt keine zweite Panel-Karte.

Technische Details
- Root Cause ist kein Rendering-Bug, sondern fehlende Persistenz + falscher Seed-Ort.
- Kartenrendering in Admin/Vorlagen nutzt bereits `company_templates`; sobald Datensatz existiert, erscheint die Karte ohne weitere UI-Logik.
- Für Konsistenz mit bestehenden Templates wird explizit `status` und `status_template` gesetzt.
