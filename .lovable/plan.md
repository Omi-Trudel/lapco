

## Fix: Rename "Edit" Button to "Profile" on Template Cards

**Problem:** Template cards have confusing button labeling with "Edit" and "Open" buttons that serve similar purposes but aren't clearly distinguished.

**Solution:** Rename all "Edit" buttons to "Profile" for consistency and clarity.

**Files to modify:**

1. **src/components/admin/TemplateManager.tsx** (lines 691-693)
   - Change button label from "Edit" to "Profile"
   - Change icon from `Edit` to `User` (already imported)
   - Button keeps same onClick handler (`handleEditTemplateMetadata`)

2. **src/pages/Vorlagen.tsx** (lines 503-504)  
   - Change button label from "Bearbeiten" to "Profil"
   - Change icon from `Edit` to `User`

**Visual change:**
- "Edit" button becomes "Profile" button with User icon
- "Open" button stays as-is (opens the template workflow/view)
- This creates clearer UX: "Profile" = edit metadata, "Open" = open template workflow

