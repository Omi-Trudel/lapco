

## Add Lawyers, References, and Awards Tabs to Provider (Anbieter) Details Page

### Overview

This plan adds three new tabs to the **AnbieterDetails** page to match the **LawFirmProfile** page structure:
- **Anwälte** (Lawyers)
- **Referenzen** (References/Case Studies) 
- **Auszeichnungen** (Awards)

The implementation will reuse the existing components and database tables that are already used by the Law Firm Profiles page.

---

### Current State

**LawFirmProfile page** (`/kanzleiprofile/:id`) has these tabs:
- Overview | Practice Areas | Lawyers | References | Awards | Thought Leadership

**AnbieterDetails page** (`/providers/:id`) currently has:
- Profile | Rate Card | Relationship | Performance | Assessments | Documents | Reporting

---

### Target State

**AnbieterDetails page** will have (10 tabs):
- Profile | Rate Card | **Lawyers** | **References** | **Awards** | Relationship | Performance | Assessments | Documents | Reporting

---

### Technical Architecture

The existing database tables already link to the `anbieter` table:
- `law_firm_lawyers.law_firm_id` → `anbieter.id`
- `law_firm_case_studies.law_firm_id` → `anbieter.id`
- `law_firm_awards.law_firm_id` → `anbieter.id`

The existing `LawFirmService` can fetch data for any `anbieter` ID.

---

### Implementation Steps

#### 1. Update AnbieterDetails Page

Add imports and queries for the new data:

```tsx
// New imports
import { LawyerCard } from '@/components/lawfirms/LawyerCard';
import { CaseStudyCard } from '@/components/lawfirms/CaseStudyCard';
import { AwardBadge } from '@/components/lawfirms/AwardBadge';
import { LawFirmService } from '@/services/lawFirmService';
import type { Lawyer, CaseStudy, Award } from '@/types/lawFirm';

// Add queries for lawyers, case studies, and awards
const { data: lawyers = [] } = useQuery({
  queryKey: ['anbieter-lawyers', id],
  queryFn: () => LawFirmService.getLawyersByFirm(id!),
  enabled: !!id,
});

const { data: caseStudies = [] } = useQuery({
  queryKey: ['anbieter-case-studies', id],
  queryFn: () => LawFirmService.getCaseStudiesByFirm(id!),
  enabled: !!id,
});

const { data: awards = [] } = useQuery({
  queryKey: ['anbieter-awards', id],
  queryFn: () => LawFirmService.getAwardsByFirm(id!),
  enabled: !!id,
});
```

#### 2. Update Tab Layout

Expand from 7 columns to 10 columns to accommodate new tabs:

```tsx
<TabsList className="grid w-full grid-cols-10">
  <TabsTrigger value="profile">{t('anbieter:profile')}</TabsTrigger>
  <TabsTrigger value="rates">{t('anbieter:rateCard')}</TabsTrigger>
  <TabsTrigger value="lawyers">{t('anbieter:lawyers')} ({lawyers.length})</TabsTrigger>
  <TabsTrigger value="references">{t('anbieter:references')} ({caseStudies.length})</TabsTrigger>
  <TabsTrigger value="awards">{t('anbieter:awards')} ({awards.length})</TabsTrigger>
  <TabsTrigger value="relationship">{t('anbieter:relationship')}</TabsTrigger>
  <TabsTrigger value="performance">{t('anbieter:performance')}</TabsTrigger>
  <TabsTrigger value="assessments">{t('anbieter:assessments')}</TabsTrigger>
  <TabsTrigger value="documents">{t('anbieter:documents')}</TabsTrigger>
  <TabsTrigger value="reporting">{t('anbieter:reporting')}</TabsTrigger>
</TabsList>
```

#### 3. Add Tab Content

**Lawyers Tab:**
```tsx
<TabsContent value="lawyers">
  {lawyers.length > 0 ? (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {lawyers.map(lawyer => (
        <LawyerCard key={lawyer.id} lawyer={lawyer} firmId={anbieter.id} />
      ))}
    </div>
  ) : (
    <Card>
      <CardContent className="pt-6 text-center text-muted-foreground">
        {t('anbieter:noLawyers')}
      </CardContent>
    </Card>
  )}
</TabsContent>
```

