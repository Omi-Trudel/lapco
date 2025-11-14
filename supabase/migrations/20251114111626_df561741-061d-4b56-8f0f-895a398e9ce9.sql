-- Phase 0: Database Schema Restructuring for AI-Driven Invoice Review System
-- Conditional migration that only adds missing elements

-- ============================================================================
-- STEP 1: Create and Extend ENUMs
-- ============================================================================

-- Create line_type enum if it doesn't exist
DO $$ BEGIN
  CREATE TYPE line_type AS ENUM ('aufwand', 'cap', 'fixed_fee');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Extend line_item_status enum to include new statuses
DO $$ BEGIN
  ALTER TYPE line_item_status ADD VALUE IF NOT EXISTS 'pending_review';
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  ALTER TYPE line_item_status ADD VALUE IF NOT EXISTS 'auto_rejected';
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  ALTER TYPE line_item_status ADD VALUE IF NOT EXISTS 'resubmitted';
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Extend invoice_status enum to include draft
DO $$ BEGIN
  ALTER TYPE invoice_status ADD VALUE IF NOT EXISTS 'draft';
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- ============================================================================
-- STEP 2: Add new fields to existing tables
-- ============================================================================

-- Add fields to invoices table
ALTER TABLE invoices 
  ADD COLUMN IF NOT EXISTS project_name TEXT,
  ADD COLUMN IF NOT EXISTS purchasing_number TEXT,
  ADD COLUMN IF NOT EXISTS billing_period_from DATE,
  ADD COLUMN IF NOT EXISTS billing_period_to DATE;

-- Add fields to timesheet_line_items table (already renamed from invoice_line_items)
ALTER TABLE timesheet_line_items
  ADD COLUMN IF NOT EXISTS line_item_id TEXT,
  ADD COLUMN IF NOT EXISTS entry_date DATE,
  ADD COLUMN IF NOT EXISTS version_number INTEGER DEFAULT 1,
  ADD COLUMN IF NOT EXISTS line_hash TEXT,
  ADD COLUMN IF NOT EXISTS ai_confidence_score NUMERIC(5,2),
  ADD COLUMN IF NOT EXISTS ai_predicted_reasons JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS ai_analysis_id UUID,
  ADD COLUMN IF NOT EXISTS rejection_reason_id UUID,
  ADD COLUMN IF NOT EXISTS rejection_comments TEXT;

-- Rename and add fields to mandate_work_packages
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'mandate_work_packages' 
    AND column_name = 'wip_total_billed'
  ) THEN
    ALTER TABLE mandate_work_packages RENAME COLUMN wip_total_billed TO wip_total;
  END IF;
END $$;

ALTER TABLE mandate_work_packages
  ADD COLUMN IF NOT EXISTS billed_total NUMERIC(15,2) DEFAULT 0;

-- ============================================================================
-- STEP 3: Create new tables (with NOT EXISTS checks)
-- ============================================================================

-- Table: timesheet_line_items_history (for versioning)
CREATE TABLE IF NOT EXISTS timesheet_line_items_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  original_line_item_id UUID NOT NULL,
  invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  line_item_id TEXT NOT NULL,
  version_number INTEGER NOT NULL,
  timesheet_code TEXT NOT NULL,
  line_type line_type NOT NULL,
  line_amount NUMERIC(15,2) NOT NULL,
  narrative TEXT,
  hours_worked NUMERIC(8,2),
  hourly_rate NUMERIC(10,2),
  lawyer_name TEXT,
  seniority_level TEXT,
  entry_date DATE,
  billing_period TEXT,
  status line_item_status NOT NULL,
  rejection_reason_id UUID,
  rejection_comments TEXT,
  reviewer_comments TEXT,
  line_hash TEXT,
  ai_confidence_score NUMERIC(5,2),
  ai_predicted_reasons JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  archived_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Table: invoice_line_items (NEW - for summary level invoice items)
CREATE TABLE IF NOT EXISTS invoice_line_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  line_type TEXT NOT NULL CHECK (line_type IN ('fees', 'disbursements', 'travel_expenses', 'other')),
  description TEXT,
  amount NUMERIC(15,2) NOT NULL,
  tax_amount NUMERIC(15,2) DEFAULT 0,
  total_amount NUMERIC(15,2) NOT NULL,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Table: invoice_work_package_allocations
CREATE TABLE IF NOT EXISTS invoice_work_package_allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  mandate_id UUID NOT NULL REFERENCES mandates(id) ON DELETE CASCADE,
  work_package_id TEXT NOT NULL,
  timesheet_code TEXT NOT NULL,
  allocated_amount NUMERIC(15,2) NOT NULL,
  allocated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  allocated_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Table: invoice_rejection_reports
CREATE TABLE IF NOT EXISTS invoice_rejection_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  report_type TEXT NOT NULL CHECK (report_type IN ('rejection', 'comparison', 'analysis')),
  file_url TEXT NOT NULL,
  file_name TEXT NOT NULL,
  generated_by UUID REFERENCES auth.users(id),
  generated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  email_sent_at TIMESTAMP WITH TIME ZONE,
  email_recipients TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Table: ai_review_configuration
