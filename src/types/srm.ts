/**
 * Supplier Relationship Management (SRM) Type Definitions
 * Corresponds to the Phase 1 database schema
 */

export type AssessmentType = 'post_matter' | 'quarterly' | 'annual' | 'ad_hoc';
export type AssessmentStatus = 'draft' | 'internal_review' | 'shared_with_supplier' | 'supplier_feedback_received' | 'finalized';
export type SupplierRiskRating = 'low' | 'medium' | 'high';
export type KpiPeriodType = 'quarterly' | 'annual' | 'ytd';
export type TimelineEventType = 'first_contact' | 'first_rfp' | 'first_matter' | 'assessment' | 'annual_review' | 'contract_signed' | 'issue_escalation' | 'achievement' | 'note';
export type EventVisibility = 'internal' | 'shared_with_supplier';
export type DocumentType = 'contract' | 'insurance' | 'assessment_report' | 'annual_review' | 'rate_card' | 'case_study' | 'presentation' | 'other';

export interface SupplierAssessment {
  id: string;
  anbieter_id: string;
  mandate_id: string | null;
  rfp_id: string | null;
  assessment_type: AssessmentType;
  assessment_date: string;
  status: AssessmentStatus;
  overall_rating: number | null;
  would_rehire: boolean | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  scheduled_review_date: string | null;
  review_meeting_completed: boolean;
  organization_id: string;
}

export interface AssessmentCriteriaScore {
  id: string;
  assessment_id: string;
  criteria_id: string;
  score: number;
  comment: string | null;
  examples: string | null;
  improvement_areas: string | null;
  created_by: string;
  created_at: string;
}

export interface SupplierFeedback {
  id: string;
  assessment_id: string;
  anbieter_id: string;
  submitted_by_external_user_id: string | null;
  rating_of_buyer: number | null;
  communication_rating: number | null;
  clarity_of_instructions: number | null;
  payment_timeliness: number | null;
  collaboration_effectiveness: number | null;
  general_feedback: string | null;
  suggestions_for_improvement: string | null;
  willingness_to_work_again: boolean | null;
  submitted_at: string;
  created_at: string;
}

export interface AttendeeInfo {
  id?: string;
  name: string;
  title?: string;
  email?: string;
}

export interface ActionItem {
  id: string;
  item: string;
  owner: string;
  owner_type: 'buyer' | 'supplier';
  due_date: string;
  status: 'todo' | 'in_progress' | 'completed' | 'overdue';
  completed_at?: string;
  notes?: string;
}

export interface BudgetForecast {
  year: number;
  estimated_spend: number;
  matters_planned: number;
  currency: string;
}

export interface SharedDocument {
  name: string;
  url: string;
  uploaded_at: string;
  type?: string;
}

export interface AnnualReviewMeeting {
  id: string;
  anbieter_id: string;
  organization_id: string;
  meeting_date: string;
  attendees_buyer: AttendeeInfo[];
  attendees_supplier: AttendeeInfo[];
  agenda_items: string[];
  performance_summary: string | null;
  key_achievements: string | null;
  challenges_discussed: string | null;
  action_items: ActionItem[];
  future_collaboration_plans: string | null;
  budget_forecast: BudgetForecast | null;
  strategic_alignment: string | null;
  meeting_notes: string | null;
  documents_shared: SharedDocument[];
  next_review_date: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface SupplierKPI {
  id: string;
  anbieter_id: string;
  organization_id: string;
  period_start: string;
  period_end: string;
  kpi_type: KpiPeriodType;
  total_matters_assigned: number;
  matters_completed_on_time: number;
  average_satisfaction_score: number | null;
  budget_adherence_percentage: number | null;
  total_spend: number;
  cost_savings_achieved: number;
  response_time_avg_hours: number | null;
  issues_escalated: number;
  issues_resolved: number;
  innovation_suggestions: number;
  calculated_at: string;
  created_at: string;
}

export interface SupplierTimelineEvent {
  id: string;
  anbieter_id: string;
  organization_id: string;
  event_type: TimelineEventType;
  event_date: string;
  title: string;
  description: string | null;
  related_mandate_id: string | null;
  related_rfp_id: string | null;
  related_assessment_id: string | null;
  created_by: string;
  visibility: EventVisibility;
  created_at: string;
}

export interface SupplierDocument {
  id: string;
  anbieter_id: string;
  organization_id: string;
  document_type: DocumentType;
  file_name: string;
  file_url: string;
  file_size: number | null;
  mime_type: string | null;
  description: string | null;
  uploaded_by: string;
  uploaded_at: string;
  expiry_date: string | null;
  is_confidential: boolean;
  tags: string[];
  version_number: number;
  replaced_document_id: string | null;
  created_at: string;
}

// Extended Anbieter type with new SRM fields
export interface AnbieterWithSRM {
  id: string;
  name: string;
  logo_url: string | null;
  description: string | null;
  size_desc: string | null;
  category: string | null;
  specialties: any;
  afa_rate: number | null;
  mandate_count: number | null;
  preferred_supplier: boolean;
  risk_rating: SupplierRiskRating;
  contract_end_date: string | null;
  next_review_due: string | null;
  relationship_owner_user_id: string | null;
  notes_internal: string | null;
  onboarding_completed: boolean;
  onboarding_date: string | null;
  created_at: string;
  updated_at: string;
}

// Assessment with related data
export interface AssessmentWithDetails extends SupplierAssessment {
  criteria_scores?: AssessmentCriteriaScore[];
  supplier_feedback?: SupplierFeedback;
  mandate_title?: string;
  anbieter_name?: string;
}

// Form data types
export interface CreateAssessmentData {
  anbieter_id: string;
  mandate_id?: string;
  rfp_id?: string;
  assessment_type: AssessmentType;
  assessment_date?: string;
  organization_id: string;
}

export interface UpdateAssessmentData {
  overall_rating?: number;
  would_rehire?: boolean;
  status?: AssessmentStatus;
  scheduled_review_date?: string;
  review_meeting_completed?: boolean;
}

export interface CreateCriteriaScoreData {
  assessment_id: string;
  criteria_id: string;
  score: number;
  comment?: string;
  examples?: string;
  improvement_areas?: string;
}

export interface SubmitSupplierFeedbackData {
  assessment_id: string;
  anbieter_id: string;
  rating_of_buyer?: number;
  communication_rating?: number;
  clarity_of_instructions?: number;
  payment_timeliness?: number;
  collaboration_effectiveness?: number;
  general_feedback?: string;
  suggestions_for_improvement?: string;
  willingness_to_work_again?: boolean;
}

export interface CreateAnnualReviewData {
  anbieter_id: string;
  organization_id: string;
  meeting_date: string;
  attendees_buyer?: AttendeeInfo[];
  attendees_supplier?: AttendeeInfo[];
}

export interface CreateTimelineEventData {
  anbieter_id: string;
  organization_id: string;
  event_type: TimelineEventType;
  event_date?: string;
  title: string;
  description?: string;
  related_mandate_id?: string;
  related_rfp_id?: string;
  related_assessment_id?: string;
  visibility?: EventVisibility;
}

export interface UploadDocumentData {
  anbieter_id: string;
  organization_id: string;
  document_type: DocumentType;
  file_name: string;
  file_url: string;
  file_size?: number;
  mime_type?: string;
  description?: string;
  expiry_date?: string;
  is_confidential?: boolean;
  tags?: string[];
}
