import { supabase } from "@/integrations/supabase/client";

export interface ExternalSubmission {
  id: string;
  work_package_id: string;
  external_user_id: string;
  rfp_invitation_id: string;
  pricing_data: Record<string, any>;
  question_answers: Record<string, any>;
  status: 'draft' | 'submitted' | 'final'; // Added 'final' status for proper status management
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
    try {
      // Get RFP invitation
      const { data: invitations, error: invitationError } = await supabase
        .from('rfp_invitations')
        .select('id')
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', anbieterId);

      if (invitationError || !invitations || invitations.length === 0) {
        return { success: false, error: 'RFP invitation not found' };
      }

      const invitation = invitations[0];

      // Get board data
      const { data: boards, error: boardError } = await supabase
        .from('anbieter_rfp_boards')
        .select('board_data')
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', anbieterId);

      if (boardError || !boards || boards.length === 0) {
        return { success: false, error: 'Anbieter board not found' };
      }

      const boardData = boards[0].board_data as any;
      const workPackages = boardData?.work_packages || [];

      if (workPackages.length === 0) {
        return { success: true, submissionsCreated: 0 };
      }

      // Check for existing submissions
      const { data: existing } = await supabase
        .from('external_work_package_submissions')
        .select('work_package_id')
        .eq('external_user_id', externalUserId)
        .eq('rfp_invitation_id', invitation.id);

      const existingWpIds = new Set(existing?.map(s => s.work_package_id) || []);

      // Create missing submissions with empty but proper structure
      const submissionsToCreate = workPackages
        .filter((wp: any) => !existingWpIds.has(wp.id))
        .map((wp: any) => ({
          work_package_id: wp.id,
          external_user_id: externalUserId,
          rfp_invitation_id: invitation.id,
          pricing_data: {},
          question_answers: null, // Initialize as null instead of {} to avoid state conflicts
          status: 'draft' as const,
        }));

      if (submissionsToCreate.length === 0) {
        return { success: true, submissionsCreated: 0 };
      }

      const { data, error } = await supabase
        .from('external_work_package_submissions')
        .insert(submissionsToCreate)
        .select();

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, submissionsCreated: data?.length || 0 };
    } catch (error) {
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
      const { data: invitations, error: invitationError } = await supabase
        .from('rfp_invitations')
        .select('id')
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', anbieterId);

      if (invitationError || !invitations || invitations.length === 0) {
        return { submissions: {}, error: 'RFP invitation not found' };
      }

      const invitation = invitations[0];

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
      submissionsData?.forEach((sub: any) => {
        submissions[sub.work_package_id] = {
          ...sub,
          submitted_at: sub.submitted_at || ''
        } as ExternalSubmission;
      });

      return { submissions };
    } catch (error) {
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
    try {
      const { error } = await supabase
        .from('external_work_package_submissions')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', submissionId);

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * Create a single submission if it doesn't exist - Simple SELECT/INSERT pattern
   */
  static async ensureSubmissionExists(
    workPackageId: string,
    rfpId: string,
    anbieterId: string,
    externalUserId: string
  ): Promise<{ success: boolean; submissionId?: string; error?: string }> {
    try {
      // Get RFP invitation
      const { data: invitations, error: invitationError } = await supabase
        .from('rfp_invitations')
        .select('id')
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', anbieterId);

      if (invitationError || !invitations || invitations.length === 0) {
        return { success: false, error: 'RFP invitation not found' };
      }

      const invitation = invitations[0];

      // Simple SELECT first to check if exists
      const { data: existing, error: selectError } = await supabase
        .from('external_work_package_submissions')
        .select('id')
        .eq('work_package_id', workPackageId)
        .eq('external_user_id', externalUserId)
        .eq('rfp_invitation_id', invitation.id)
        .maybeSingle();

      if (selectError) {
        return { success: false, error: selectError.message };
      }

      // If exists, return the existing one
      if (existing) {
        return { success: true, submissionId: existing.id };
      }

      // If not exists, do simple INSERT
      const { data: inserted, error: insertError } = await supabase
        .from('external_work_package_submissions')
        .insert({
          work_package_id: workPackageId,
          external_user_id: externalUserId,
          rfp_invitation_id: invitation.id,
          pricing_data: {},
          question_answers: {},
          status: 'draft'
        })
        .select('id')
        .single();

      if (insertError) {
        // If insert fails due to conflict, try to get the existing one
        const { data: conflictResolve } = await supabase
          .from('external_work_package_submissions')
          .select('id')
          .eq('work_package_id', workPackageId)
          .eq('external_user_id', externalUserId)
          .eq('rfp_invitation_id', invitation.id)
          .maybeSingle();
        
        if (conflictResolve) {
          return { success: true, submissionId: conflictResolve.id };
        }
        
        return { success: false, error: insertError.message };
      }

      return { success: true, submissionId: inserted.id };
    } catch (error) {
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
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }
}