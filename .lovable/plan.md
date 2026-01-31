

## Plan: Fix Organisationen werden nicht geladen

### Problem
Der Benutzer `at@legal-operations.com` ist eingeloggt, aber im Header wird "No Organization" oder "Keine Organisation" angezeigt, obwohl in der Datenbank 3 Organisationen (Contoso, lopco, Default Organization) korrekt mit diesem Benutzer verknüpft sind.

---

### Ursachenanalyse

| Bereich | Status | Details |
|---------|--------|---------|
| Datenbank-Daten | ✅ Korrekt | 3 Organisationen, Benutzer-Mappings vorhanden |
| `get_user_organizations()` RPC | ✅ Funktioniert | Direkte DB-Abfrage liefert korrekte Ergebnisse |
| RLS Policy auf `organizations` | ⚠️ Bug gefunden | Ein Policy hat fehlerhaften Vergleich |
| Provider-Reihenfolge in App.tsx | ⚠️ Potenziell problematisch | Verschachtelte Provider können Race Conditions verursachen |

---

### Identifizierter Fehler

**Fehlerhafte RLS Policy `"Users can view their organizations"`:**

```sql
-- AKTUELL (FEHLERHAFT):
USING (
  is_systemadmin(auth.uid()) 
  OR EXISTS (
    SELECT 1 FROM organization_users ou
    WHERE ou.organization_id = ou.id  -- BUG: Vergleicht zwei Spalten derselben Zeile
    AND ou.user_id = auth.uid()
  )
)

-- KORREKTUR:
USING (
  is_systemadmin(auth.uid()) 
  OR EXISTS (
    SELECT 1 FROM organization_users ou
    WHERE ou.organization_id = organizations.id  -- Korrekt: Vergleicht mit Haupt-Tabelle
    AND ou.user_id = auth.uid()
  )
)
```

**Warum das Problem auftreten könnte:**
- Obwohl andere PERMISSIVE Policies existieren, kann diese fehlerhafte Policy in bestimmten Kontexten Probleme verursachen
- Die RPC-Funktion `get_user_organizations` ist `SECURITY DEFINER` und umgeht RLS, daher funktioniert sie direkt

---

### Lösung

#### Schritt 1: RLS Policy reparieren (Migration erstellen)

Neue Migration-Datei erstellen, die die fehlerhafte Policy korrigiert:

```sql
-- Fix broken RLS policy on organizations table
DROP POLICY IF EXISTS "Users can view their organizations" ON organizations;

CREATE POLICY "Users can view their organizations" 
ON organizations FOR SELECT
USING (
  is_systemadmin(auth.uid()) 
  OR EXISTS (
    SELECT 1 FROM organization_users ou
    WHERE ou.organization_id = organizations.id
    AND ou.user_id = auth.uid()
  )
);
```

#### Schritt 2: Redundante Policies bereinigen

Aktuell gibt es 3 SELECT-Policies auf `organizations`:
1. `"Allow public read access to organizations"` - USING (true)
2. `"Authenticated users can view organizations"` - USING (auth.uid() IS NOT NULL)
3. `"Users can view their organizations"` - USING (fehlerhaft)

Empfehlung: Nur eine klare Policy beibehalten:

```sql
-- Entferne redundante Policies
DROP POLICY IF EXISTS "Allow public read access to organizations" ON organizations;
DROP POLICY IF EXISTS "Authenticated users can view organizations" ON organizations;

-- Behalte nur die korrigierte Policy
```

#### Schritt 3: Überprüfen der Provider-Reihenfolge

Die aktuelle Reihenfolge in `App.tsx`:

```tsx
<AuthProvider>
  <ProviderContextProvider>      // Lädt Organisationen
    <OrganizationProvider>       // Lädt auch Organisationen (doppelt!)
```

**Problem:** Beide Provider rufen `get_user_organizations` auf, was redundant ist.

**Empfehlung:** Nur einen Provider für Organisationen verwenden oder die Logik konsolidieren.

---

### Implementierungsschritte

| Nr. | Aktion | Datei |
|-----|--------|-------|
| 1 | Neue SQL-Migration erstellen | `supabase/migrations/YYYYMMDD_fix_organizations_rls.sql` |
| 2 | Fehlerhafte Policy droppen und neu erstellen | (in Migration) |
| 3 | Redundante Policies entfernen | (in Migration) |
| 4 | (Optional) Provider-Logik konsolidieren | `src/App.tsx`, Provider-Dateien |

---

### Erwartetes Ergebnis

Nach der Implementierung:
- Benutzer sieht im Header-Dropdown alle 3 Organisationen
- Keine redundanten RLS-Policies mehr
- Klare Autorisierungslogik: Nur Mitglieder sehen ihre Organisationen

---

### Technische Details

**Neue Migration:**

```sql
-- ============================================
-- FIX: Organizations RLS Policy Bug
-- ============================================

-- 1. Drop all existing SELECT policies on organizations
DROP POLICY IF EXISTS "Users can view their organizations" ON organizations;
DROP POLICY IF EXISTS "Allow public read access to organizations" ON organizations;
DROP POLICY IF EXISTS "Authenticated users can view organizations" ON organizations;

-- 2. Create single correct policy for authenticated users
CREATE POLICY "Users can view their member organizations"
ON organizations FOR SELECT TO authenticated
USING (
  is_systemadmin(auth.uid()) 
  OR EXISTS (
    SELECT 1 FROM organization_users ou
    WHERE ou.organization_id = organizations.id
    AND ou.user_id = auth.uid()
  )
);
```

