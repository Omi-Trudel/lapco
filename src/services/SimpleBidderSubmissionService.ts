/**
 * Simple Bidder Submission Service
 * Implements straightforward data management for bidder work package submissions
 */

import { supabase } from '@/integrations/supabase/client';

interface SimpleBidderSubmission {
  id: string;
  work_package_id: string;
  external_user_id: string;
  rfp_invitation_id: string;
  field_data: Record<string, any>; // All form field values
  status: 'draft' | 'final';
  created_at: string;
  updated_at: string;
}

export class SimpleBidderSubmissionService {

  /**
   * Load existing submission data for a work package
   */
  static async loadSubmission(workPackageId: string, externalUserId: string, rfpInvitationId: string): Promise<{
    field_data: Record<string, any>;
    status: 'draft' | 'final';
  }> {
    try {
      const { data, error } = await supabase
        .from('external_work_package_submissions')
        .select('pricing_data, question_answers, status')
        .eq('work_package_id', workPackageId)
        .eq('external_user_id', externalUserId)
        .eq('rfp_invitation_id', rfpInvitationId)
        .maybeSingle();

      if (error) {
        console.error('Error loading submission:', error);
        return { field_data: {}, status: 'draft' };
      }

      if (!data) {
        return { field_data: {}, status: 'draft' };
      }

      // Combine pricing_data and question_answers into field_data
      const field_data: Record<string, any> = {};
      if (data.pricing_data && typeof data.pricing_data === 'object') {
        Object.assign(field_data, data.pricing_data);
      }
      if (data.question_answers && typeof data.question_answers === 'object') {
        Object.assign(field_data, data.question_answers);
      }

      const status = data.status === 'submitted' || data.status === 'final' ? 'final' : 'draft';

      return { field_data, status };
    } catch (error) {
      console.error('Failed to load submission:', error);
      return { field_data: {}, status: 'draft' };
    }
  }

  /**
   * Save all field data with specified status - OPTIMIZED VERSION
   */
  static async saveSubmission(
    workPackageId: string, 
    externalUserId: string, 
    rfpInvitationId: string,
    fieldData: Record<string, any>,
    status: 'draft' | 'final'
  ): Promise<{ success: boolean; error?: string }> {
    console.log('=== SimpleBidderSubmissionService.saveSubmission START (OPTIMIZED) ===');
    console.log('Parameters:', {
      workPackageId,
      externalUserId,
      rfpInvitationId,
      status,
      fieldDataKeys: Object.keys(fieldData),
      fieldDataSize: JSON.stringify(fieldData).length
    });

    try {
      // Handle already nested data or flat data
      let pricing_data: Record<string, any> = {};
      let question_answers: Record<string, any> = {};

      console.log('Processing field data...');
      
      // Check if fieldData already contains nested structures
      if (fieldData.pricing_data && typeof fieldData.pricing_data === 'object') {
        pricing_data = fieldData.pricing_data;
        console.log('Found nested pricing_data:', Object.keys(pricing_data));
      }
      if (fieldData.question_answers && typeof fieldData.question_answers === 'object') {
        question_answers = fieldData.question_answers;
        console.log('Found nested question_answers:', Object.keys(question_answers));
      }

      // If no nested structures found, separate flat data
      if (Object.keys(pricing_data).length === 0 && Object.keys(question_answers).length === 0) {
        console.log('Separating flat data...');
        const pricingFields = [
          'fixed_price', 'total_amount', 'cap_amount', 'hours_estimate',
          'rate_equity_partner', 'rate_partner', 'rate_counsel', 'rate_senior_associate',
          'rate_associate', 'rate_junior_associate', 'rate_associate_8', 'rate_associate_7',
          'rate_associate_6', 'rate_associate_5', 'rate_associate_4', 'rate_associate_3',
          'rate_associate_2', 'rate_associate_1', 'comments'
        ];

        Object.entries(fieldData).forEach(([key, value]) => {
          if (pricingFields.includes(key)) {
            pricing_data[key] = value;
          } else if (key !== 'pricing_data' && key !== 'question_answers') {
            // All non-pricing fields are treated as question answers
            question_answers[key] = value;
          }
        });
        
        console.log('Separated data:', {
          pricing_data_keys: Object.keys(pricing_data),
          question_answers_keys: Object.keys(question_answers)
        });
      }

      // Use the new optimized database function to avoid stack depth issues
      console.log('Calling optimized upsert_external_submission function...');
      
      const { data, error } = await supabase.rpc('upsert_external_submission', {
        _work_package_id: workPackageId,
        _external_user_id: externalUserId,
        _rfp_invitation_id: rfpInvitationId,
        _pricing_data: pricing_data,
        _question_answers: question_answers,
        _status: status
      });

      if (error) {
        console.error('=== OPTIMIZED FUNCTION ERROR ===');
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        console.error('Error details:', error.details);
        
        // Fallback to direct UPSERT if function fails
        console.log('Function failed, attempting fallback strategy...');
        const upsertData = {
          work_package_id: workPackageId,
          external_user_id: externalUserId,
          rfp_invitation_id: rfpInvitationId,
          pricing_data,
          question_answers,
          status,
          submitted_at: status === 'final' ? new Date().toISOString() : null,
          updated_at: new Date().toISOString()
        };
        
        return await this.handleStackDepthError(workPackageId, externalUserId, rfpInvitationId, upsertData);
      }

      // Check if the function returned success
      if (data && typeof data === 'object' && !Array.isArray(data) && 'success' in data && data.success === false) {
        console.error('Function returned error:', data.error);
        return { success: false, error: data.error as string };
      }

      console.log('=== SimpleBidderSubmissionService.saveSubmission SUCCESS (OPTIMIZED) ===');
      console.log('Function result:', data);
      
      // Phase 2: Manual board total refresh after successful submission save
      await this.manualRefreshBoardTotal(rfpInvitationId);
      
      return { success: true };
      
    } catch (error) {
      console.error('=== SimpleBidderSubmissionService.saveSubmission CATCH ERROR ===');
      console.error('Caught error:', error);
      console.error('Error type:', typeof error);
      console.error('Error constructor:', error?.constructor?.name);
      
      return { success: false, error: 'Failed to save submission' };
    }
  }

