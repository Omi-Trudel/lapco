

## Adjust Provider Card Grid to 3 Per Row

### What changes
Currently the provider cards grid uses `xl:grid-cols-4`, showing 4 cards per row on large screens. We'll change this to `xl:grid-cols-3` so each card gets more horizontal space. Cards will automatically wrap to new rows.

### File to edit
**`src/pages/ProviderOverview.tsx`**

1. **"All Providers" section (line ~236)**: Change `xl:grid-cols-4` to `xl:grid-cols-3`
2. **"Featured Providers" section (line ~185)**: Change `lg:grid-cols-4` to `lg:grid-cols-3` for consistency

The CSS grid already handles row wrapping automatically — no additional changes needed for that.

