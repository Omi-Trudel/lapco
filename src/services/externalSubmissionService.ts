import { supabase } from "@/integrations/supabase/client";

export interface ExternalSubmission {
  id: string;
  work_package_id: string;
  external_user_id: string;
  rfp_invitation_id: string;
  pricing_data: Record<string, any>;
  question_answers: Record<string, any>;
  status: 'draft' | 'submitted';
  created_at: string;
  updated_at: string;
  submitted_at: string; // Make required to match drawer interface
}

export class ExternalSubmissionService {
  /**
   * Create submissions for all work packages in an RFP with enhanced validation
   */
  static async createSubmissionsForRFP(
    rfpId: string,
    anbieterId: string,
    externalUserId: string
  ): Promise<{ success: boolean; error?: string; submissionsCreated?: number }> {
    console.log('🔧 [CREATE_SUBMISSIONS] Starting with params:', { rfpId, anbieterId, externalUserId });
    
    try {
      // Get RFP invitation with detailed logging
      const { data: invitation, error: invError } = await supabase
        .from('rfp_invitations')
        .select('id, status, access_token')
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', anbieterId)
        .single();

      console.log('🔧 [CREATE_SUBMISSIONS] RFP invitation query result:', { invitation, invError });

      if (invError || !invitation) {
        console.error('🔧 [CREATE_SUBMISSIONS] RFP invitation not found:', invError);
        return { success: false, error: `RFP invitation not found: ${invError?.message || 'Unknown error'}` };
      }

      // Get anbieter board data with validation
      const { data: board, error: boardError } = await supabase
        .from('anbieter_rfp_boards')
        .select('board_data, id, status')
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', anbieterId)
        .single();

      console.log('🔧 [CREATE_SUBMISSIONS] Board query result:', { 
        boardExists: !!board, 
        boardError,
        boardDataExists: !!board?.board_data,
        boardStatus: board?.status 
      });

      if (boardError || !board) {
        console.error('🔧 [CREATE_SUBMISSIONS] Anbieter board not found:', boardError);
        return { success: false, error: `Anbieter board not found: ${boardError?.message || 'Unknown error'}` };
      }

      // Parse and validate board data
      let boardData;
      try {
        boardData = typeof board.board_data === 'string' 
          ? JSON.parse(board.board_data) 
          : board.board_data;
      } catch (parseError) {
        console.error('🔧 [CREATE_SUBMISSIONS] Failed to parse board data:', parseError);
        return { success: false, error: 'Invalid board data format' };
      }

      const workPackages = boardData?.work_packages || [];
      console.log('🔧 [CREATE_SUBMISSIONS] Work packages found:', { 
        count: workPackages.length,
        workPackageIds: workPackages.map((wp: any) => wp.id)
      });

      if (workPackages.length === 0) {
        console.log('🔧 [CREATE_SUBMISSIONS] No work packages found, returning success');
        return { success: true, submissionsCreated: 0 };
      }

      // Check for existing submissions to avoid duplicates
      const { data: existingSubmissions, error: existingError } = await supabase
        .from('external_work_package_submissions')
        .select('work_package_id')
        .eq('external_user_id', externalUserId)
        .eq('rfp_invitation_id', invitation.id);

      const existingWpIds = new Set(existingSubmissions?.map(s => s.work_package_id) || []);
      console.log('🔧 [CREATE_SUBMISSIONS] Existing submissions:', { 
        existingCount: existingSubmissions?.length || 0,
        existingWpIds: Array.from(existingWpIds)
      });

      // Create submissions only for work packages that don't have them
      const submissionsToCreate = workPackages
        .filter((wp: any) => !existingWpIds.has(wp.id))
        .map((wp: any) => ({
          work_package_id: wp.id,
          external_user_id: externalUserId,
          rfp_invitation_id: invitation.id,
          pricing_data: {},
          question_answers: {},
          status: 'draft' as const,
        }));

      console.log('🔧 [CREATE_SUBMISSIONS] Submissions to create:', { 
        count: submissionsToCreate.length,
        workPackageIds: submissionsToCreate.map(s => s.work_package_id)
      });

      if (submissionsToCreate.length === 0) {
        console.log('🔧 [CREATE_SUBMISSIONS] All submissions already exist');
        return { success: true, submissionsCreated: 0 };
      }

      // Insert new submissions with conflict resolution
      const { data: insertedData, error: insertError } = await supabase
        .from('external_work_package_submissions')
        .upsert(submissionsToCreate, { 
          onConflict: 'work_package_id,external_user_id',
          ignoreDuplicates: true 
        })
        .select('id, work_package_id');

      console.log('🔧 [CREATE_SUBMISSIONS] Insert result:', { 
        insertedData,
        insertError,
        insertedCount: insertedData?.length || 0
      });

      if (insertError) {
        console.error('🔧 [CREATE_SUBMISSIONS] Failed to create submissions:', insertError);
        return { success: false, error: `Database insert failed: ${insertError.message}` };
      }

      const submissionsCreated = insertedData?.length || 0;
      console.log(`🔧 [CREATE_SUBMISSIONS] Successfully created ${submissionsCreated} submissions for RFP ${rfpId}`);
      return { success: true, submissionsCreated };
    } catch (error) {
      console.error('🔧 [CREATE_SUBMISSIONS] Unexpected error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * Load existing submissions for an RFP
   */
  static async loadSubmissions(
    rfpId: string,
    anbieterId: string,
    externalUserId: string
  ): Promise<{ submissions: Record<string, ExternalSubmission>; error?: string }> {
    try {
      // Get RFP invitation
      const { data: invitation, error: invError } = await supabase
        .from('rfp_invitations')
        .select('id')
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', anbieterId)
        .single();

      if (invError || !invitation) {
        return { submissions: {}, error: 'RFP invitation not found' };
      }

      // Load submissions
      const { data: submissionsData, error: submissionsError } = await supabase
        .from('external_work_package_submissions')
        .select('*')
        .eq('external_user_id', externalUserId)
        .eq('rfp_invitation_id', invitation.id);

      if (submissionsError) {
        return { submissions: {}, error: submissionsError.message };
      }

      // Convert to map
      const submissions: Record<string, ExternalSubmission> = {};
      submissionsData?.forEach(sub => {
        submissions[sub.work_package_id] = {
          ...sub,
          submitted_at: sub.submitted_at || ''
        } as ExternalSubmission;
      });

      return { submissions };
    } catch (error) {
      console.error('Error loading submissions:', error);
      return { 
        submissions: {}, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Save a single submission with enhanced validation
   */
  static async saveSubmission(
    submissionId: string,
    updates: Partial<Pick<ExternalSubmission, 'pricing_data' | 'question_answers' | 'status'>>
  ): Promise<{ success: boolean; error?: string }> {
    console.log('🔧 [SAVE_SUBMISSION] Starting save with:', { 
      submissionId, 
      updates,
      hasId: !!submissionId,
      isTemporary: submissionId.startsWith('temp-')
    });

    try {
      // Don't try to save temporary submissions
      if (!submissionId || submissionId.startsWith('temp-')) {
        console.error('🔧 [SAVE_SUBMISSION] Cannot save temporary submission ID:', submissionId);
        return { success: false, error: 'Cannot save temporary submission - real submission must be created first' };
      }

      // Validate the submission exists first
      const { data: existingSubmission, error: checkError } = await supabase
        .from('external_work_package_submissions')
        .select('id, work_package_id, status')
        .eq('id', submissionId)
        .single();

      if (checkError || !existingSubmission) {
        console.error('🔧 [SAVE_SUBMISSION] Submission not found:', { submissionId, checkError });
        return { success: false, error: `Submission not found: ${checkError?.message || 'Unknown error'}` };
      }

      console.log('🔧 [SAVE_SUBMISSION] Found existing submission:', existingSubmission);

      // Perform the update
      const { data: updatedData, error: updateError } = await supabase
        .from('external_work_package_submissions')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', submissionId)
        .select('id, work_package_id, pricing_data, question_answers, status');

      console.log('🔧 [SAVE_SUBMISSION] Update result:', { updatedData, updateError });

      if (updateError) {
        console.error('🔧 [SAVE_SUBMISSION] Update failed:', updateError);
        return { success: false, error: `Update failed: ${updateError.message}` };
      }

      console.log('🔧 [SAVE_SUBMISSION] Successfully saved submission:', submissionId);
      return { success: true };
    } catch (error) {
      console.error('🔧 [SAVE_SUBMISSION] Unexpected error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * Create a single submission if it doesn't exist
   */
  static async ensureSubmissionExists(
    workPackageId: string,
    rfpId: string,
    anbieterId: string,
    externalUserId: string
  ): Promise<{ success: boolean; submissionId?: string; error?: string }> {
    console.log('🔧 [ENSURE_SUBMISSION] Ensuring submission exists for:', { workPackageId, rfpId, anbieterId, externalUserId });

    try {
      // Get RFP invitation
      const { data: invitation, error: invError } = await supabase
        .from('rfp_invitations')
        .select('id')
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', anbieterId)
        .single();

      if (invError || !invitation) {
        return { success: false, error: 'RFP invitation not found' };
      }

      // Check if submission already exists
      const { data: existingSubmission, error: checkError } = await supabase
        .from('external_work_package_submissions')
        .select('id')
        .eq('work_package_id', workPackageId)
        .eq('external_user_id', externalUserId)
        .eq('rfp_invitation_id', invitation.id)
        .single();

      if (existingSubmission) {
        console.log('🔧 [ENSURE_SUBMISSION] Submission already exists:', existingSubmission.id);
        return { success: true, submissionId: existingSubmission.id };
      }

      // Create new submission with conflict resolution
      const { data: newSubmission, error: insertError } = await supabase
        .from('external_work_package_submissions')
        .upsert({
          work_package_id: workPackageId,
          external_user_id: externalUserId,
          rfp_invitation_id: invitation.id,
          pricing_data: {},
          question_answers: {},
          status: 'draft'
        }, { 
          onConflict: 'work_package_id,external_user_id',
          ignoreDuplicates: false 
        })
        .select('id')
        .single();

      if (insertError || !newSubmission) {
        console.error('🔧 [ENSURE_SUBMISSION] Failed to create submission:', insertError);
        return { success: false, error: insertError?.message || 'Failed to create submission' };
      }

      console.log('🔧 [ENSURE_SUBMISSION] Created new submission:', newSubmission.id);
      return { success: true, submissionId: newSubmission.id };
    } catch (error) {
      console.error('🔧 [ENSURE_SUBMISSION] Unexpected error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * Submit (finalize) a submission
   */
  static async submitSubmission(
    submissionId: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase
        .from('external_work_package_submissions')
        .update({
          status: 'submitted',
          submitted_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', submissionId);

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error) {
      console.error('Error submitting submission:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }
}