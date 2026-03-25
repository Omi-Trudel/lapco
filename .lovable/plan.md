

## Remove Description Box from Provider Cards

### What changes
Remove the description paragraph (`provider.description`) from all provider cards on the Providers page. This is the text block showing German database content that doesn't respect the language setting.

### File to edit
**`src/components/providers/ProviderCard.tsx`** — Delete lines 156-158:
```tsx
// REMOVE:
<p className="text-sm text-muted-foreground mt-2 line-clamp-2 min-h-[2.5rem]">
  {provider.description}
</p>
```

Single-file, 3-line deletion.

