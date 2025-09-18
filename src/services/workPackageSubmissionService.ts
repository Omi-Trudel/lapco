/**
 * Enhanced Work Package Submission Service
 * Ensures data integrity throughout the external submission workflow
 */

import { supabase } from "@/integrations/supabase/client";
import { ErrorHandler } from '@/utils/errorHandler';
import type { ApiResponse } from "@/types";

export class WorkPackageSubmissionService {
  /**
   * Auto-create external work package submissions when anbieter accesses RFP
   * This ensures every work package has a corresponding submission record
   */
  static async ensureSubmissionsExist(
    rfpId: string, 
    anbieterId: string, 
    externalUserId: string
  ): Promise<ApiResponse<void>> {
    try {
      console.log('🔍 [SUBMISSION_SERVICE] Ensuring submissions exist:', {
        rfpId,
        anbieterId, 
        externalUserId
      });

      // Get invitation ID
      const { data: invitation, error: invError } = await supabase
        .from('rfp_invitations')
        .select('id')
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', anbieterId)
        .single();

      if (invError || !invitation) {
        return { data: null, error: new Error('RFP invitation not found') };
      }

      // Get board data to find all work packages
      const { data: board, error: boardError } = await supabase
        .from('anbieter_rfp_boards')
        .select('board_data')
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', anbieterId)
        .single();

      if (boardError || !board) {
        return { data: null, error: new Error('Anbieter board not found') };
      }

      const boardData = board.board_data as any;
      const workPackages = boardData?.work_packages || [];

      console.log('🔍 [SUBMISSION_SERVICE] Found work packages:', {
        count: workPackages.length,
        workPackageIds: workPackages.map((wp: any) => wp.id)
      });

      // Create submissions for all work packages that don't already exist
      const submissionsToCreate = [];
      
      for (const wp of workPackages) {
        // Check if submission already exists
        const { data: existingSubmission } = await supabase
          .from('external_work_package_submissions')
          .select('id')
          .eq('work_package_id', wp.id)
          .eq('external_user_id', externalUserId)
          .eq('rfp_invitation_id', invitation.id)
          .single();

        if (!existingSubmission) {
          submissionsToCreate.push({
            work_package_id: wp.id,
            external_user_id: externalUserId,
            rfp_invitation_id: invitation.id,
            pricing_data: {},
            question_answers: {},
            status: 'open',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });
        }
      }

      if (submissionsToCreate.length > 0) {
        const { error: insertError } = await supabase
          .from('external_work_package_submissions')
          .upsert(submissionsToCreate, {
            onConflict: 'work_package_id, external_user_id, rfp_invitation_id'
          });

        if (insertError) {
          console.error('Failed to create submissions:', insertError);
          return { data: null, error: insertError };
        }

        console.log('🔍 [SUBMISSION_SERVICE] Created/updated submissions:', {
          count: submissionsToCreate.length,
          workPackageIds: submissionsToCreate.map(s => s.work_package_id)
        });
      }

      return { data: null, error: null };
    } catch (error) {
      console.error('Error ensuring submissions exist:', error);
      return { 
        data: null, 
        error: ErrorHandler.handle(error, {
          title: 'Submission Creation Error',
          description: 'Failed to ensure work package submissions exist'
        })
      };
    }
  }

  /**
   * Validate that all work packages have external submissions
   */
  static async validateSubmissionIntegrity(
    rfpId: string, 
    anbieterId: string
  ): Promise<ApiResponse<{
    totalWorkPackages: number;
    totalSubmissions: number;
    missingSubmissions: string[];
    status: 'complete' | 'incomplete';
  }>> {
    try {
      // Get board data
      const { data: board, error: boardError } = await supabase
        .from('anbieter_rfp_boards')
        .select('board_data')
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', anbieterId)
        .single();

      if (boardError || !board) {
        return { data: null, error: new Error('Board not found') };
      }

      const boardData = board.board_data as any;
      const workPackages = boardData?.work_packages || [];
      const workPackageIds = workPackages.map((wp: any) => wp.id);

      // Get invitation
      const { data: invitation, error: invError } = await supabase
        .from('rfp_invitations')
        .select('id')
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', anbieterId)
        .single();

      if (invError || !invitation) {
        return { data: null, error: new Error('Invitation not found') };
      }

      // Get existing submissions
      const { data: submissions, error: submissionsError } = await supabase
        .from('external_work_package_submissions')
        .select('work_package_id')
        .eq('rfp_invitation_id', invitation.id);

      if (submissionsError) {
        return { data: null, error: submissionsError };
      }

      const submissionWorkPackageIds = submissions?.map(s => s.work_package_id) || [];
      const missingSubmissions = workPackageIds.filter(id => !submissionWorkPackageIds.includes(id));

      return {
        data: {
          totalWorkPackages: workPackageIds.length,
          totalSubmissions: submissionWorkPackageIds.length,
          missingSubmissions,
          status: missingSubmissions.length === 0 ? 'complete' : 'incomplete'
        },
        error: null
      };
    } catch (error) {
      return { 
        data: null, 
        error: ErrorHandler.handle(error, {
          title: 'Validation Error',
          description: 'Failed to validate submission integrity'
        })
      };
    }
  }

  /**
   * Repair missing submissions for a specific RFP and anbieter
   */
  static async repairMissingSubmissions(
    rfpId: string, 
    anbieterId: string, 
    externalUserId: string
  ): Promise<ApiResponse<{ repaired: number }>> {
    try {
      const validationResult = await this.validateSubmissionIntegrity(rfpId, anbieterId);
      
      if (validationResult.error || !validationResult.data) {
        return { data: null, error: validationResult.error };
      }

      if (validationResult.data.status === 'complete') {
        return { data: { repaired: 0 }, error: null };
      }

      // Create missing submissions
      const createResult = await this.ensureSubmissionsExist(rfpId, anbieterId, externalUserId);
      
      if (createResult.error) {
        return { data: null, error: createResult.error };
      }

      return { 
        data: { repaired: validationResult.data.missingSubmissions.length }, 
        error: null 
      };
    } catch (error) {
      return { 
        data: null, 
        error: ErrorHandler.handle(error, {
          title: 'Repair Error',
          description: 'Failed to repair missing submissions'
        })
      };
    }
  }
}