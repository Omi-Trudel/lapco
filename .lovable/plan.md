
## Redesign ProviderOverview Page to Match LawFirmProfiles Structure

### Overview
Restructure the Anbieter (Providers) page to match the Kanzleiprofile (Law Firm Profiles) page layout and visual design, providing a consistent user experience across both portal sections.

---

### Current vs Target Comparison

| Section | Kanzleiprofile (Current) | Anbieter (Current) | Anbieter (Target) |
|---------|-------------------------|-------------------|-------------------|
| Hero | Gradient banner with title, count, search + add buttons | Simple header with title + add button | Gradient banner matching Kanzleiprofile |
| Search | Card with practice area dropdown + location input | FilterControls component | Quick search card with specialization + category dropdowns |
| Featured | 4 featured law firms in grid | N/A | 4 top-rated providers in grid |
| Cards | Responsive grid layout | Horizontal scroll | Responsive grid layout |
| Stats | 3 stat cards (firms, practice areas, lawyers) | Badge counts only | 3 stat cards (providers, specializations, ratings) |
| Browse by | Practice Areas grid | N/A | Specializations grid |

---

### Implementation Details

#### 1. Page Structure Changes (`src/pages/ProviderOverview.tsx`)

**New Section Order:**
1. Hero Section (gradient background)
2. Quick Search Card (filters)
3. Featured Providers (top 4 by score)
4. Stats Section (3 cards)
5. Specializations Grid (browse by specialty)
6. Full Provider Grid (responsive, not horizontal scroll)

---

#### 2. Hero Section

```tsx
{/* Hero Section */}
<div className="bg-gradient-to-r from-primary/10 via-primary/5 to-background rounded-lg p-8 md:p-12">
  <div className="max-w-3xl">
    <h1 className="text-4xl font-bold tracking-tight mb-4">
      {t('providers:hero.title')} {/* "Find the Right Provider for Your Matter" */}
    </h1>
    <p className="text-xl text-muted-foreground mb-6">
      {t('providers:hero.subtitle', { count: providers.length })}
    </p>
    <div className="flex gap-3">
      <Button size="lg" onClick={() => scrollToSearch()}>
        <Search className="h-5 w-5 mr-2" />
        {t('providers:searchProvider')}
      </Button>
      <ProviderCrudDialog ... />
    </div>
  </div>
</div>
```

---

#### 3. Quick Search Card

Replace FilterControls with a cleaner search card:

```tsx
{/* Quick Search */}
<Card>
  <CardContent className="p-6">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Select value={filterSpecialty[0]} onValueChange={...}>
        <SelectTrigger>
          <SelectValue placeholder={t('providers:selectSpecialization')} />
        </SelectTrigger>
        <SelectContent>
          {specializations.map(spec => (
            <SelectItem key={spec} value={spec}>{spec}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={filterCategory} onValueChange={setFilterCategory}>
        <SelectTrigger>
          <SelectValue placeholder={t('providers:selectCategory')} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="panel_1st_tier">Panel 1st Tier</SelectItem>
          <SelectItem value="panel_2nd_tier">Panel 2nd Tier</SelectItem>
        </SelectContent>
      </Select>
      <Button onClick={applyFilters} className="w-full">
        <Search className="h-4 w-4 mr-2" />
        {t('common:search')}
      </Button>
    </div>
  </CardContent>
</Card>
```

---

#### 4. Featured Providers Section

```tsx
{/* Featured Providers */}
{featuredProviders.length > 0 && (
  <section>
    <h2 className="text-2xl font-bold mb-4">{t('providers:featured')}</h2>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {featuredProviders.map(provider => (
        <ProviderCard key={provider.id} provider={provider} ... />
      ))}
    </div>
  </section>
)}
```

---

#### 5. Stats Section

