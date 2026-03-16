

## Fix: Make Templates tab always red

**File:** `src/pages/Admin.tsx` (line ~270)

**Change:** Add unconditional red background classes alongside the active-state ones so the tab is always visually flagged:

```tsx
<TabsTrigger 
  value="templates" 
  className="bg-destructive/20 text-destructive data-[state=active]:bg-destructive data-[state=active]:text-destructive-foreground"
>
```

This gives:
- **Inactive state:** Light red tint (`bg-destructive/20`) with red text — visually distinct but subtle
- **Active state:** Full red background with contrasting foreground text (existing behavior)

Single line change, no new files.

