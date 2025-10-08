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
    field_data: Record<string, any>;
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
        return { field_data: {}, status: 'draft' };
      }

      if (!submission) {
        console.log('ℹ️ [LOAD_SUBMISSION] No existing submission found');
        return { field_data: {}, status: 'draft' };
      }

      // Extract pricing_data and question_answers separately
      const pricing_data = typeof submission.pricing_data === 'object' && !Array.isArray(submission.pricing_data)
        ? submission.pricing_data as Record<string, any>
        : {};

      const question_answers = typeof submission.question_answers === 'object' && !Array.isArray(submission.question_answers)
        ? submission.question_answers as Record<string, any>
        : {};

      // Merge both for display in drawer
      const field_data = {
        ...pricing_data,
        ...question_answers
      };

      console.log('✅ [LOAD_SUBMISSION] Loaded submission:', {
        submissionId: submission.id,
        status: submission.status,
        pricingFieldCount: Object.keys(pricing_data).length,
        questionFieldCount: Object.keys(question_answers).length,
        totalFieldCount: Object.keys(field_data).length
      });

      // Normalize status to 'submitted' or 'draft'
      const normalizedStatus = submission.status === 'submitted' ? 'submitted' : 'draft';

      return {
        field_data,
        status: normalizedStatus
      };
    } catch (error) {
      console.error('❌ [LOAD_SUBMISSION] Exception:', error);
      return { field_data: {}, status: 'draft' };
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
    console.log('💾 [SAVE_SUBMISSION] Saving submission:', {
      workPackageId,
      externalUserId,
      rfpInvitationId,
      status,
      fieldCount: Object.keys(fieldData).length,
      fieldKeys: Object.keys(fieldData)
    });

    try {
      // Extract pricing_data and question_answers from fieldData
      const submissionData = {
        work_package_id: workPackageId,
        external_user_id: externalUserId,
        rfp_invitation_id: rfpInvitationId,
        pricing_data: fieldData.pricing_data || {},
        question_answers: fieldData.question_answers || {},
        status: status,
        submitted_at: status === 'submitted' ? new Date().toISOString() : null,
        updated_at: new Date().toISOString()
      };

      console.log('📤 [SAVE_SUBMISSION] Upserting data to external_work_package_submissions');

      // Use upsert with the unique constraint
      // The unique constraint is: (work_package_id, external_user_id, rfp_invitation_id)
      const { data, error } = await supabase
        .from('external_work_package_submissions')
        .upsert(submissionData, {
          onConflict: 'work_package_id,external_user_id,rfp_invitation_id'
        })
        .select()
        .single();

      if (error) {
        console.error('❌ [SAVE_SUBMISSION] Upsert failed:', error);
        return {
          success: false,
          error: error.message
        };
      }

      console.log('✅ [SAVE_SUBMISSION] Saved successfully:', {
        submissionId: data.id,
        status: data.status
      });

      // Trigger board total refresh after successful save
      await this.manualRefreshBoardTotal(rfpInvitationId);

      return { success: true };

    } catch (error) {
      console.error('❌ [SAVE_SUBMISSION] Exception:', error);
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
