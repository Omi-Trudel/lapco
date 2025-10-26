-- Phase 1: Supplier Relationship Management (SRM) - Database Schema

-- Create enums for assessment system
CREATE TYPE assessment_type AS ENUM ('post_matter', 'quarterly', 'annual', 'ad_hoc');
CREATE TYPE assessment_status AS ENUM ('draft', 'internal_review', 'shared_with_supplier', 'supplier_feedback_received', 'finalized');
CREATE TYPE supplier_risk_rating AS ENUM ('low', 'medium', 'high');
CREATE TYPE kpi_period_type AS ENUM ('quarterly', 'annual', 'ytd');
CREATE TYPE timeline_event_type AS ENUM ('first_contact', 'first_rfp', 'first_matter', 'assessment', 'annual_review', 'contract_signed', 'issue_escalation', 'achievement', 'note');
CREATE TYPE event_visibility AS ENUM ('internal', 'shared_with_supplier');
CREATE TYPE document_type AS ENUM ('contract', 'insurance', 'assessment_report', 'annual_review', 'rate_card', 'case_study', 'presentation', 'other');

-- Table: supplier_assessments
CREATE TABLE supplier_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  anbieter_id UUID NOT NULL REFERENCES anbieter(id) ON DELETE CASCADE,
  mandate_id UUID REFERENCES mandates(id) ON DELETE SET NULL,
  rfp_id UUID REFERENCES rfps(id) ON DELETE SET NULL,
  assessment_type assessment_type NOT NULL,
  assessment_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  status assessment_status NOT NULL DEFAULT 'draft',
  overall_rating NUMERIC(2,1) CHECK (overall_rating >= 1 AND overall_rating <= 5),
  would_rehire BOOLEAN,
  created_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  scheduled_review_date TIMESTAMP WITH TIME ZONE,
  review_meeting_completed BOOLEAN DEFAULT false,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE
);

CREATE INDEX idx_supplier_assessments_anbieter ON supplier_assessments(anbieter_id);
CREATE INDEX idx_supplier_assessments_mandate ON supplier_assessments(mandate_id);
CREATE INDEX idx_supplier_assessments_org ON supplier_assessments(organization_id);
CREATE INDEX idx_supplier_assessments_status ON supplier_assessments(status);

-- Table: assessment_criteria_scores
CREATE TABLE assessment_criteria_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES supplier_assessments(id) ON DELETE CASCADE,
  criteria_id UUID NOT NULL REFERENCES rating_criteria(id) ON DELETE CASCADE,
  score NUMERIC(2,1) NOT NULL CHECK (score >= 1 AND score <= 5),
  comment TEXT,
  examples TEXT,
  improvement_areas TEXT,
  created_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(assessment_id, criteria_id)
);

CREATE INDEX idx_assessment_criteria_scores_assessment ON assessment_criteria_scores(assessment_id);

-- Table: supplier_feedback
CREATE TABLE supplier_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES supplier_assessments(id) ON DELETE CASCADE,
  anbieter_id UUID NOT NULL REFERENCES anbieter(id) ON DELETE CASCADE,
  submitted_by_external_user_id UUID REFERENCES external_users(id) ON DELETE SET NULL,
  rating_of_buyer NUMERIC(2,1) CHECK (rating_of_buyer >= 1 AND rating_of_buyer <= 5),
  communication_rating NUMERIC(2,1) CHECK (communication_rating >= 1 AND communication_rating <= 5),
  clarity_of_instructions NUMERIC(2,1) CHECK (clarity_of_instructions >= 1 AND clarity_of_instructions <= 5),
  payment_timeliness NUMERIC(2,1) CHECK (payment_timeliness >= 1 AND payment_timeliness <= 5),
  collaboration_effectiveness NUMERIC(2,1) CHECK (collaboration_effectiveness >= 1 AND collaboration_effectiveness <= 5),
  general_feedback TEXT,
  suggestions_for_improvement TEXT,
  willingness_to_work_again BOOLEAN,
  submitted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_supplier_feedback_assessment ON supplier_feedback(assessment_id);
CREATE INDEX idx_supplier_feedback_anbieter ON supplier_feedback(anbieter_id);

