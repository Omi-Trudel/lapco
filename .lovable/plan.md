

## Move Jurisdiction & Advisory/Contentious Next to Template, Remove Labels

### What changes

Move both fields from their separate row (lines 792-813) into the same row as the template dropdown (line 790), and remove labels — relying on placeholder text only (like the template button does).

### File: `src/pages/Mandates.tsx`

**Remove** the entire `<div className="flex gap-3 items-center flex-wrap">` block (lines 792-813) containing Jurisdiction and Advisory/Contentious.

**Insert** both fields inline right after the template `DropdownMenu` closing tag (after line 789), inside the existing flex row:

1. **CountryCombobox** — no label, just the component with placeholder `t('mandates:selectJurisdiction')`
2. **Advisory/Contentious Select** — no label, just `<Select>` with placeholder `t('mandates:selectMatterCategory')` and `w-48` width

Both sit as siblings in the same `<div className="flex gap-3 items-center flex-wrap">` row alongside Matter Type, Owner, and Template.

