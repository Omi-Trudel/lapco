
## Plan: Internationalize Demo Page

### Problem Identified

The Demo page (`/demo`) contains hardcoded German text in the `ROUTE_TITLES` mapping and `PROCUREMENT_ROUTE_OVERRIDES`. When switching to English, these labels remain in German.

### German Text Found

| Location | German Text | Should Be |
|----------|-------------|-----------|
| ROUTE_TITLES['/providers'] | "Anbieter" | "Providers" |
| ROUTE_TITLES['/kanzleiprofile'] | "Kanzleiprofile" | "Law Firm Profiles" |
| ROUTE_TITLES['/mandates'] | "Mandate" | "Matters" |
| ROUTE_TITLES['/rfp'] | "Neuer RfP" | "New RfP" |
| ROUTE_TITLES['/rfps'] | "RfP Übersicht" | "RfP Overview" |
| ROUTE_TITLES['/auctions'] | "Auktionen" | "Auctions" |
| ROUTE_TITLES['/proposals'] | "Angebotsvergleich" | "Proposal Comparison" |
| ROUTE_TITLES['/invoices'] | "Rechnungen" | "Invoices" |
| ROUTE_TITLES['/settings'] | "Einstellungen" | "Settings" |
| PROCUREMENT_ROUTE_OVERRIDES['/admin'].title | "Vorlagen" | "Templates" |

---

### Solution

#### 1. Update Translation Files

**Add missing keys to `navigation.json` (EN):**
```json
{
  "rfpOverview": "RfP Overview",
  "templates": "Templates"
}
```

**Add missing keys to `navigation.json` (DE):**
```json
{
  "rfpOverview": "RfP Übersicht",
  "templates": "Vorlagen"
}
```

#### 2. Refactor Demo.tsx

Convert the static `ROUTE_TITLES` object to a dynamic function that uses `useTranslation`:

```tsx
import { useTranslation } from 'react-i18next';

export default function Demo() {
  const { t } = useTranslation(['navigation', 'common']);
  const navigate = useNavigate();

  // Dynamic route titles using translation
  const getRouteTitle = (route: string): string => {
    const routeKeyMap: Record<string, string> = {
      '/providers': 'navigation:providers',
      '/kanzleiprofile': 'navigation:lawFirmProfiles',
      '/rate-cards': 'navigation:rateCards',
      '/budget': 'navigation:budget',
      '/mandates': 'navigation:mandates',
      '/rfp': 'navigation:newRfp',
      '/rfps': 'navigation:rfpOverview',
      '/auctions': 'navigation:auctions',
      '/proposals': 'navigation:proposalComparison',
      '/messages': 'navigation:messages',
      '/admin': 'navigation:adminPanel',
      '/kyc-portal': 'navigation:kycPortal',
      '/invoices': 'navigation:invoices',
      '/external/dashboard': 'navigation:lawFirmDashboard',
      '/settings': 'navigation:settings'
    };
    
    const key = routeKeyMap[route];
    return key ? t(key) : route;
  };

  // Dynamic procurement override using translation
  const getProcurementOverrideTitle = (route: string): string | undefined => {
    if (route === '/admin') {
      return t('navigation:templates');
    }
    return undefined;
  };
  
  // ... rest of component using getRouteTitle() instead of ROUTE_TITLES[route]
}
```

#### 3. Update JSX References

Replace hardcoded lookups:

```tsx
// Before
<span>{override?.title || ROUTE_TITLES[route] || route}</span>

// After
<span>{override ? getProcurementOverrideTitle(route) : getRouteTitle(route)}</span>
```

---

### Files to Modify

| File | Change |
|------|--------|
| `src/i18n/locales/en/navigation.json` | Add `rfpOverview`, `templates` keys |
| `src/i18n/locales/de/navigation.json` | Add `rfpOverview`, `templates` keys |
| `src/pages/Demo.tsx` | Add `useTranslation` hook, replace static `ROUTE_TITLES` with dynamic `getRouteTitle()` function |

---

### Result

After implementation:
- **German (DE)**: "Anbieter", "Kanzleiprofile", "RfP Übersicht", "Vorlagen", etc.
- **English (EN)**: "Providers", "Law Firm Profiles", "RfP Overview", "Templates", etc.

The Demo page will dynamically switch all route labels when the user changes the language flag.