-- Table: annual_review_meetings
CREATE TABLE annual_review_meetings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  anbieter_id UUID NOT NULL REFERENCES anbieter(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  meeting_date TIMESTAMP WITH TIME ZONE NOT NULL,
  attendees_buyer JSONB DEFAULT '[]'::jsonb,
  attendees_supplier JSONB DEFAULT '[]'::jsonb,
  agenda_items JSONB DEFAULT '[]'::jsonb,
  performance_summary TEXT,
  key_achievements TEXT,
  challenges_discussed TEXT,
  action_items JSONB DEFAULT '[]'::jsonb,
  future_collaboration_plans TEXT,
  budget_forecast JSONB,
  strategic_alignment TEXT,
  meeting_notes TEXT,
  documents_shared JSONB DEFAULT '[]'::jsonb,
  next_review_date TIMESTAMP WITH TIME ZONE,
  created_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_annual_review_meetings_anbieter ON annual_review_meetings(anbieter_id);
CREATE INDEX idx_annual_review_meetings_org ON annual_review_meetings(organization_id);
CREATE INDEX idx_annual_review_meetings_date ON annual_review_meetings(meeting_date);

-- Table: supplier_kpis
CREATE TABLE supplier_kpis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  anbieter_id UUID NOT NULL REFERENCES anbieter(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  kpi_type kpi_period_type NOT NULL,
  total_matters_assigned INTEGER DEFAULT 0,
  matters_completed_on_time INTEGER DEFAULT 0,
  average_satisfaction_score NUMERIC(2,1),
  budget_adherence_percentage NUMERIC(5,2),
  total_spend NUMERIC(12,2) DEFAULT 0,
  cost_savings_achieved NUMERIC(12,2) DEFAULT 0,
  response_time_avg_hours NUMERIC(8,2),
  issues_escalated INTEGER DEFAULT 0,
  issues_resolved INTEGER DEFAULT 0,
  innovation_suggestions INTEGER DEFAULT 0,
  calculated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_supplier_kpis_anbieter ON supplier_kpis(anbieter_id);
CREATE INDEX idx_supplier_kpis_org ON supplier_kpis(organization_id);
CREATE INDEX idx_supplier_kpis_period ON supplier_kpis(period_start, period_end);

-- Table: supplier_relationship_timeline
CREATE TABLE supplier_relationship_timeline (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  anbieter_id UUID NOT NULL REFERENCES anbieter(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  event_type timeline_event_type NOT NULL,
  event_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  title TEXT NOT NULL,
  description TEXT,
  related_mandate_id UUID REFERENCES mandates(id) ON DELETE SET NULL,
  related_rfp_id UUID REFERENCES rfps(id) ON DELETE SET NULL,
  related_assessment_id UUID REFERENCES supplier_assessments(id) ON DELETE SET NULL,
  created_by UUID NOT NULL REFERENCES auth.users(id),
  visibility event_visibility NOT NULL DEFAULT 'internal',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_supplier_timeline_anbieter ON supplier_relationship_timeline(anbieter_id);
CREATE INDEX idx_supplier_timeline_org ON supplier_relationship_timeline(organization_id);
CREATE INDEX idx_supplier_timeline_date ON supplier_relationship_timeline(event_date DESC);

-- Table: supplier_documents
CREATE TABLE supplier_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  anbieter_id UUID NOT NULL REFERENCES anbieter(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  document_type document_type NOT NULL,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size BIGINT,
  mime_type TEXT,
  description TEXT,
  uploaded_by UUID NOT NULL REFERENCES auth.users(id),
  uploaded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expiry_date DATE,
  is_confidential BOOLEAN DEFAULT false,
  tags JSONB DEFAULT '[]'::jsonb,
  version_number INTEGER DEFAULT 1,
  replaced_document_id UUID REFERENCES supplier_documents(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_supplier_documents_anbieter ON supplier_documents(anbieter_id);
CREATE INDEX idx_supplier_documents_org ON supplier_documents(organization_id);
CREATE INDEX idx_supplier_documents_type ON supplier_documents(document_type);
CREATE INDEX idx_supplier_documents_expiry ON supplier_documents(expiry_date) WHERE expiry_date IS NOT NULL;

-- Update anbieter table with new fields
ALTER TABLE anbieter ADD COLUMN IF NOT EXISTS preferred_supplier BOOLEAN DEFAULT false;
ALTER TABLE anbieter ADD COLUMN IF NOT EXISTS risk_rating supplier_risk_rating DEFAULT 'low';
ALTER TABLE anbieter ADD COLUMN IF NOT EXISTS contract_end_date DATE;
ALTER TABLE anbieter ADD COLUMN IF NOT EXISTS next_review_due DATE;
ALTER TABLE anbieter ADD COLUMN IF NOT EXISTS relationship_owner_user_id UUID REFERENCES auth.users(id);
ALTER TABLE anbieter ADD COLUMN IF NOT EXISTS notes_internal TEXT;
ALTER TABLE anbieter ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN DEFAULT false;
ALTER TABLE anbieter ADD COLUMN IF NOT EXISTS onboarding_date DATE;

-- Update bewertungen table with assessment linking
ALTER TABLE bewertungen ADD COLUMN IF NOT EXISTS assessment_id UUID REFERENCES supplier_assessments(id) ON DELETE SET NULL;
ALTER TABLE bewertungen ADD COLUMN IF NOT EXISTS matter_id UUID REFERENCES mandates(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_bewertungen_assessment ON bewertungen(assessment_id);
CREATE INDEX IF NOT EXISTS idx_bewertungen_matter ON bewertungen(matter_id);

-- Enable RLS on all new tables
ALTER TABLE supplier_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_criteria_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE supplier_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE annual_review_meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE supplier_kpis ENABLE ROW LEVEL SECURITY;
ALTER TABLE supplier_relationship_timeline ENABLE ROW LEVEL SECURITY;
ALTER TABLE supplier_documents ENABLE ROW LEVEL SECURITY;

-- RLS Policies for supplier_assessments
CREATE POLICY "Organization members can view assessments"
  ON supplier_assessments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM organization_users ou
      WHERE ou.organization_id = supplier_assessments.organization_id
      AND ou.user_id = auth.uid()
    )
  );

CREATE POLICY "Organization members can create assessments"
  ON supplier_assessments FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM organization_users ou
      WHERE ou.organization_id = supplier_assessments.organization_id
      AND ou.user_id = auth.uid()
    )
  );

CREATE POLICY "Assessment creators and org admins can update"
  ON supplier_assessments FOR UPDATE
  USING (
    created_by = auth.uid() OR
    has_org_role(auth.uid(), organization_id, 'admin'::organization_role)
  );

CREATE POLICY "Org admins can delete assessments"
  ON supplier_assessments FOR DELETE
  USING (has_org_role(auth.uid(), organization_id, 'admin'::organization_role));

-- RLS Policies for assessment_criteria_scores
CREATE POLICY "Users can view scores for visible assessments"
  ON assessment_criteria_scores FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM supplier_assessments sa
      JOIN organization_users ou ON ou.organization_id = sa.organization_id
      WHERE sa.id = assessment_criteria_scores.assessment_id
      AND ou.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can manage scores for their assessments"
  ON assessment_criteria_scores FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM supplier_assessments sa
      WHERE sa.id = assessment_criteria_scores.assessment_id
      AND sa.created_by = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM supplier_assessments sa
      WHERE sa.id = assessment_criteria_scores.assessment_id
      AND sa.created_by = auth.uid()
    )
  );

-- RLS Policies for supplier_feedback
CREATE POLICY "Organization members can view feedback"
  ON supplier_feedback FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM supplier_assessments sa
      JOIN organization_users ou ON ou.organization_id = sa.organization_id
      WHERE sa.id = supplier_feedback.assessment_id
      AND ou.user_id = auth.uid()
    )
  );

