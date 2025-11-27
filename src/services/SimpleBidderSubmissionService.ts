/**
 * Simplified SimpleBidderSubmissionService
 * Handles external bidder work package submissions with flat data storage
 * All field data is stored directly in pricing_data as flat JSON
 * 
 * Key Changes from Previous Version:
 * - Uses correct table name: external_work_package_submissions
 * - Stores all data as flat JSON in pricing_data column
 * - No complex field separation logic
 * - Proper upsert using database unique constraint
 * - Removed RPC dependency and fallback complexity
 */

import { supabase } from '@/integrations/supabase/client';

export interface SimpleBidderSubmission {
  id: string;
  work_package_id: string;
  external_user_id: string;
  rfp_invitation_id: string;
  pricing_data: Record<string, any>; // Stores all field data as flat JSON
  question_answers: Record<string, any>; // Legacy field, kept for compatibility
  status: 'draft' | 'submitted';
}

export class SimpleBidderSubmissionService {

  /**
   * Load submission data for a specific work package
   * Returns flat field data directly from pricing_data column
   */
  static async loadSubmission(
    workPackageId: string,
    externalUserId: string,
    rfpInvitationId: string
  ): Promise<{
    pricing_data: Record<string, any>;
    question_answers: Record<string, any>;
    comments: string;
    status: 'draft' | 'submitted';
  }> {
    console.log('📂 [LOAD_SUBMISSION] Loading submission:', {
      workPackageId,
      externalUserId,
      rfpInvitationId
    });

    try {
      const { data: submission, error } = await supabase
        .from('external_work_package_submissions')
        .select('*')
        .eq('work_package_id', workPackageId)
        .eq('external_user_id', externalUserId)
        .eq('rfp_invitation_id', rfpInvitationId)
        .maybeSingle();

      if (error) {
        console.error('❌ [LOAD_SUBMISSION] Error loading submission:', error);
        return { pricing_data: {}, question_answers: {}, comments: '', status: 'draft' };
      }

      if (!submission) {
        console.log('ℹ️ [LOAD_SUBMISSION] No existing submission found');
        return { pricing_data: {}, question_answers: {}, comments: '', status: 'draft' };
      }

      // Extract pricing_data and question_answers separately
      const pricing_data = typeof submission.pricing_data === 'object' && !Array.isArray(submission.pricing_data)
        ? submission.pricing_data as Record<string, any>
        : {};

      const question_answers = typeof submission.question_answers === 'object' && !Array.isArray(submission.question_answers)
        ? submission.question_answers as Record<string, any>
        : {};

      // Return separated data structures - DO NOT MERGE
      console.log('✅ [LOAD_SUBMISSION] Loaded submission:', {
        submissionId: submission.id,
        status: submission.status,
        pricingFieldCount: Object.keys(pricing_data).length,
        questionFieldCount: Object.keys(question_answers).length,
        pricing_fields: Object.keys(pricing_data),
        question_fields: Object.keys(question_answers)
      });

      // Normalize status to match application values
      // Database has 'final' but application expects 'submitted'
      // Map: 'final' -> 'submitted', everything else -> 'draft'
      const normalizedStatus = submission.status === 'final' ? 'submitted' : 'draft';

      return {
        pricing_data,
        question_answers,
        comments: '', // Comments not stored in submissions table
        status: normalizedStatus
      };
    } catch (error) {
      console.error('❌ [LOAD_SUBMISSION] Exception:', error);
      return { pricing_data: {}, question_answers: {}, comments: '', status: 'draft' };
    }
  }

