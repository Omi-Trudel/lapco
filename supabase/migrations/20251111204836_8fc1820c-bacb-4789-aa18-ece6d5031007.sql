-- Add AI-specific fields to invoice_line_item_analysis table for Phase 2: AI Integration

ALTER TABLE invoice_line_item_analysis
ADD COLUMN IF NOT EXISTS narrative_quality_score INTEGER CHECK (narrative_quality_score >= 1 AND narrative_quality_score <= 10),
ADD COLUMN IF NOT EXISTS narrative_issues JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS authorization_status TEXT CHECK (authorization_status IN ('AUTHORIZED', 'NOT_AUTHORIZED', 'UNCLEAR')),
ADD COLUMN IF NOT EXISTS authorization_reasoning TEXT,
ADD COLUMN IF NOT EXISTS suggested_work_package TEXT,
ADD COLUMN IF NOT EXISTS allocation_reasoning TEXT,
ADD COLUMN IF NOT EXISTS anomaly_detected BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS anomaly_description TEXT,
ADD COLUMN IF NOT EXISTS ai_confidence NUMERIC(3,2) CHECK (ai_confidence >= 0 AND ai_confidence <= 1),
ADD COLUMN IF NOT EXISTS ai_reasoning TEXT;

-- Add index for filtering by AI analysis results
CREATE INDEX IF NOT EXISTS idx_invoice_analysis_ai_results 
ON invoice_line_item_analysis(narrative_quality_score, authorization_status, anomaly_detected);

-- Add comment for documentation
COMMENT ON COLUMN invoice_line_item_analysis.narrative_quality_score IS 'AI-generated quality score for narrative (1-10 scale)';
COMMENT ON COLUMN invoice_line_item_analysis.narrative_issues IS 'Array of specific issues found in the narrative';
COMMENT ON COLUMN invoice_line_item_analysis.authorization_status IS 'Whether work is authorized by scope definition';
COMMENT ON COLUMN invoice_line_item_analysis.authorization_reasoning IS 'AI explanation of authorization decision';
COMMENT ON COLUMN invoice_line_item_analysis.suggested_work_package IS 'Suggested correct timesheet code if allocation is wrong';
COMMENT ON COLUMN invoice_line_item_analysis.allocation_reasoning IS 'AI explanation of allocation assessment';
COMMENT ON COLUMN invoice_line_item_analysis.anomaly_detected IS 'Whether AI detected unusual patterns';
COMMENT ON COLUMN invoice_line_item_analysis.anomaly_description IS 'Description of detected anomaly';
COMMENT ON COLUMN invoice_line_item_analysis.ai_confidence IS 'Overall AI confidence score (0-1)';
COMMENT ON COLUMN invoice_line_item_analysis.ai_reasoning IS 'Consolidated AI reasoning for risk assessment';