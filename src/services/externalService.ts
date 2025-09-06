import { SupabaseService } from './supabaseService';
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
      console.error('Error loading RFP invitations:', error);
      return { data: null, error };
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
      console.error('Error completing conflict check:', error);
      return { data: null, error };
    }
  }

  /**
   * Submit proposal for an RFP invitation
   */
  static async submitProposal(invitationId: string): Promise<ApiResponse<void>> {
    try {
      const { error } = await SupabaseService.update('rfp_invitations', invitationId, {
        status: 'submitted'
      });

      return { data: null, error };
    } catch (error) {
      console.error('Error submitting proposal:', error);
      return { data: null, error };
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
      console.error('Error updating invitation status:', error);
      return { data: null, error };
    }
  }
}