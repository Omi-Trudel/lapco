

## Update "FP Master" Personal Template to V3

### What changes
Replace the existing "FP Master" personal template content with the new **v3 Master Transaction Board** data from the uploaded `fp_sea_master_transaction_v3.ts`.

### Template content (v3)
- **8 buckets** (phases): Pre-Launch, Information Preparation, Buyer Process, Transaction Documentation, Regulatory/Competition/FDI, Employment/Workforce, Signing/Closing/CPs, Post-Closing
- **33 work packages** (WP-1.1 through WP-8.2): Full sell-side share deal lifecycle
- **Name**: "FP Master" (unchanged)

### How
Single SQL `UPDATE` statement against `personal_templates` where `owner_id = '7255ff76-b46c-48a1-9fa5-1a7f0125904a'` and `name = 'FP Master'`. Sets the `phases` column to the complete JSONB payload from the uploaded file. No other templates are touched.

### Technical detail
- Uses the Supabase insert/update tool (data operation, not schema migration)
- Only the `phases` and `updated_at` columns are modified
- The JSONB structure follows the existing `TemplateData` format (`buckets` + `workPackages`)