  /**
   * Save submission data for a specific work package
   * Stores all field data as flat JSON in pricing_data column
   * Uses proper upsert with unique constraint
   */
  static async saveSubmission(
    workPackageId: string,
    externalUserId: string,
    rfpInvitationId: string,
    fieldData: Record<string, any>,
    status: 'draft' | 'submitted' = 'draft'
  ): Promise<{ success: boolean; error?: string }> {
    console.log('💾 [SERVICE_SAVE] Save submission called');
    console.log('💾 [SERVICE_SAVE] Work package ID:', workPackageId);
    console.log('💾 [SERVICE_SAVE] External user ID:', externalUserId);
    console.log('💾 [SERVICE_SAVE] RFP invitation ID:', rfpInvitationId);
    console.log('💾 [SERVICE_SAVE] Status:', status);
    console.log('💾 [SERVICE_SAVE] Field data received:', fieldData);
    console.log('💾 [SERVICE_SAVE] Field data keys:', Object.keys(fieldData));

    // Map application status to database status
    // Database constraint allows: 'open', 'draft', 'final'
    // Application uses: 'draft', 'submitted'
    const dbStatus = status === 'submitted' ? 'final' : status;
    console.log('💾 [SERVICE_SAVE] Status mapping:', { appStatus: status, dbStatus });

    try {
      // VALIDATION: Check data structure
      const hasPricingData = fieldData.hasOwnProperty('pricing_data');
      const hasQuestionAnswers = fieldData.hasOwnProperty('question_answers');
      
      console.log('💾 [SERVICE_SAVE] Structure validation:', {
        hasPricingData,
        hasQuestionAnswers,
        pricingDataType: typeof fieldData.pricing_data,
        questionAnswersType: typeof fieldData.question_answers
      });

      if (!hasPricingData && !hasQuestionAnswers) {
        console.error('❌ [SERVICE_SAVE] INVALID DATA STRUCTURE!');
        console.error('❌ [SERVICE_SAVE] Expected: { pricing_data: {...}, question_answers: {...} }');
        console.error('❌ [SERVICE_SAVE] Received:', fieldData);
        return {
          success: false,
          error: 'Invalid data structure: missing pricing_data and question_answers properties'
        };
      }

      // Extract and validate pricing data
      const pricingData = fieldData.pricing_data || {};
      const questionAnswers = fieldData.question_answers || {};
      
      console.log('💾 [SERVICE_SAVE] Extracted pricing data:', pricingData);
      console.log('💾 [SERVICE_SAVE] Extracted question answers:', questionAnswers);
      console.log('💾 [SERVICE_SAVE] Pricing data keys:', Object.keys(pricingData));
      console.log('💾 [SERVICE_SAVE] Question answer keys:', Object.keys(questionAnswers));

      // VALIDATION: Ensure at least one field has data
      const hasPricingFields = Object.keys(pricingData).length > 0;
      const hasQuestionFields = Object.keys(questionAnswers).length > 0;
      
      if (!hasPricingFields && !hasQuestionFields) {
        console.warn('⚠️ [SERVICE_SAVE] No data to save (both objects empty)');
        return {
          success: false,
          error: 'No data provided: both pricing_data and question_answers are empty'
        };
      }

      const submissionData = {
        work_package_id: workPackageId,
        external_user_id: externalUserId,
        rfp_invitation_id: rfpInvitationId,
        pricing_data: pricingData,
        question_answers: questionAnswers,
        status: dbStatus,
        submitted_at: status === 'submitted' ? new Date().toISOString() : null,
        updated_at: new Date().toISOString()
      };

      console.log('💾 [SERVICE_SAVE] Final submission data:', submissionData);
      console.log('💾 [SERVICE_SAVE] Executing upsert to external_work_package_submissions...');

      const { data, error } = await supabase
        .from('external_work_package_submissions')
        .upsert(submissionData, {
          onConflict: 'work_package_id,external_user_id,rfp_invitation_id'
        })
        .select()
        .single();

      if (error) {
        console.error('❌ [SERVICE_SAVE] Database error:', error);
        console.error('❌ [SERVICE_SAVE] Error details:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        });
        return {
          success: false,
          error: `Database error: ${error.message}`
        };
      }

      console.log('✅ [SERVICE_SAVE] Successfully saved to database');
      console.log('✅ [SERVICE_SAVE] Submission ID:', data.id);
      console.log('✅ [SERVICE_SAVE] Status:', data.status);
      console.log('✅ [SERVICE_SAVE] Saved pricing data:', data.pricing_data);
      console.log('✅ [SERVICE_SAVE] Saved question answers:', data.question_answers);

      // Trigger board total refresh after successful save
      await this.manualRefreshBoardTotal(rfpInvitationId);

      return { success: true };

    } catch (error) {
      console.error('❌ [SERVICE_SAVE] Unhandled exception:', error);
      console.error('❌ [SERVICE_SAVE] Stack trace:', error instanceof Error ? error.stack : 'N/A');
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Manual board total refresh - called after successful submission save
   * This ensures the anbieter board totals are recalculated with the latest data
   */
  private static async manualRefreshBoardTotal(rfpInvitationId: string): Promise<void> {
    try {
      console.log('🔄 [BOARD_REFRESH] Starting manual board total refresh');
      console.log('RFP Invitation ID:', rfpInvitationId);

      // Get RFP and Anbieter IDs from the invitation
      const { data: invitation, error: invitationError } = await supabase
        .from('rfp_invitations')
        .select('rfp_id, anbieter_id')
        .eq('id', rfpInvitationId)
        .single();

      if (invitationError || !invitation) {
        console.error('❌ [BOARD_REFRESH] Failed to get RFP invitation details:', invitationError);
        return; // Don't fail the submission if board refresh fails
      }

      console.log('✅ [BOARD_REFRESH] Found invitation details:', invitation);

      // Call the manual refresh function
      const { data: refreshResult, error: refreshError } = await supabase.rpc('manual_refresh_board_total', {
        _rfp_id: invitation.rfp_id,
        _anbieter_id: invitation.anbieter_id
      });

      if (refreshError) {
        console.error('❌ [BOARD_REFRESH] Manual board total refresh failed:', refreshError);
        return; // Don't fail the submission if board refresh fails
      }

      console.log('✅ [BOARD_REFRESH] Manual board total refresh SUCCESS');
      console.log('Refresh result:', refreshResult);

    } catch (error) {
      console.error('❌ [BOARD_REFRESH] Error during manual board total refresh:', error);
      // Don't throw - we don't want board refresh failures to break submission saves
    }
  }
}
