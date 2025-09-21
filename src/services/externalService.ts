import { SupabaseService } from './supabaseService';
import { ErrorHandler } from '@/utils/errorHandler';
import { supabase } from "@/integrations/supabase/client";
import type { RFPInvitation, ConflictCheckData, ApiResponse } from '@/types';

export class ExternalService {
  /**
   * Load RFP invitations for a specific anbieter
   */
  static async getRFPInvitations(anbieterId: string): Promise<ApiResponse<RFPInvitation[]>> {
    try {
      const { data, error } = await SupabaseService.query<RFPInvitation>('rfp_invitations', {
        select: `
          *,
          rfps(id, step_data, status),
          anbieter(id, name)
        `,
        filters: { anbieter_id: anbieterId },
        orderBy: { column: 'invited_at', ascending: false }
      });

      return { data: data || [], error };
    } catch (error) {
      const formattedError = ErrorHandler.handle(error, {
        ...ErrorHandler.getOperationErrorMessage('load', 'RFP-Einladungen'),
        logError: true,
        showToast: false
      });
      return { data: null, error: formattedError };
    }
  }

  /**
   * Complete conflict check for an RFP invitation
   */
  static async completeConflictCheck(
    invitationId: string, 
    conflictData: ConflictCheckData
  ): Promise<ApiResponse<void>> {
    try {
      const updateData = {
        conflict_check_completed: true,
        conflict_check_data: conflictData,
        status: conflictData.hasConflictIdentified ? 'conflict_identified' : 'accessed'
      };

      const { error } = await SupabaseService.update('rfp_invitations', invitationId, updateData);
      return { data: null, error };
    } catch (error) {
      const formattedError = ErrorHandler.handle(error, {
        ...ErrorHandler.getOperationErrorMessage('update', 'Konfliktprüfung'),
        logError: true,
        showToast: false
      });
      return { data: null, error: formattedError };
    }
  }

  /**
   * Submit proposal for an RFP invitation - validates all work packages are complete
   */
  static async submitProposal(invitationId: string): Promise<ApiResponse<void>> {
    try {
      // Get all work package submissions and their data
      const { data: submissions, error: submissionsError } = await supabase
        .from('external_work_package_submissions')
        .select('status, work_package_id, pricing_data, question_answers')
        .eq('rfp_invitation_id', invitationId);

      if (submissionsError) {
        return { data: null, error: ErrorHandler.handleSupabaseError(submissionsError) };
      }

      // If no submissions exist, can't submit
      if (!submissions || submissions.length === 0) {
        return { 
          data: null, 
          error: new Error('No work package submissions found. Please complete at least one work package before submitting.') 
        };
      }

      // Check for incomplete submissions (those that are still draft)
      const incompleteSubmissions = submissions.filter(sub => sub.status === 'draft');
      if (incompleteSubmissions.length > 0) {
        return { 
          data: null, 
          error: new Error(`${incompleteSubmissions.length} work package(s) are incomplete. Please complete all pricing and question fields before submitting your proposal.`) 
        };
      }

      // Update invitation status to submitted
      const { error: invitationError } = await SupabaseService.update('rfp_invitations', invitationId, {
        status: 'submitted'
      });

      if (invitationError) {
        return { data: null, error: invitationError };
      }

      return { data: null, error: null };
    } catch (error) {
      const formattedError = ErrorHandler.handle(error, {
        ...ErrorHandler.getOperationErrorMessage('save', 'Angebot'),
        logError: true,
        showToast: false
      });
      return { data: null, error: formattedError };
    }
  }

  /**
   * Update invitation status (for accessing RFPs)
   */
  static async updateInvitationStatus(
    invitationId: string, 
    status: string
  ): Promise<ApiResponse<void>> {
    try {
      const { error } = await SupabaseService.update('rfp_invitations', invitationId, { status });
      return { data: null, error };
    } catch (error) {
      const formattedError = ErrorHandler.handle(error, {
        ...ErrorHandler.getOperationErrorMessage('update', 'Einladungsstatus'),
        logError: true,
        showToast: false
      });
      return { data: null, error: formattedError };
    }
  }
}