CREATE POLICY "External users can submit feedback"
  ON supplier_feedback FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM external_user_anbieter eua
      JOIN external_users eu ON eu.id = eua.external_user_id
      WHERE eua.anbieter_id = supplier_feedback.anbieter_id
      AND eu.user_id = auth.uid()
    )
  );

CREATE POLICY "External users can update their feedback"
  ON supplier_feedback FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM external_users eu
      WHERE eu.id = supplier_feedback.submitted_by_external_user_id
      AND eu.user_id = auth.uid()
    )
  );

-- RLS Policies for annual_review_meetings
CREATE POLICY "Organization members can view review meetings"
  ON annual_review_meetings FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM organization_users ou
      WHERE ou.organization_id = annual_review_meetings.organization_id
      AND ou.user_id = auth.uid()
    )
  );

CREATE POLICY "Organization members can create review meetings"
  ON annual_review_meetings FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM organization_users ou
      WHERE ou.organization_id = annual_review_meetings.organization_id
      AND ou.user_id = auth.uid()
    )
  );

CREATE POLICY "Meeting creators and org admins can update meetings"
  ON annual_review_meetings FOR UPDATE
  USING (
    created_by = auth.uid() OR
    has_org_role(auth.uid(), organization_id, 'admin'::organization_role)
  );

