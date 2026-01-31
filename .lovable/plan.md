

## Plan: "Profil ansehen" Button zur Anbieter-Karte hinzufügen

---

### Aktuelles Problem

**So ist es jetzt (2 Klicks):**
1. Benutzer sieht die Anbieter-Karte auf `/providers`
2. Benutzer klickt auf die **drei Punkte (⋮)** oben rechts
3. Benutzer klickt auf **"Details"** im Dropdown-Menü
4. Das Profil öffnet sich

**So soll es werden (1 Klick):**
1. Benutzer sieht die Anbieter-Karte
2. Benutzer klickt auf den neuen **"Profil ansehen"**-Button
3. Das Profil öffnet sich sofort

---

### Visuelle Darstellung der Änderung

```text
┌─────────────────────────────────────┐
│  [Logo]  Kanzleiname        [1] [♡] │
│  Größe: L  │  Kategorie: Panel 1st  │
│  Beschreibung...                    │
│  [M&A] [Litigation] [IP]            │
│  ┌─────────────────────────────────┐│
│  │ 4.2    │ 15 Eingeladen          ││
│  │ Score  │ 12 Teilgenommen        ││
│  │        │  8 Gewonnen            ││
│  └─────────────────────────────────┘│
├─────────────────────────────────────┤
│  [      Profil ansehen      ]  ← NEU│
├─────────────────────────────────────┤
│  Bewertungsmatrix              [▼]  │
└─────────────────────────────────────┘
```

---

### Technische Änderungen

**Datei:** `src/components/providers/ProviderCard.tsx`

#### Änderung 1: "Details" aus Dropdown-Menü entfernen (Zeilen 148-151)

```tsx
// LÖSCHEN - wird redundant:
<DropdownMenuItem onClick={() => navigate(`/providers/${provider.id}`)}>
  <Eye className="h-4 w-4 mr-2" />
  Details
</DropdownMenuItem>
```

#### Änderung 2: Neuen Button einfügen (nach Zeile 206)

```tsx
{/* Profile Quick Access Button - One-Click Access */}
<div className="px-6 py-3 border-t">
  <Button 
    className="w-full"
    variant="outline"
    onClick={() => navigate(`/providers/${provider.id}`)}
  >
    <Eye className="h-4 w-4 mr-2" />
    Profil ansehen
  </Button>
</div>
```

---

### Warum diese Position?

| Kriterium | Begründung |
|-----------|------------|
| **Sichtbarkeit** | Button ist immer sichtbar, auch wenn Bewertungsmatrix eingeklappt |
| **Logischer Ablauf** | Benutzer liest Karten-Info → sieht Button → kann sofort klicken |
| **Keine Überlappung** | Drei-Punkte-Menü bleibt für "Bearbeiten" und "Löschen" |
| **UX-Prinzip** | Folgt "Progressive Disclosure" - wichtige Aktionen sofort sichtbar |

---

### Was bleibt unverändert?

| Element | Status |
|---------|--------|
| Drei-Punkte-Menü (⋮) | Bleibt - enthält "Bearbeiten" und "Löschen" |
| Bewertungsmatrix | Bleibt unverändert |
| Shortlist-Button (♡) | Bleibt unverändert |
| Alle Styling/Farben | Bleiben unverändert |

---

### Zusammenfassung

| Aspekt | Details |
|--------|---------|
| **Betroffene Datei** | `src/components/providers/ProviderCard.tsx` |
| **Zeilen gelöscht** | 4 (Details MenuItem) |
| **Zeilen hinzugefügt** | 11 (neuer Button-Block) |
| **UI-Verbesserung** | 2 Klicks → 1 Klick |
| **Risiko** | Minimal - keine bestehende Funktionalität betroffen |

