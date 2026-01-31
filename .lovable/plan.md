

## Plan: Score-Komponente horizontal ausrichten

### Das Problem

Aktuell haben die ProviderCards unterschiedliche Inhaltsmengen in variablen Bereichen, was dazu führt, dass die Score-Komponente (das blau-graue Box mit "Gesamtscore") auf verschiedenen Höhen erscheint:

```text
Karte 1                    Karte 2                    Karte 3
┌──────────────────┐       ┌──────────────────┐       ┌──────────────────┐
│ [Logo] Name      │       │ [Logo] Name      │       │ [Logo] Name      │
│ Größe | Kategorie│       │ Größe | Kategorie│       │ Größe | Kategorie│
│                  │       │                  │       │                  │
│ Beschreibung...  │       │ Lange Beschrei-  │       │ Kurz             │
│                  │       │ bung über zwei   │       │                  │
│                  │       │ Zeilen...        │       │                  │
│ [M&A] [IP]       │       │ [M&A] [IP] [Lit] │       │ [M&A]            │
│                  │       │ [Employment]     │       │                  │
│ ┌──────────────┐ │       │ ┌──────────────┐ │       │ ┌──────────────┐ │
│ │ Score: 4.2   │ │       │ │ Score: 3.8   │ │  ←    │ │ Score: 4.5   │ │
│ └──────────────┘ │       │ └──────────────┘ │  Nicht│ └──────────────┘ │
└──────────────────┘       └──────────────────┘  align.└──────────────────┘
```

### Ursache

Zwei Elemente haben variable Höhen:
1. **Beschreibung** (Zeilen 167-169): `line-clamp-2` begrenzt auf 2 Zeilen, aber kürzere Texte nehmen weniger Platz ein
2. **Spezialisierungen/Tags** (Zeilen 171-177): `flex-wrap` erlaubt unterschiedliche Anzahl von Badges

### Lösung: Feste Mindesthöhen für variable Bereiche

| Bereich | Aktuelle Klasse | Neue Klasse |
|---------|-----------------|-------------|
| Beschreibung | `line-clamp-2` | `line-clamp-2 min-h-[2.5rem]` |
| Spezialisierungen | `flex flex-wrap gap-1` | `flex flex-wrap gap-1 min-h-[3.5rem]` |

### Visuelle Darstellung nach der Änderung

```text
Karte 1                    Karte 2                    Karte 3
┌──────────────────┐       ┌──────────────────┐       ┌──────────────────┐
│ [Logo] Name      │       │ [Logo] Name      │       │ [Logo] Name      │
│ Größe | Kategorie│       │ Größe | Kategorie│       │ Größe | Kategorie│
│                  │       │                  │       │                  │
│ Beschreibung...  │       │ Lange Beschrei-  │       │ Kurz             │
│ [reserviert]     │       │ bung über zwei   │       │ [reserviert]     │
│                  │       │ Zeilen...        │       │                  │
│ [M&A] [IP]       │       │ [M&A] [IP] [Lit] │       │ [M&A]            │
│ [reserviert]     │       │ [Employment]     │       │ [reserviert]     │
│ ┌──────────────┐ │       │ ┌──────────────┐ │       │ ┌──────────────┐ │
│ │ Score: 4.2   │ │  ←    │ │ Score: 3.8   │ │  ←    │ │ Score: 4.5   │ │
│ └──────────────┘ │  Alle │ └──────────────┘ │  auf  │ └──────────────┘ │
└──────────────────┘ align.└──────────────────┘ gleich └──────────────────┘
```

---

### Technische Änderungen

**Datei:** `src/components/providers/ProviderCard.tsx`

#### Änderung 1: Feste Mindesthöhe für Beschreibung (Zeile 167)

```tsx
// VORHER:
<p className="text-sm text-muted-foreground mt-2 line-clamp-2">

// NACHHER:
<p className="text-sm text-muted-foreground mt-2 line-clamp-2 min-h-[2.5rem]">
```

#### Änderung 2: Feste Mindesthöhe für Spezialisierungen (Zeile 171)

```tsx
// VORHER:
<div className="flex flex-wrap gap-1 mt-3">

// NACHHER:
<div className="flex flex-wrap gap-1 mt-3 min-h-[3.5rem] content-start">
```

---

### Warum diese spezifischen Höhen?

| Element | Mindesthöhe | Begründung |
|---------|-------------|------------|
| Beschreibung | `2.5rem` (40px) | Entspricht 2 Zeilen Text mit `text-sm` (14px) plus Zeilenabstand |
| Spezialisierungen | `3.5rem` (56px) | Platz für 2 Reihen von Badges mit Abstand |

### Zusätzliche CSS-Klasse `content-start`

Die Klasse `content-start` sorgt dafür, dass die Badges bei weniger Inhalt oben beginnen und nicht vertikal zentriert werden.

---

### Zusammenfassung

| Aspekt | Details |
|--------|---------|
| **Betroffene Datei** | `src/components/providers/ProviderCard.tsx` |
| **Geänderte Zeilen** | 2 (Zeilen 167 und 171) |
| **Hinzugefügte Klassen** | `min-h-[2.5rem]`, `min-h-[3.5rem]`, `content-start` |
| **Risiko** | Minimal - nur Layout-Anpassung, keine Funktionsänderung |
| **Ergebnis** | Score-Box auf gleicher horizontaler Linie bei allen Karten |

