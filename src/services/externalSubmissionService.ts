import { supabase } from "@/integrations/supabase/client";
import { SafeDatabaseOperations } from "./unified/SafeDatabaseOperations";
import { AtomicOperationService } from "./unified/AtomicOperationService";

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
      // Get RFP invitation with detailed logging using SafeDatabaseOperations
      const invitationResult = await SafeDatabaseOperations.safeSelect(async () => 
        supabase
          .from('rfp_invitations')
          .select('id, status, access_token')
          .eq('rfp_id', rfpId)
          .eq('anbieter_id', anbieterId)
      );

      console.log('🔧 [CREATE_SUBMISSIONS] RFP invitation query result:', { invitationResult });

      if (!invitationResult.success || !invitationResult.data || invitationResult.data.length === 0) {
        console.error('🔧 [CREATE_SUBMISSIONS] RFP invitation not found:', invitationResult.error);
        return { success: false, error: `RFP invitation not found: ${invitationResult.error || 'Unknown error'}` };
      }

      const invitation = invitationResult.data[0];

      // Get anbieter board data with validation using SafeDatabaseOperations
      const boardResult = await SafeDatabaseOperations.safeSelect(async () =>
        supabase
          .from('anbieter_rfp_boards')
          .select('board_data, id, status')
          .eq('rfp_id', rfpId)
          .eq('anbieter_id', anbieterId)
      );

      console.log('🔧 [CREATE_SUBMISSIONS] Board query result:', { 
        boardExists: boardResult.success, 
        boardError: boardResult.error,
        boardDataExists: !!boardResult.data?.[0]?.board_data,
        boardStatus: boardResult.data?.[0]?.status 
      });

      if (!boardResult.success || !boardResult.data || boardResult.data.length === 0) {
        console.error('🔧 [CREATE_SUBMISSIONS] Anbieter board not found:', boardResult.error);
        return { success: false, error: `Anbieter board not found: ${boardResult.error || 'Unknown error'}` };
      }

      const board = boardResult.data[0];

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

      // Check for existing submissions to avoid duplicates using SafeDatabaseOperations
      const existingResult = await SafeDatabaseOperations.safeSelect(async () =>
        supabase
          .from('external_work_package_submissions')
          .select('work_package_id')
          .eq('external_user_id', externalUserId)
          .eq('rfp_invitation_id', invitation.id)
      );

      const existingWpIds = new Set(existingResult.data?.map((s: any) => s.work_package_id) || []);
      console.log('🔧 [CREATE_SUBMISSIONS] Existing submissions:', { 
        existingCount: existingResult.data?.length || 0,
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

      // Insert new submissions with conflict resolution using AtomicOperationService
      const insertResult = await AtomicOperationService.atomicUpsert(
        'external_work_package_submissions',
        submissionsToCreate,
        { 
          conflictColumns: ['work_package_id', 'external_user_id'],
          updateColumns: ['pricing_data', 'question_answers', 'status', 'updated_at']
        }
      );

      console.log('🔧 [CREATE_SUBMISSIONS] Insert result:', { 
        insertResult,
        insertedCount: insertResult.data?.length || 0
      });

      if (!insertResult.success) {
        console.error('🔧 [CREATE_SUBMISSIONS] Failed to create submissions:', insertResult.error);
        return { success: false, error: `Database insert failed: ${insertResult.error}` };
      }

      const submissionsCreated = insertResult.data?.length || 0;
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
      // Get RFP invitation using SafeDatabaseOperations
      const invitationResult = await SafeDatabaseOperations.safeSelect(async () =>
        supabase
          .from('rfp_invitations')
          .select('id')
          .eq('rfp_id', rfpId)
          .eq('anbieter_id', anbieterId)
      );

      if (!invitationResult.success || !invitationResult.data || invitationResult.data.length === 0) {
        return { submissions: {}, error: 'RFP invitation not found' };
      }

      const invitation = invitationResult.data[0];

      // Load submissions using SafeDatabaseOperations
      const submissionsResult = await SafeDatabaseOperations.safeSelect(async () =>
        supabase
          .from('external_work_package_submissions')
          .select('*')
          .eq('external_user_id', externalUserId)
          .eq('rfp_invitation_id', invitation.id)
      );

      if (!submissionsResult.success) {
        return { submissions: {}, error: submissionsResult.error || 'Failed to load submissions' };
      }

      // Convert to map
      const submissions: Record<string, ExternalSubmission> = {};
      submissionsResult.data?.forEach((sub: any) => {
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

      // Validate the submission exists first using SafeDatabaseOperations
      const existingResult = await SafeDatabaseOperations.safeSelect(async () =>
        supabase
          .from('external_work_package_submissions')
          .select('id, work_package_id, status')
          .eq('id', submissionId)
      );

      if (!existingResult.success || !existingResult.data || existingResult.data.length === 0) {
        console.error('🔧 [SAVE_SUBMISSION] Submission not found:', { submissionId, error: existingResult.error });
        return { success: false, error: `Submission not found: ${existingResult.error || 'Unknown error'}` };
      }

      console.log('🔧 [SAVE_SUBMISSION] Found existing submission:', existingResult.data[0]);

      // Perform the update using SafeDatabaseOperations
      const updateResult = await SafeDatabaseOperations.safeUpdate(async () =>
        supabase
          .from('external_work_package_submissions')
          .update({
            ...updates,
            updated_at: new Date().toISOString()
          })
          .eq('id', submissionId)
          .select('id, work_package_id, pricing_data, question_answers, status')
      );

      console.log('🔧 [SAVE_SUBMISSION] Update result:', updateResult);

      if (!updateResult.success) {
        console.error('🔧 [SAVE_SUBMISSION] Update failed:', updateResult.error);
        return { success: false, error: `Update failed: ${updateResult.error}` };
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
      // Get RFP invitation using SafeDatabaseOperations
      const invitationResult = await SafeDatabaseOperations.safeSelect(async () =>
        supabase
          .from('rfp_invitations')
          .select('id')
          .eq('rfp_id', rfpId)
          .eq('anbieter_id', anbieterId)
      );

      if (!invitationResult.success || !invitationResult.data || invitationResult.data.length === 0) {
        return { success: false, error: 'RFP invitation not found' };
      }

      const invitation = invitationResult.data[0];

      // Check if submission already exists using SafeDatabaseOperations
      const existingResult = await SafeDatabaseOperations.safeSelect(async () =>
        supabase
          .from('external_work_package_submissions')
          .select('id')
          .eq('work_package_id', workPackageId)
          .eq('external_user_id', externalUserId)
          .eq('rfp_invitation_id', invitation.id)
      );

      if (existingResult.success && existingResult.data && existingResult.data.length > 0) {
        console.log('🔧 [ENSURE_SUBMISSION] Submission already exists:', existingResult.data[0].id);
        return { success: true, submissionId: existingResult.data[0].id };
      }

      // Create new submission with conflict resolution using AtomicOperationService
      const createResult = await AtomicOperationService.atomicUpsert(
        'external_work_package_submissions',
        {
          work_package_id: workPackageId,
          external_user_id: externalUserId,
          rfp_invitation_id: invitation.id,
          pricing_data: {},
          question_answers: {},
          status: 'draft'
        },
        { 
          conflictColumns: ['work_package_id', 'external_user_id'],
          updateColumns: ['pricing_data', 'question_answers', 'status', 'updated_at']
        }
      );

      if (!createResult.success || !createResult.data || createResult.data.length === 0) {
        console.error('🔧 [ENSURE_SUBMISSION] Failed to create submission:', createResult.error);
        return { success: false, error: createResult.error || 'Failed to create submission' };
      }

      const newSubmission = createResult.data[0];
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
      const updateResult = await SafeDatabaseOperations.safeUpdate(async () =>
        supabase
          .from('external_work_package_submissions')
          .update({
            status: 'submitted',
            submitted_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .eq('id', submissionId)
      );

      if (!updateResult.success) {
        return { success: false, error: updateResult.error || 'Update failed' };
      }

      return { success: true };
    } catch (error) {
      console.error('Error submitting submission:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }
}