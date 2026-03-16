

## Fix BUG-A1-02: Normalize specialties to `string[]`

### Problem
The DB stores `specialties` as `string[]` (JSONB array of strings), but `Provider.specialties` is typed as `Specialty[]` (`{id, name}`). This causes crashes when code calls `.name` on plain strings, and forces workarounds like `as any` casts and `.map(s => s.name)` conversions.

### Changes

**1. `src/types/provider.ts`**
- Change `specialties: Specialty[]` to `specialties: string[]` in the `Provider` interface
- Remove the `Specialty` interface (unused elsewhere)

**2. `src/pages/ProviderOverview.tsx`**
- Line 68: `p.specialties.map(s => s.name)` → `p.specialties` (already strings)
- Line 78: `s.name === filterSpecialty` → `s === filterSpecialty`

**3. `src/components/providers/ProviderCard.tsx`**
- Lines 117-120, 131-134: Remove the `.map(s => s.name)` and `as any` casts — just pass `provider` directly
- Lines 167-171: `key={specialty.id}` → `key={specialty}`, render `{specialty}` instead of `{specialty.name}`

**4. `src/services/lawFirmService.ts`**
- Line 327: Remove the `.map((s: string, idx: number) => ({ id: ..., name: s }))` conversion — just pass through the raw `string[]`

**5. `src/services/providerService.ts`**
- Line 216: Simplify filter logic `(typeof s === 'string' ? s : s.name)` → just `s` (always string now)
- Line 408: `...(provider.specialties || [])` already works with strings — no change needed

### No other files affected
`ProviderCrudDialog`, `FilterControls`, `useProvidersQuery`, `InviteLawFirms`, and `types/srm.ts` already treat specialties as `string[]`.

