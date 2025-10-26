/**
 * Supplier Relationship Management (SRM) Service
 * Handles all CRUD operations for SRM features
 */

import { supabase } from '@/integrations/supabase/client';
import type {
  SupplierAssessment,
  AssessmentCriteriaScore,
  SupplierFeedback,
  AnnualReviewMeeting,
  SupplierKPI,
  SupplierTimelineEvent,
  SupplierDocument,
  CreateAssessmentData,
  UpdateAssessmentData,
  CreateCriteriaScoreData,
  SubmitSupplierFeedbackData,
  CreateAnnualReviewData,
  CreateTimelineEventData,
  UploadDocumentData,
  AssessmentWithDetails,
  DocumentType
} from '@/types/srm';

export class SRMService {
  // ==================== ASSESSMENTS ====================
  
  static async createAssessment(data: CreateAssessmentData): Promise<SupplierAssessment> {
    const { data: assessment, error } = await supabase
      .from('supplier_assessments')
      .insert({
        ...data,
        assessment_date: data.assessment_date || new Date().toISOString(),
        created_by: (await supabase.auth.getUser()).data.user?.id
      })
      .select()
      .single();

    if (error) throw error;
    return assessment;
  }

  static async getAssessment(id: string): Promise<AssessmentWithDetails | null> {
    const { data: assessment, error } = await supabase
      .from('supplier_assessments')
      .select(`
        *,
        criteria_scores:assessment_criteria_scores(*),
        supplier_feedback:supplier_feedback(*),
        mandate:mandates(title),
        anbieter:anbieter(name)
      `)
      .eq('id', id)
      .single();

    if (error) throw error;
    
    return {
      ...assessment,
      mandate_title: assessment.mandate?.title,
      anbieter_name: assessment.anbieter?.name,
      criteria_scores: assessment.criteria_scores,
      supplier_feedback: assessment.supplier_feedback?.[0]
    };
  }

