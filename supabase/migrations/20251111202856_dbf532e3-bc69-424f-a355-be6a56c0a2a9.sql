-- Create invoice line item analysis table
CREATE TABLE IF NOT EXISTS invoice_line_item_analysis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  line_item_id uuid NOT NULL REFERENCES invoice_line_items(id) ON DELETE CASCADE,
  invoice_id uuid NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  
  -- Rule-based flags
  has_duplicate boolean DEFAULT false,
  duplicate_of_line_item_id uuid REFERENCES invoice_line_items(id),
  exceeds_rate_cap boolean DEFAULT false,
  rate_cap_amount numeric,
  actual_rate numeric,
  missing_required_fields text[],
  billing_period_violation boolean DEFAULT false,
  excessive_hours boolean DEFAULT false,
  hours_threshold numeric,
  
  -- AI analysis results (to be populated in Phase 2)
  narrative_quality_score integer,
  narrative_issues text[],
  authorization_status text, -- AUTHORIZED | NOT_AUTHORIZED | UNCLEAR
  authorization_reasoning text,
  suggested_work_package_code text,
  work_package_mismatch_reason text,
  anomaly_detected boolean DEFAULT false,
  anomaly_description text,
  
  -- Risk scoring
  risk_score integer DEFAULT 0, -- 0-100
  recommended_action text, -- auto_approve | review | auto_reject
  ai_reasoning text,
  
  -- Metadata
  analyzed_at timestamp with time zone DEFAULT now(),
  analyzed_by uuid REFERENCES auth.users(id),
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Create indexes
CREATE INDEX idx_line_item_analysis_line_item ON invoice_line_item_analysis(line_item_id);
CREATE INDEX idx_line_item_analysis_invoice ON invoice_line_item_analysis(invoice_id);
CREATE INDEX idx_line_item_analysis_risk_score ON invoice_line_item_analysis(risk_score);
CREATE INDEX idx_line_item_analysis_recommended_action ON invoice_line_item_analysis(recommended_action);

-- Enable RLS
ALTER TABLE invoice_line_item_analysis ENABLE ROW LEVEL SECURITY;

-- Users can view analysis for invoices they have access to
CREATE POLICY "Users can view analysis for their invoices"
ON invoice_line_item_analysis FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM invoices i
    JOIN mandates m ON m.id = i.mandate_id
    WHERE i.id = invoice_line_item_analysis.invoice_id
    AND (m.owner_id = auth.uid() OR is_member_of_mandate(m.id, auth.uid()))
  )
);

-- Users can create analysis for their invoices
CREATE POLICY "Users can create analysis for their invoices"
ON invoice_line_item_analysis FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM invoices i
    JOIN mandates m ON m.id = i.mandate_id
    WHERE i.id = invoice_line_item_analysis.invoice_id
    AND (m.owner_id = auth.uid() OR is_member_of_mandate(m.id, auth.uid()))
  )
);

-- Users can update analysis for their invoices
CREATE POLICY "Users can update analysis for their invoices"
ON invoice_line_item_analysis FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM invoices i
    JOIN mandates m ON m.id = i.mandate_id
    WHERE i.id = invoice_line_item_analysis.invoice_id
    AND (m.owner_id = auth.uid() OR is_member_of_mandate(m.id, auth.uid()))
  )
);

-- Add trigger for updated_at
CREATE TRIGGER update_invoice_line_item_analysis_updated_at
BEFORE UPDATE ON invoice_line_item_analysis
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();