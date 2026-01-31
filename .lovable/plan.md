

## Plan: Multi-Language UI (Deutsch / English)

### Mein Verständnis

Sie möchten, dass die gesamte Benutzeroberfläche der eRfP-Plattform in zwei Sprachen verfügbar ist:

| Sprache | Flagge | Standard |
|---------|--------|----------|
| 🇩🇪 Deutsch | Deutschland-Flagge | Ja (aktuell) |
| 🇬🇧 English | UK-Flagge | Nein |

**Anforderungen:**
1. Ein Sprachumschalter mit Flaggen im Header
2. Wenn der Benutzer die Sprache wechselt, werden **ALLE UI-Texte** in der gewählten Sprache angezeigt
3. Die gewählte Sprache wird gespeichert (localStorage), damit sie beim nächsten Besuch erhalten bleibt
4. Keine Änderungen an der Funktionalität – nur Textübersetzungen

---

### Technischer Ansatz

Ich werde die Bibliothek **react-i18next** verwenden, die der Industriestandard für React-Internationalisierung ist.

#### Neue Abhängigkeiten
```
i18next
react-i18next
i18next-browser-languagedetector
```

---

### Architektur-Übersicht

```text
src/
├── i18n/
│   ├── index.ts              # i18n-Konfiguration
│   └── locales/
│       ├── de/
│       │   ├── common.json   # Gemeinsame Übersetzungen
│       │   ├── navigation.json
│       │   ├── dashboard.json
│       │   ├── rfp.json
│       │   ├── providers.json
│       │   ├── mandates.json
│       │   ├── auctions.json
│       │   ├── budget.json
│       │   └── ...
│       └── en/
│           ├── common.json
│           ├── navigation.json
│           ├── dashboard.json
│           ├── rfp.json
│           ├── providers.json
│           ├── mandates.json
│           ├── auctions.json
│           ├── budget.json
│           └── ...
├── components/
│   └── layout/
│       └── LanguageSwitcher.tsx  # Neue Komponente
```

---

### Implementierungsschritte

#### Schritt 1: Bibliotheken installieren

Neue Pakete hinzufügen:
- `i18next` - Core-Bibliothek
- `react-i18next` - React-Bindings
- `i18next-browser-languagedetector` - Erkennt Browser-Sprache

#### Schritt 2: i18n-Konfiguration erstellen

**Datei: `src/i18n/index.ts`**
```typescript
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import translations
import deCommon from './locales/de/common.json';
import deNavigation from './locales/de/navigation.json';
// ... weitere DE-Importe

import enCommon from './locales/en/common.json';
import enNavigation from './locales/en/navigation.json';
// ... weitere EN-Importe

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      de: { common: deCommon, navigation: deNavigation, ... },
      en: { common: enCommon, navigation: enNavigation, ... }
    },
    fallbackLng: 'de',
    defaultNS: 'common',
    interpolation: { escapeValue: false }
  });

export default i18n;
```

#### Schritt 3: Übersetzungsdateien erstellen

**Beispiel `src/i18n/locales/de/common.json`:**
```json
{
  "save": "Speichern",
  "cancel": "Abbrechen",
  "create": "Erstellen",
  "edit": "Bearbeiten",
  "delete": "Löschen",
  "loading": "Laden...",
  "error": "Fehler",
  "success": "Erfolgreich",
  "noOrganization": "Keine Organisation"
}
```

**Beispiel `src/i18n/locales/en/common.json`:**
```json
{
  "save": "Save",
  "cancel": "Cancel",
  "create": "Create",
  "edit": "Edit",
  "delete": "Delete",
  "loading": "Loading...",
  "error": "Error",
  "success": "Success",
  "noOrganization": "No Organization"
}
```

#### Schritt 4: Language Switcher erstellen

**Datei: `src/components/layout/LanguageSwitcher.tsx`**
```tsx
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const languages = [
  { code: 'de', flag: '🇩🇪', label: 'Deutsch' },
  { code: 'en', flag: '🇬🇧', label: 'English' },
];

export function LanguageSwitcher() {
  const { i18n } = useTranslation();
  
  const currentLang = languages.find(l => l.code === i18n.language) || languages[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <span className="text-lg">{currentLang.flag}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {languages.map((lang) => (
          <DropdownMenuItem 
            key={lang.code}
            onClick={() => i18n.changeLanguage(lang.code)}
          >
            <span className="mr-2">{lang.flag}</span>
            {lang.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

#### Schritt 5: i18n in App einbinden

**Datei: `src/main.tsx`**
```tsx
import './i18n'; // Muss vor App-Import sein
import App from './App';
// ...
```

#### Schritt 6: Language Switcher zum Header hinzufügen

Platzierung im Header zwischen Benachrichtigungsglocke und Benutzer-Email.

#### Schritt 7: Komponenten migrieren

Jede Komponente mit hartkodiertem deutschem Text muss aktualisiert werden:

**Vorher:**
```tsx
<Button>Speichern</Button>
```

**Nachher:**
```tsx
import { useTranslation } from 'react-i18next';