  static async getAssessmentsByAnbieter(anbieter_id: string): Promise<SupplierAssessment[]> {
    const { data, error } = await supabase
      .from('supplier_assessments')
      .select('*')
      .eq('anbieter_id', anbieter_id)
      .order('assessment_date', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  static async updateAssessment(id: string, data: UpdateAssessmentData): Promise<SupplierAssessment> {
    const { data: assessment, error } = await supabase
      .from('supplier_assessments')
      .update(data)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return assessment;
  }

  static async deleteAssessment(id: string): Promise<void> {
    const { error } = await supabase
      .from('supplier_assessments')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // ==================== ASSESSMENT CRITERIA SCORES ====================
  
  static async createCriteriaScore(data: CreateCriteriaScoreData): Promise<AssessmentCriteriaScore> {
    const { data: score, error } = await supabase
      .from('assessment_criteria_scores')
      .insert({
        ...data,
        created_by: (await supabase.auth.getUser()).data.user?.id
      })
      .select()
      .single();

    if (error) throw error;
    return score;
  }

  static async updateCriteriaScore(id: string, data: Partial<CreateCriteriaScoreData>): Promise<AssessmentCriteriaScore> {
    const { data: score, error } = await supabase
      .from('assessment_criteria_scores')
      .update(data)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return score;
  }

  static async getCriteriaScoresByAssessment(assessment_id: string): Promise<AssessmentCriteriaScore[]> {
    const { data, error } = await supabase
      .from('assessment_criteria_scores')
      .select('*')
      .eq('assessment_id', assessment_id);

    if (error) throw error;
    return data || [];
  }

  // ==================== SUPPLIER FEEDBACK ====================
  
  static async submitSupplierFeedback(data: SubmitSupplierFeedbackData): Promise<SupplierFeedback> {
    const user = (await supabase.auth.getUser()).data.user;
    
    // Get external_user_id from external_users table
    const { data: externalUser } = await supabase
      .from('external_users')
      .select('id')
      .eq('user_id', user?.id)
      .single();

    const { data: feedback, error } = await supabase
      .from('supplier_feedback')
      .insert({
        ...data,
        submitted_by_external_user_id: externalUser?.id
      })
      .select()
      .single();

    if (error) throw error;
    return feedback;
  }

  static async getFeedbackByAssessment(assessment_id: string): Promise<SupplierFeedback | null> {
    const { data, error } = await supabase
      .from('supplier_feedback')
      .select('*')
      .eq('assessment_id', assessment_id)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  // ==================== ANNUAL REVIEWS ====================
  
  static async createAnnualReview(data: CreateAnnualReviewData): Promise<AnnualReviewMeeting> {
    const user = (await supabase.auth.getUser()).data.user;
    
    const { data: review, error } = await supabase
      .from('annual_review_meetings')
      .insert([{
        anbieter_id: data.anbieter_id,
        organization_id: data.organization_id,
        meeting_date: data.meeting_date,
        attendees_buyer: (data.attendees_buyer || []) as any,
        attendees_supplier: (data.attendees_supplier || []) as any,
        created_by: user?.id
      }] as any)
      .select()
      .single();

    if (error) throw error;
    return review as unknown as AnnualReviewMeeting;
  }

  static async getAnnualReview(id: string): Promise<AnnualReviewMeeting | null> {
    const { data, error } = await supabase
      .from('annual_review_meetings')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data as unknown as AnnualReviewMeeting;
  }

  static async getAnnualReviewsByAnbieter(anbieter_id: string): Promise<AnnualReviewMeeting[]> {
    const { data, error } = await supabase
      .from('annual_review_meetings')
      .select('*')
      .eq('anbieter_id', anbieter_id)
      .order('meeting_date', { ascending: false });

    if (error) throw error;
    return (data || []) as unknown as AnnualReviewMeeting[];
  }

  static async updateAnnualReview(id: string, data: Partial<AnnualReviewMeeting>): Promise<AnnualReviewMeeting> {
    const updateData: any = {};
    
    if (data.attendees_buyer) updateData.attendees_buyer = data.attendees_buyer;
    if (data.attendees_supplier) updateData.attendees_supplier = data.attendees_supplier;
    if (data.agenda_items) updateData.agenda_items = data.agenda_items;
    if (data.action_items) updateData.action_items = data.action_items;
    if (data.documents_shared) updateData.documents_shared = data.documents_shared;
    if (data.budget_forecast) updateData.budget_forecast = data.budget_forecast;
    if (data.performance_summary !== undefined) updateData.performance_summary = data.performance_summary;
    if (data.key_achievements !== undefined) updateData.key_achievements = data.key_achievements;
    if (data.challenges_discussed !== undefined) updateData.challenges_discussed = data.challenges_discussed;
    if (data.future_collaboration_plans !== undefined) updateData.future_collaboration_plans = data.future_collaboration_plans;
    if (data.strategic_alignment !== undefined) updateData.strategic_alignment = data.strategic_alignment;
    if (data.meeting_notes !== undefined) updateData.meeting_notes = data.meeting_notes;
    if (data.next_review_date !== undefined) updateData.next_review_date = data.next_review_date;

    const { data: review, error } = await supabase
      .from('annual_review_meetings')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return review as unknown as AnnualReviewMeeting;
  }

  // ==================== KPIs ====================
  
  static async getKPIsByAnbieter(anbieter_id: string): Promise<SupplierKPI[]> {
    const { data, error } = await supabase
      .from('supplier_kpis')
      .select('*')
      .eq('anbieter_id', anbieter_id)
      .order('period_start', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  static async getLatestKPI(anbieter_id: string): Promise<SupplierKPI | null> {
    const { data, error } = await supabase
      .from('supplier_kpis')
      .select('*')
      .eq('anbieter_id', anbieter_id)
      .order('period_end', { ascending: false })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  // ==================== TIMELINE ====================
  
  static async createTimelineEvent(data: CreateTimelineEventData): Promise<SupplierTimelineEvent> {
    const { data: event, error } = await supabase
      .from('supplier_relationship_timeline')
      .insert({
        ...data,
        event_date: data.event_date || new Date().toISOString(),
        visibility: data.visibility || 'internal',
        created_by: (await supabase.auth.getUser()).data.user?.id
      })
      .select()
      .single();

    if (error) throw error;
    return event;
  }

  static async getTimelineByAnbieter(anbieter_id: string): Promise<SupplierTimelineEvent[]> {
    const { data, error } = await supabase
      .from('supplier_relationship_timeline')
      .select('*')
      .eq('anbieter_id', anbieter_id)
      .order('event_date', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  static async updateTimelineEvent(id: string, data: Partial<CreateTimelineEventData>): Promise<SupplierTimelineEvent> {
    const { data: event, error } = await supabase
      .from('supplier_relationship_timeline')
      .update(data)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return event;
  }

  static async deleteTimelineEvent(id: string): Promise<void> {
    const { error } = await supabase
      .from('supplier_relationship_timeline')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // ==================== DOCUMENTS ====================
  
  static async uploadDocument(data: UploadDocumentData): Promise<SupplierDocument> {
    const user = (await supabase.auth.getUser()).data.user;
    
    const { data: document, error } = await supabase
      .from('supplier_documents')
      .insert({
        anbieter_id: data.anbieter_id,
        organization_id: data.organization_id,
        document_type: data.document_type,
        file_name: data.file_name,
        file_url: data.file_url,
        file_size: data.file_size,
        mime_type: data.mime_type,
        description: data.description,
        expiry_date: data.expiry_date,
        is_confidential: data.is_confidential || false,
        tags: data.tags || [],
        version_number: 1,
        uploaded_by: user?.id
      })
      .select()
      .single();

    if (error) throw error;
    return document as unknown as SupplierDocument;
  }

  static async getDocumentsByAnbieter(anbieter_id: string): Promise<SupplierDocument[]> {
    const { data, error } = await supabase
      .from('supplier_documents')
      .select('*')
      .eq('anbieter_id', anbieter_id)
      .order('uploaded_at', { ascending: false });

    if (error) throw error;
    return (data || []) as unknown as SupplierDocument[];
  }

  static async getDocumentsByType(anbieter_id: string, document_type: DocumentType): Promise<SupplierDocument[]> {
    const { data, error } = await supabase
      .from('supplier_documents')
      .select('*')
      .eq('anbieter_id', anbieter_id)
      .eq('document_type', document_type)
      .order('uploaded_at', { ascending: false });

    if (error) throw error;
    return (data || []) as unknown as SupplierDocument[];
  }

  static async updateDocument(id: string, data: Partial<UploadDocumentData>): Promise<SupplierDocument> {
    const updateData: any = {};
    
    if (data.file_name) updateData.file_name = data.file_name;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.expiry_date !== undefined) updateData.expiry_date = data.expiry_date;
    if (data.is_confidential !== undefined) updateData.is_confidential = data.is_confidential;
    if (data.tags) updateData.tags = data.tags;
    
    const { data: document, error } = await supabase
      .from('supplier_documents')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return document as unknown as SupplierDocument;
  }

  static async deleteDocument(id: string): Promise<void> {
    const { error } = await supabase
      .from('supplier_documents')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // ==================== ANALYTICS & AGGREGATES ====================
  
  static async getSupplierPerformanceStats(anbieter_id: string) {
    // Get average assessment score
    const { data: assessments } = await supabase
      .from('supplier_assessments')
      .select('overall_rating')
      .eq('anbieter_id', anbieter_id)
      .eq('status', 'finalized')
      .not('overall_rating', 'is', null);

    const avgRating = assessments && assessments.length > 0
      ? assessments.reduce((sum, a) => sum + (a.overall_rating || 0), 0) / assessments.length
      : null;

    // Get would-rehire percentage
    const { data: rehireData } = await supabase
      .from('supplier_assessments')
      .select('would_rehire')
      .eq('anbieter_id', anbieter_id)
      .eq('status', 'finalized')
      .not('would_rehire', 'is', null);

    const rehirePercentage = rehireData && rehireData.length > 0
      ? (rehireData.filter(a => a.would_rehire).length / rehireData.length) * 100
      : null;

    // Get total assessments
    const { count: totalAssessments } = await supabase
      .from('supplier_assessments')
      .select('*', { count: 'exact', head: true })
      .eq('anbieter_id', anbieter_id);

    // Get latest KPI
    const latestKPI = await this.getLatestKPI(anbieter_id);

    return {
      avgRating,
      rehirePercentage,
      totalAssessments: totalAssessments || 0,
      latestKPI
    };
  }
}