**References Tab:**
```tsx
<TabsContent value="references">
  {caseStudies.length > 0 ? (
    <div className="space-y-4">
      {caseStudies.map(cs => (
        <CaseStudyCard key={cs.id} caseStudy={cs} />
      ))}
    </div>
  ) : (
    <Card>
      <CardContent className="pt-6 text-center text-muted-foreground">
        {t('anbieter:noReferences')}
      </CardContent>
    </Card>
  )}
</TabsContent>
```

**Awards Tab:**
```tsx
<TabsContent value="awards">
  {awards.length > 0 ? (
    <div className="flex flex-wrap gap-3">
      {awards.map(award => (
        <AwardBadge key={award.id} award={award} />
      ))}
    </div>
  ) : (
    <Card>
      <CardContent className="pt-6 text-center text-muted-foreground">
        {t('anbieter:noAwards')}
      </CardContent>
    </Card>
  )}
</TabsContent>
```

#### 4. Update Translation Files

**English (`src/i18n/locales/en/anbieter.json`):**
```json
{
  "profile": "Profile",
  "rateCard": "Rate Card",
  "lawyers": "Lawyers",
  "references": "References",
  "awards": "Awards",
  "relationship": "Relationship",
  "performance": "Performance",
  "assessments": "Assessments",
  "documents": "Documents",
  "reporting": "Reports",
  "annualReviews": "Annual Reviews",
  "backToOverview": "Back to Overview",
  "notFound": "Provider not found or error loading",
  "noLawyers": "No lawyers have been added yet",
  "noReferences": "No references have been added yet",
  "noAwards": "No awards have been added yet"
}
```

**German (`src/i18n/locales/de/anbieter.json`):**
```json
{
  "profile": "Profil",
  "rateCard": "Rate Card",
  "lawyers": "Anwälte",
  "references": "Referenzen",
  "awards": "Auszeichnungen",
  "relationship": "Beziehung",
  "performance": "Performance",
  "assessments": "Bewertungen",
  "documents": "Dokumente",
  "reporting": "Berichte",
  "annualReviews": "Jahresgespräche",
  "backToOverview": "Zurück zur Übersicht",
  "notFound": "Anbieter nicht gefunden oder Fehler beim Laden",
  "noLawyers": "Noch keine Anwälte hinzugefügt",
  "noReferences": "Noch keine Referenzen hinzugefügt",
  "noAwards": "Noch keine Auszeichnungen hinzugefügt"
}
```

---

### Files to Modify

| File | Changes |
|------|---------|
| `src/pages/AnbieterDetails.tsx` | Add imports, queries, 3 new tabs with content |
| `src/i18n/locales/en/anbieter.json` | Add new translation keys |
| `src/i18n/locales/de/anbieter.json` | Add new translation keys |

---

### Data Flow

```text
AnbieterDetails.tsx
    │
    ├── useQuery('anbieter-lawyers')
    │       └── LawFirmService.getLawyersByFirm(id)
    │               └── supabase.from('law_firm_lawyers')
    │
    ├── useQuery('anbieter-case-studies')
    │       └── LawFirmService.getCaseStudiesByFirm(id)
    │               └── supabase.from('law_firm_case_studies')
    │
    └── useQuery('anbieter-awards')
            └── LawFirmService.getAwardsByFirm(id)
                    └── supabase.from('law_firm_awards')
```

---

### Visual Result

After implementation, the Anbieter Details page will display:

- **Lawyers Tab**: Grid of lawyer cards with photo, name, seniority level, practice areas, experience, and hourly rate
- **References Tab**: Collapsible case study cards with title, industry, practice area, year, deal value, and expandable details (challenge/solution/outcome)
- **Awards Tab**: Badge-style awards with name, awarding body, year, rank, and tooltip with full details

The UI will be identical to the Law Firm Profiles page, ensuring visual consistency across the platform.