CREATE POLICY "Org admins can delete review meetings"
  ON annual_review_meetings FOR DELETE
  USING (has_org_role(auth.uid(), organization_id, 'admin'::organization_role));

-- RLS Policies for supplier_kpis
CREATE POLICY "Organization members can view KPIs"
  ON supplier_kpis FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM organization_users ou
      WHERE ou.organization_id = supplier_kpis.organization_id
      AND ou.user_id = auth.uid()
    )
  );

CREATE POLICY "Organization members can manage KPIs"
  ON supplier_kpis FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM organization_users ou
      WHERE ou.organization_id = supplier_kpis.organization_id
      AND ou.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM organization_users ou
      WHERE ou.organization_id = supplier_kpis.organization_id
      AND ou.user_id = auth.uid()
    )
  );

-- RLS Policies for supplier_relationship_timeline
CREATE POLICY "Organization members can view timeline"
  ON supplier_relationship_timeline FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM organization_users ou
      WHERE ou.organization_id = supplier_relationship_timeline.organization_id
      AND ou.user_id = auth.uid()
    )
  );

CREATE POLICY "External users can view shared timeline events"
  ON supplier_relationship_timeline FOR SELECT
  USING (
    visibility = 'shared_with_supplier' AND
    EXISTS (
      SELECT 1 FROM external_user_anbieter eua
      JOIN external_users eu ON eu.id = eua.external_user_id
      WHERE eua.anbieter_id = supplier_relationship_timeline.anbieter_id
      AND eu.user_id = auth.uid()
    )
  );

CREATE POLICY "Organization members can create timeline events"
  ON supplier_relationship_timeline FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM organization_users ou
      WHERE ou.organization_id = supplier_relationship_timeline.organization_id
      AND ou.user_id = auth.uid()
    )
  );

CREATE POLICY "Event creators and org admins can update events"
  ON supplier_relationship_timeline FOR UPDATE
  USING (
    created_by = auth.uid() OR
    has_org_role(auth.uid(), organization_id, 'admin'::organization_role)
  );

CREATE POLICY "Org admins can delete timeline events"
  ON supplier_relationship_timeline FOR DELETE
  USING (has_org_role(auth.uid(), organization_id, 'admin'::organization_role));

-- RLS Policies for supplier_documents
CREATE POLICY "Organization members can view documents"
  ON supplier_documents FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM organization_users ou
      WHERE ou.organization_id = supplier_documents.organization_id
      AND ou.user_id = auth.uid()
    )
  );

CREATE POLICY "External users can view non-confidential documents"
  ON supplier_documents FOR SELECT
  USING (
    is_confidential = false AND
    EXISTS (
      SELECT 1 FROM external_user_anbieter eua
      JOIN external_users eu ON eu.id = eua.external_user_id
      WHERE eua.anbieter_id = supplier_documents.anbieter_id
      AND eu.user_id = auth.uid()
    )
  );

CREATE POLICY "Organization members can upload documents"
  ON supplier_documents FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM organization_users ou
      WHERE ou.organization_id = supplier_documents.organization_id
      AND ou.user_id = auth.uid()
    )
  );

CREATE POLICY "Document uploaders and org admins can update"
  ON supplier_documents FOR UPDATE
  USING (
    uploaded_by = auth.uid() OR
    has_org_role(auth.uid(), organization_id, 'admin'::organization_role)
  );

CREATE POLICY "Org admins can delete documents"
  ON supplier_documents FOR DELETE
  USING (has_org_role(auth.uid(), organization_id, 'admin'::organization_role));

-- Create updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_supplier_assessments_updated_at
  BEFORE UPDATE ON supplier_assessments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_annual_review_meetings_updated_at
  BEFORE UPDATE ON annual_review_meetings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();