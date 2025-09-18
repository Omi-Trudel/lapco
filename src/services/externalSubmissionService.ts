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
   * Create submissions for all work packages in an RFP
   */
  static async createSubmissionsForRFP(
    rfpId: string,
    anbieterId: string,
    externalUserId: string
  ): Promise<{ success: boolean; error?: string }> {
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

      // Get anbieter board data
      const { data: board, error: boardError } = await supabase
        .from('anbieter_rfp_boards')
        .select('board_data')
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', anbieterId)
        .single();

      if (boardError || !board) {
        return { success: false, error: 'Anbieter board not found' };
      }

      const boardData = board.board_data as any;
      const workPackages = boardData?.work_packages || [];

      if (workPackages.length === 0) {
        return { success: true }; // No work packages to create submissions for
      }

      // Create submissions for each work package
      const submissions = workPackages.map((wp: any) => ({
        work_package_id: wp.id,
        external_user_id: externalUserId,
        rfp_invitation_id: invitation.id,
        pricing_data: {},
        question_answers: {},
        status: 'draft' as const,
      }));

      const { error: insertError } = await supabase
        .from('external_work_package_submissions')
        .insert(submissions);

      if (insertError) {
        console.error('Failed to create submissions:', insertError);
        return { success: false, error: insertError.message };
      }

      console.log(`Created ${submissions.length} submissions for RFP ${rfpId}`);
      return { success: true };
    } catch (error) {
      console.error('Error creating submissions:', error);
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
   * Save a single submission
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
      console.error('Error saving submission:', error);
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