CREATE TABLE IF NOT EXISTS ai_review_configuration (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  check_name TEXT NOT NULL,
  enabled BOOLEAN DEFAULT true,
  confidence_threshold NUMERIC(5,2) DEFAULT 0.70,
  auto_action TEXT CHECK (auto_action IN ('flag', 'reject', 'approve', 'none')),
  severity TEXT CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  custom_rules JSONB DEFAULT '{}'::jsonb,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(organization_id, check_name)
);

-- ============================================================================
-- STEP 4: Create indexes for performance
-- ============================================================================

-- Indexes on timesheet_line_items
CREATE INDEX IF NOT EXISTS idx_timesheet_line_items_invoice_id ON timesheet_line_items(invoice_id);
CREATE INDEX IF NOT EXISTS idx_timesheet_line_items_line_item_id ON timesheet_line_items(line_item_id);
CREATE INDEX IF NOT EXISTS idx_timesheet_line_items_timesheet_code ON timesheet_line_items(timesheet_code);
CREATE INDEX IF NOT EXISTS idx_timesheet_line_items_status ON timesheet_line_items(status);
CREATE INDEX IF NOT EXISTS idx_timesheet_line_items_entry_date ON timesheet_line_items(entry_date);

-- Indexes on timesheet_line_items_history
CREATE INDEX IF NOT EXISTS idx_timesheet_history_original_id ON timesheet_line_items_history(original_line_item_id);
CREATE INDEX IF NOT EXISTS idx_timesheet_history_invoice_id ON timesheet_line_items_history(invoice_id);
CREATE INDEX IF NOT EXISTS idx_timesheet_history_version ON timesheet_line_items_history(version_number);

-- Indexes on invoice_line_items
CREATE INDEX IF NOT EXISTS idx_invoice_line_items_invoice_id ON invoice_line_items(invoice_id);

-- Indexes on invoice_work_package_allocations
CREATE INDEX IF NOT EXISTS idx_allocations_invoice_id ON invoice_work_package_allocations(invoice_id);
CREATE INDEX IF NOT EXISTS idx_allocations_mandate_id ON invoice_work_package_allocations(mandate_id);
CREATE INDEX IF NOT EXISTS idx_allocations_timesheet_code ON invoice_work_package_allocations(timesheet_code);

-- Indexes on invoice_rejection_reports
CREATE INDEX IF NOT EXISTS idx_rejection_reports_invoice_id ON invoice_rejection_reports(invoice_id);

-- Indexes on ai_review_configuration
CREATE INDEX IF NOT EXISTS idx_ai_config_org_id ON ai_review_configuration(organization_id);

-- ============================================================================
-- STEP 5: Add RLS policies
-- ============================================================================

-- Enable RLS on new tables
ALTER TABLE timesheet_line_items_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_line_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_work_package_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_rejection_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_review_configuration ENABLE ROW LEVEL SECURITY;

-- RLS Policies for timesheet_line_items_history
DROP POLICY IF EXISTS "Users can view history for their mandate invoices" ON timesheet_line_items_history;
CREATE POLICY "Users can view history for their mandate invoices"
  ON timesheet_line_items_history FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM invoices i
      JOIN mandates m ON m.id = i.mandate_id
      WHERE i.id = timesheet_line_items_history.invoice_id
        AND (m.owner_id = auth.uid() OR is_member_of_mandate(m.id, auth.uid()))
    )
  );

-- RLS Policies for invoice_line_items (summary)
DROP POLICY IF EXISTS "Users can view invoice line items for their mandates" ON invoice_line_items;
CREATE POLICY "Users can view invoice line items for their mandates"
  ON invoice_line_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM invoices i
      JOIN mandates m ON m.id = i.mandate_id
      WHERE i.id = invoice_line_items.invoice_id
        AND (m.owner_id = auth.uid() OR is_member_of_mandate(m.id, auth.uid()))
    )
  );

DROP POLICY IF EXISTS "Users can create invoice line items for their mandates" ON invoice_line_items;
CREATE POLICY "Users can create invoice line items for their mandates"
  ON invoice_line_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM invoices i
      JOIN mandates m ON m.id = i.mandate_id
      WHERE i.id = invoice_line_items.invoice_id
        AND (m.owner_id = auth.uid() OR is_member_of_mandate(m.id, auth.uid()))
    )
  );

DROP POLICY IF EXISTS "Users can update invoice line items for their mandates" ON invoice_line_items;
CREATE POLICY "Users can update invoice line items for their mandates"
  ON invoice_line_items FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM invoices i
      JOIN mandates m ON m.id = i.mandate_id
      WHERE i.id = invoice_line_items.invoice_id
        AND (m.owner_id = auth.uid() OR is_member_of_mandate(m.id, auth.uid()))
    )
  );

-- RLS Policies for invoice_work_package_allocations
DROP POLICY IF EXISTS "Users can view allocations for their mandates" ON invoice_work_package_allocations;
CREATE POLICY "Users can view allocations for their mandates"
  ON invoice_work_package_allocations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM mandates m
      WHERE m.id = invoice_work_package_allocations.mandate_id
        AND (m.owner_id = auth.uid() OR is_member_of_mandate(m.id, auth.uid()))
    )
  );

