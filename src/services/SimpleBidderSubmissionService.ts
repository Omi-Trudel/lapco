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
   * Save all field data with specified status
   */
  static async saveSubmission(
    workPackageId: string, 
    externalUserId: string, 
    rfpInvitationId: string,
    fieldData: Record<string, any>,
    status: 'draft' | 'final'
  ): Promise<{ success: boolean; error?: string }> {
    console.log('=== SimpleBidderSubmissionService.saveSubmission START ===');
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
          'rate_associate_2', 'rate_associate_1'
        ];

        Object.entries(fieldData).forEach(([key, value]) => {
          if (pricingFields.includes(key)) {
            pricing_data[key] = value;
          } else if (key !== 'pricing_data' && key !== 'question_answers') {
            question_answers[key] = value;
          }
        });
        
        console.log('Separated data:', {
          pricing_data_keys: Object.keys(pricing_data),
          question_answers_keys: Object.keys(question_answers)
        });
      }

      // Keep status as-is - database accepts 'final' directly
      const dbStatus = status;

      const upsertData = {
        work_package_id: workPackageId,
        external_user_id: externalUserId,
        rfp_invitation_id: rfpInvitationId,
        pricing_data,
        question_answers,
        status: dbStatus,
        submitted_at: status === 'final' ? new Date().toISOString() : null,
        updated_at: new Date().toISOString()
      };

      console.log('Attempting database UPSERT with data:', {
        ...upsertData,
        pricing_data_size: JSON.stringify(pricing_data).length,
        question_answers_size: JSON.stringify(question_answers).length
      });

      // Try the upsert operation with detailed error handling
      const { error } = await supabase
        .from('external_work_package_submissions')
        .upsert(upsertData, {
          onConflict: 'work_package_id,external_user_id,rfp_invitation_id'
        });

      if (error) {
        console.error('=== DATABASE ERROR DETAILS ===');
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        console.error('Error details:', error.details);
        console.error('Error hint:', error.hint);
        
        // Handle PostgreSQL stack depth error specifically
        if (error.code === '54001' || error.message?.includes('stack depth limit exceeded')) {
          console.error('STACK DEPTH ERROR DETECTED - Attempting fallback strategy');
          return await this.handleStackDepthError(workPackageId, externalUserId, rfpInvitationId, upsertData);
        }
        
        return { success: false, error: error.message };
      }

      console.log('=== SimpleBidderSubmissionService.saveSubmission SUCCESS ===');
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
}