  /**
   * Fallback strategy for handling PostgreSQL stack depth errors
   */
  private static async handleStackDepthError(
    workPackageId: string,
    externalUserId: string,
    rfpInvitationId: string,
    upsertData: any
  ): Promise<{ success: boolean; error?: string }> {
    console.log('=== STACK DEPTH ERROR FALLBACK STRATEGY ===');
    
    try {
      // First, try to check if the record exists with a simple query
      console.log('Checking if record exists...');
      const { data: existingRecord, error: selectError } = await supabase
        .from('external_work_package_submissions')
        .select('id')
        .eq('work_package_id', workPackageId)
        .eq('external_user_id', externalUserId)
        .eq('rfp_invitation_id', rfpInvitationId)
        .maybeSingle();

      if (selectError) {
        console.error('Error checking existing record:', selectError);
        return { success: false, error: `Fallback failed: ${selectError.message}` };
      }

      if (existingRecord) {
        console.log('Record exists, attempting UPDATE...');
        const { error: updateError } = await supabase
          .from('external_work_package_submissions')
          .update({
            pricing_data: upsertData.pricing_data,
            question_answers: upsertData.question_answers,
            status: upsertData.status,
            submitted_at: upsertData.submitted_at,
            updated_at: upsertData.updated_at
          })
          .eq('work_package_id', workPackageId)
          .eq('external_user_id', externalUserId)
          .eq('rfp_invitation_id', rfpInvitationId);

        if (updateError) {
          console.error('UPDATE failed:', updateError);
          return { success: false, error: `Update failed: ${updateError.message}` };
        }
      } else {
        console.log('Record does not exist, attempting INSERT...');
        const { error: insertError } = await supabase
          .from('external_work_package_submissions')
          .insert(upsertData);

        if (insertError) {
          console.error('INSERT failed:', insertError);
          return { success: false, error: `Insert failed: ${insertError.message}` };
        }
      }

      console.log('=== STACK DEPTH ERROR FALLBACK SUCCESS ===');
      
      // Manual board total refresh after successful fallback save
      await this.manualRefreshBoardTotal(rfpInvitationId);
      
      return { success: true };
    } catch (fallbackError) {
      console.error('=== STACK DEPTH ERROR FALLBACK FAILED ===');
      console.error('Fallback error:', fallbackError);
      return { success: false, error: 'All fallback strategies failed' };
    }
  }

  /**
   * Scan all form fields and collect their values (Deprecated - use direct DOM scanning instead)
   */
  static scanAllFields(): Record<string, any> {
    const fieldData: Record<string, any> = {};

    // Scan all input elements
    const inputs = document.querySelectorAll('input, textarea, select');
    
    inputs.forEach(element => {
      const input = element as HTMLInputElement;
      const field = input.name || input.dataset.field || input.id;
      
      if (!field || input.readOnly || input.disabled) return;

      let value: any;
      
      if (input.type === 'checkbox') {
        value = input.checked;
      } else if (input.type === 'radio') {
        if (input.checked) {
          value = input.value;
        } else {
          return; // Skip unchecked radio buttons
        }
      } else {
        value = input.value;
      }

      // Clean currency values
      if (field.includes('rate_') || ['fixed_price', 'total_amount', 'cap_amount'].includes(field)) {
        const cleanValue = value.toString().replace(/[^\d,.-]/g, '').replace(',', '.');
        const numericValue = parseFloat(cleanValue);
        if (!isNaN(numericValue) && numericValue > 0) {
          fieldData[field] = numericValue;
        }
      } else if (value && value.toString().trim()) {
        fieldData[field] = value;
      }
    });

    return fieldData;
  }

  /**
   * Manual board total refresh - called after successful submission save
   */
  private static async manualRefreshBoardTotal(rfpInvitationId: string): Promise<void> {
    try {
      console.log('=== Manual Board Total Refresh START ===');
      console.log('RFP Invitation ID:', rfpInvitationId);

      // Get RFP and Anbieter IDs from the invitation
      const { data: invitation, error: invitationError } = await supabase
        .from('rfp_invitations')
        .select('rfp_id, anbieter_id')
        .eq('id', rfpInvitationId)
        .single();

      if (invitationError || !invitation) {
        console.error('Failed to get RFP invitation details:', invitationError);
        return; // Don't fail the submission if board refresh fails
      }

      console.log('Found invitation details:', invitation);

      // Call the manual refresh function
      const { data: refreshResult, error: refreshError } = await supabase.rpc('manual_refresh_board_total', {
        _rfp_id: invitation.rfp_id,
        _anbieter_id: invitation.anbieter_id
      });

      if (refreshError) {
        console.error('Manual board total refresh failed:', refreshError);
        return; // Don't fail the submission if board refresh fails
      }

      console.log('=== Manual Board Total Refresh SUCCESS ===');
      console.log('Refresh result:', refreshResult);

    } catch (error) {
      console.error('=== Manual Board Total Refresh ERROR ===');
      console.error('Error during manual board total refresh:', error);
      // Don't throw - we don't want board refresh failures to break submission saves
    }
  }
}