const { t } = useTranslation();
<Button>{t('save')}</Button>
```

---

### Umfang der Änderungen

Basierend auf meiner Analyse des Codes:

| Kategorie | Anzahl Dateien | Beispiele |
|-----------|----------------|-----------|
| Navigation/Sidebar | 1 | "Mandate", "Neuer RfP", "Anbieter", "Auktionen" |
| Header | 1 | "Keine Organisation", "Abmelden" |
| Dashboard | 3 | "Übersicht", "Laden...", "Zur Anmeldung" |
| RFP-Erstellung | 5 | "Erstellen", "Speichern", "Weiter" |
| Provider/Anbieter | 4 | "Profil ansehen", "Bearbeiten", "Löschen" |
| Mandates | 4 | "Phasen", "Arbeitspakete", "Budget" |
| Proposals | 3 | "Angebotsvergleich", "Exportieren" |
| Auctions | 5 | "Gebot abgeben", "Auktion starten" |
| Budget | 4 | "Geschäftsjahr", "Allokation" |
| Forms/Dialogs | ~20 | Alle Buttons, Labels, Validierungsmeldungen |
| Toast-Messages | ~30 | Erfolgs-/Fehlermeldungen |
| **Gesamt** | **~80** | |

---

### Übersetzungsdateien-Struktur

**Geplante Namespaces:**

| Namespace | Inhalt |
|-----------|--------|
| `common` | Gemeinsame Wörter: Speichern, Abbrechen, Laden, etc. |
| `navigation` | Sidebar-Menüpunkte |
| `auth` | Anmelden, Abmelden, Registrieren |
| `dashboard` | Dashboard-spezifische Texte |
| `rfp` | RFP-Erstellung und -Verwaltung |
| `providers` | Anbieter-bezogene Texte |
| `mandates` | Mandate und Kanban-Board |
| `proposals` | Angebotsvergleich |
| `auctions` | Auktionen |
| `budget` | Budget-Verwaltung |
| `invoices` | Rechnungsverwaltung |
| `validation` | Formular-Validierungsmeldungen |
| `messages` | Toast-Nachrichten |

---

### Technische Details

**date-fns Locale-Handling:**

```typescript
import { useTranslation } from 'react-i18next';
import { de, enGB } from 'date-fns/locale';

const { i18n } = useTranslation();
const dateLocale = i18n.language === 'de' ? de : enGB;

format(new Date(), 'dd.MM.yyyy', { locale: dateLocale });
```

**Intl.NumberFormat:**

```typescript
const currencyLocale = i18n.language === 'de' ? 'de-DE' : 'en-GB';
new Intl.NumberFormat(currencyLocale, { style: 'currency', currency: 'EUR' });
```

---

### Implementierungsreihenfolge

| Phase | Aktion | Aufwand |
|-------|--------|---------|
| 1 | Bibliotheken installieren, i18n-Setup | Klein |
| 2 | LanguageSwitcher-Komponente erstellen | Klein |
| 3 | Übersetzungsdateien erstellen (DE + EN) | Mittel |
| 4 | Sidebar und Header migrieren | Klein |
| 5 | Dashboard-Komponenten migrieren | Mittel |
| 6 | RFP-Komponenten migrieren | Mittel |
| 7 | Provider-Komponenten migrieren | Mittel |
| 8 | Restliche Komponenten migrieren | Groß |
| 9 | Toast-Messages und Validierung | Mittel |
| 10 | Date/Currency-Formatierung | Klein |

---

### Wichtige Hinweise

1. **Kein Datenverlust**: Nur UI-Texte werden übersetzt, keine Datenbankänderungen
2. **Abwärtskompatibel**: Deutsch bleibt Standard
3. **Erweiterbar**: Weitere Sprachen können später einfach hinzugefügt werden
4. **Persistenz**: Sprachauswahl wird im localStorage gespeichert

---

### Nächste Schritte nach Genehmigung

Da dies ein umfangreiches Projekt ist, empfehle ich eine **schrittweise Implementierung**:

1. Zuerst: Setup + Grundstruktur + Navigation/Header
2. Dann: Dashboard + RFP
3. Dann: Provider + Mandates
4. Zuletzt: Alle weiteren Komponenten

Soll ich mit der Implementierung beginnen?

