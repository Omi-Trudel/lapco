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
   * Remove circular references from an object
   */
  private static removeCircularReferences(obj: any, seen = new WeakSet()): any {
    if (obj === null || typeof obj !== 'object') {
      return obj;
    }

    if (seen.has(obj)) {
      return null; // Remove circular reference
    }

    seen.add(obj);

    if (Array.isArray(obj)) {
      return obj.map(item => this.removeCircularReferences(item, seen));
    }

    const cleaned: Record<string, any> = {};
    for (const [key, value] of Object.entries(obj)) {
      // Skip values that look like circular reference markers
      if (typeof value === 'string' && value.includes('[Circular Reference')) {
        continue;
      }
      cleaned[key] = this.removeCircularReferences(value, seen);
    }

    return cleaned;
  }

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

      // Clean circular references from loaded data
      const cleanPricingData = this.removeCircularReferences(data.pricing_data);
      const cleanQuestionAnswers = this.removeCircularReferences(data.question_answers);

      // Combine pricing_data and question_answers into field_data
      const field_data: Record<string, any> = {};
      if (cleanPricingData && typeof cleanPricingData === 'object') {
        Object.assign(field_data, cleanPricingData);
      }
      if (cleanQuestionAnswers && typeof cleanQuestionAnswers === 'object') {
        Object.assign(field_data, cleanQuestionAnswers);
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
    try {
      // Clean circular references from input data first
      const cleanFieldData = this.removeCircularReferences(fieldData);

      // Separate pricing data from question answers
      const pricingFields = [
        'fixed_price', 'total_amount', 'cap_amount', 'hours_estimate',
        'rate_equity_partner', 'rate_partner', 'rate_counsel', 'rate_senior_associate',
        'rate_associate', 'rate_junior_associate', 'rate_associate_8', 'rate_associate_7',
        'rate_associate_6', 'rate_associate_5', 'rate_associate_4', 'rate_associate_3',
        'rate_associate_2', 'rate_associate_1'
      ];

      const pricing_data: Record<string, any> = {};
      const question_answers: Record<string, any> = {};

      Object.entries(cleanFieldData).forEach(([key, value]) => {
        if (pricingFields.includes(key)) {
          pricing_data[key] = value;
        } else {
          question_answers[key] = value;
        }
      });

      // Convert status for database
      const dbStatus = status === 'final' ? 'submitted' : 'draft';

      const { error } = await supabase
        .from('external_work_package_submissions')
        .upsert({
          work_package_id: workPackageId,
          external_user_id: externalUserId,
          rfp_invitation_id: rfpInvitationId,
          pricing_data,
          question_answers,
          status: dbStatus,
          submitted_at: status === 'final' ? new Date().toISOString() : null,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'work_package_id,external_user_id,rfp_invitation_id'
        });

      if (error) {
        console.error('Error saving submission:', error);
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error) {
      console.error('Failed to save submission:', error);
      return { success: false, error: 'Failed to save submission' };
    }
  }

  /**
   * Scan all form fields and collect their values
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