DROP POLICY IF EXISTS "Users can create allocations for their mandates" ON invoice_work_package_allocations;
CREATE POLICY "Users can create allocations for their mandates"
  ON invoice_work_package_allocations FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM mandates m
      WHERE m.id = invoice_work_package_allocations.mandate_id
        AND (m.owner_id = auth.uid() OR is_member_of_mandate(m.id, auth.uid()))
    )
  );

-- RLS Policies for invoice_rejection_reports
DROP POLICY IF EXISTS "Users can view rejection reports for their mandate invoices" ON invoice_rejection_reports;
CREATE POLICY "Users can view rejection reports for their mandate invoices"
  ON invoice_rejection_reports FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM invoices i
      JOIN mandates m ON m.id = i.mandate_id
      WHERE i.id = invoice_rejection_reports.invoice_id
        AND (m.owner_id = auth.uid() OR is_member_of_mandate(m.id, auth.uid()))
    )
  );

DROP POLICY IF EXISTS "Users can create rejection reports for their mandate invoices" ON invoice_rejection_reports;
CREATE POLICY "Users can create rejection reports for their mandate invoices"
  ON invoice_rejection_reports FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM invoices i
      JOIN mandates m ON m.id = i.mandate_id
      WHERE i.id = invoice_rejection_reports.invoice_id
        AND (m.owner_id = auth.uid() OR is_member_of_mandate(m.id, auth.uid()))
    )
  );

-- RLS Policies for ai_review_configuration
DROP POLICY IF EXISTS "Organization members can view AI config" ON ai_review_configuration;
CREATE POLICY "Organization members can view AI config"
  ON ai_review_configuration FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM organization_users ou
      WHERE ou.organization_id = ai_review_configuration.organization_id
        AND ou.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Organization admins can manage AI config" ON ai_review_configuration;
CREATE POLICY "Organization admins can manage AI config"
  ON ai_review_configuration FOR ALL
  USING (
    has_org_role(auth.uid(), organization_id, 'admin'::organization_role)
  )
  WITH CHECK (
    has_org_role(auth.uid(), organization_id, 'admin'::organization_role)
  );

-- ============================================================================
-- STEP 6: Create helper function for WIP transformation
-- ============================================================================

CREATE OR REPLACE FUNCTION transform_wip_to_billed(
  _mandate_id UUID,
  _work_package_id TEXT,
  _amount NUMERIC
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE mandate_work_packages
  SET 
    wip_total = GREATEST(0, COALESCE(wip_total, 0) - _amount),
    billed_total = COALESCE(billed_total, 0) + _amount,
    updated_at = now()
  WHERE mandate_id = _mandate_id 
    AND work_package_id = _work_package_id;
END;
$$;

-- ============================================================================
-- STEP 7: Add comments for documentation
-- ============================================================================

COMMENT ON TABLE timesheet_line_items IS 'Detailed timesheet entries extracted from invoices for AI-driven review';
COMMENT ON TABLE timesheet_line_items_history IS 'Version history of timesheet line items for comparison and audit';
COMMENT ON TABLE invoice_line_items IS 'Summary-level invoice line items (fees, disbursements, etc.)';
COMMENT ON TABLE invoice_work_package_allocations IS 'Tracks which timesheet items are allocated to which work packages';
COMMENT ON TABLE invoice_rejection_reports IS 'Generated PDF reports for invoice rejections and comparisons';
COMMENT ON TABLE ai_review_configuration IS 'Configurable AI review rules and thresholds per organization';

COMMENT ON COLUMN invoices.project_name IS 'Derived from mandate.title for invoice header';
COMMENT ON COLUMN invoices.purchasing_number IS 'Purchase order or reference number';
COMMENT ON COLUMN invoices.billing_period_from IS 'Start date of billing period';
COMMENT ON COLUMN invoices.billing_period_to IS 'End date of billing period';

COMMENT ON COLUMN timesheet_line_items.line_item_id IS 'Unique identifier from CSV for line matching across versions';
COMMENT ON COLUMN timesheet_line_items.entry_date IS 'Date of service/work performed';
COMMENT ON COLUMN timesheet_line_items.version_number IS 'Version number for resubmissions';
COMMENT ON COLUMN timesheet_line_items.line_hash IS 'Hash of all fields for quick change detection';
COMMENT ON COLUMN timesheet_line_items.ai_confidence_score IS 'AI confidence in analysis (0-100)';
COMMENT ON COLUMN timesheet_line_items.ai_predicted_reasons IS 'Array of AI-detected issues';

COMMENT ON COLUMN mandate_work_packages.wip_total IS 'Work In Progress total (pre-approval)';
COMMENT ON COLUMN mandate_work_packages.billed_total IS 'Fully approved and billed amount';

COMMENT ON FUNCTION transform_wip_to_billed IS 'Converts WIP to billed upon 100% approval of timesheet items';