```tsx
{/* Stats Section */}
<section className="grid grid-cols-1 md:grid-cols-3 gap-6">
  <Card>
    <CardContent className="p-6 flex items-center gap-4">
      <div className="p-3 rounded-lg bg-primary/10">
        <Building2 className="h-8 w-8 text-primary" />
      </div>
      <div>
        <p className="text-3xl font-bold">{providers.length}</p>
        <p className="text-sm text-muted-foreground">{t('providers:stats.providersInPortal')}</p>
      </div>
    </CardContent>
  </Card>
  <Card>
    <CardContent className="p-6 flex items-center gap-4">
      <div className="p-3 rounded-lg bg-primary/10">
        <Briefcase className="h-8 w-8 text-primary" />
      </div>
      <div>
        <p className="text-3xl font-bold">{uniqueSpecializations}</p>
        <p className="text-sm text-muted-foreground">{t('providers:stats.specializationsCovered')}</p>
      </div>
    </CardContent>
  </Card>
  <Card>
    <CardContent className="p-6 flex items-center gap-4">
      <div className="p-3 rounded-lg bg-primary/10">
        <Star className="h-8 w-8 text-primary" />
      </div>
      <div>
        <p className="text-3xl font-bold">{ratings.length}</p>
        <p className="text-sm text-muted-foreground">{t('providers:stats.ratingsAvailable')}</p>
      </div>
    </CardContent>
  </Card>
</section>
```

---

#### 6. Specializations Grid

```tsx
{/* Browse by Specialization */}
{specializations.length > 0 && (
  <section>
    <h2 className="text-2xl font-bold mb-4">{t('providers:browseSpecializations')}</h2>
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {specializations.slice(0, 10).map(spec => (
        <Card 
          key={spec}
          className="cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => handleSpecializationClick(spec)}
        >
          <CardContent className="p-4 flex items-center gap-3">
            <Briefcase className="h-5 w-5 text-primary" />
            <span className="text-sm font-medium">{spec}</span>
          </CardContent>
        </Card>
      ))}
    </div>
  </section>
)}
```

---

#### 7. All Providers Grid

Replace horizontal scroll with responsive grid:

```tsx
{/* All Providers */}
<section>
  <h2 className="text-2xl font-bold mb-4">{t('providers:allProviders')}</h2>
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
    {filteredProviders.map(provider => (
      <ProviderCard key={provider.id} provider={provider} ... />
    ))}
  </div>
</section>
```

---

#### 8. Translation Updates

**Add to `src/i18n/locales/en/providers.json`:**
```json
{
  "hero": {
    "title": "Find the Right Provider for Your Matter",
    "subtitle": "Over {{count}} leading legal service providers to compare"
  },
  "searchProvider": "Search Providers",
  "selectSpecialization": "Select Specialization",
  "selectCategory": "Select Category",
  "featured": "Recommended Providers",
  "stats": {
    "providersInPortal": "Providers in Portal",
    "specializationsCovered": "Specializations Covered",
    "ratingsAvailable": "Ratings Available"
  },
  "browseSpecializations": "Browse by Specialization",
  "allProviders": "All Providers"
}
```

**Add to `src/i18n/locales/de/providers.json`:**
```json
{
  "hero": {
    "title": "Finden Sie den richtigen Anbieter für Ihr Mandat",
    "subtitle": "Über {{count}} führende Rechtsdienstleister im Vergleich"
  },
  "searchProvider": "Anbieter suchen",
  "selectSpecialization": "Spezialisierung wählen",
  "selectCategory": "Kategorie wählen",
  "featured": "Empfohlene Anbieter",
  "stats": {
    "providersInPortal": "Anbieter im Portal",
    "specializationsCovered": "Spezialisierungen abgedeckt",
    "ratingsAvailable": "Bewertungen verfügbar"
  },
  "browseSpecializations": "Spezialisierungen entdecken",
  "allProviders": "Alle Anbieter"
}
```

---

#### 9. ProviderCard Updates

Modify ProviderCard to work in a grid layout (remove fixed width):

```tsx
// Change from:
<Card className="w-96 flex-shrink-0 ...">

// To:
<Card className="flex flex-col h-full ...">
```

---

### Files to Modify

| File | Changes |
|------|---------|
| `src/pages/ProviderOverview.tsx` | Complete restructure with new sections |
| `src/components/providers/ProviderCard.tsx` | Remove fixed width, adjust for grid layout |
| `src/i18n/locales/en/providers.json` | Add new translation keys |
| `src/i18n/locales/de/providers.json` | Add new translation keys |

---

### Visual Result

After implementation, the Anbieter page will feature:
- **Gradient hero banner** with provider count and action buttons
- **Clean search interface** with dropdowns and search button
- **Featured providers section** highlighting top 4 performers
- **Stats dashboard** showing key metrics
- **Specialization browser** for quick category access
- **Responsive provider grid** (not horizontal scroll)

Both pages will share a consistent visual language while maintaining their specific functionality (law firm profiles vs. provider management).
