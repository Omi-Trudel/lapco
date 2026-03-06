/**
 * Service for managing individual mandate work packages
 * Provides CRUD operations with JSON fallback for backward compatibility
 */

import { supabase } from '@/integrations/supabase/client';
import { StandardWorkPackage, Question } from '@/types/workpackage';
import { WorkPackageService } from './workPackageService';
import { generateTimesheetCode } from '@/utils/timesheetCodeGenerator';

export interface MandateWorkPackageRow {
  id: string;
  mandate_id: string;
  work_package_id: string;
  title: string;
  description?: string;
  phase_id?: string;
  bucket_id?: string;
  position: number;
  status: string;
  owner_id?: string;
  deadline?: string;
  in_scope: string[];
  out_of_scope: string[];
  questions: any; // JSONB data from database
  assumptions?: string;
  pricing_type: string;
  fee_model?: string;
  pricing?: string;
  currency: string;
  pricing_details: any;
  external_comments?: string;
  created_at?: string;
  updated_at?: string;
  last_synced_at?: string;
  sync_version: number;
  wip_total_billed?: number; // WIP tracking - cached total from timesheet_items
  wip_last_updated_at?: string; // Last timesheet import date
  timesheet_code?: string; // Format: {PhaseNumber}.{WorkPackageNumber}
}

export class MandateWorkPackageService {
  
  /**
   * Load work packages for a mandate from both individual table and JSON fallback
   */
  static async loadWorkPackages(mandateId: string): Promise<StandardWorkPackage[]> {
    try {
      // First try to load from individual table
      const { data: individualWorkPackages, error: individualError } = await supabase
        .from('mandate_work_packages')
        .select('*')
        .eq('mandate_id', mandateId)
        .order('position');

      if (individualError) {
        console.warn('Error loading individual work packages:', individualError);
      }

      // Also load from JSON template as fallback
      const { data: template, error: templateError } = await supabase
        .from('matter_templates')
        .select('phases')
        .eq('mandate_id', mandateId)
        .maybeSingle();

      if (templateError) {
        console.warn('Error loading template work packages:', templateError);
      }

      const individualWPs = individualWorkPackages?.map(this.rowToStandardWorkPackage) || [];
      const templateWPs = template?.phases ? 
        WorkPackageService.parseTemplateData(template.phases).workPackages : [];

      // Merge, preferring individual work packages for any duplicates
      const mergedWPs = this.mergeWorkPackages(individualWPs, templateWPs);
      
      return mergedWPs;
    } catch (error) {
      console.error('Error in loadWorkPackages:', error);
      return [];
    }
  }

  /**
   * Save individual work package
   */
  static async saveWorkPackage(
    mandateId: string, 
    workPackage: StandardWorkPackage
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Load template to get buckets and work packages for timesheet code calculation
      const { data: template } = await supabase
        .from('matter_templates')
        .select('phases')
        .eq('mandate_id', mandateId)
        .maybeSingle();

      let timesheetCode: string | undefined;
      if (template?.phases) {
        const { buckets, workPackages } = WorkPackageService.parseTemplateData(template.phases);
        timesheetCode = generateTimesheetCode(workPackage.id, buckets, workPackages);
      }

      const row = this.standardWorkPackageToRow(mandateId, workPackage, timesheetCode);
      
      const { error } = await supabase
        .from('mandate_work_packages')
        .upsert(row, {
          onConflict: 'mandate_id,work_package_id'
        });

      if (error) {
        console.error('Error saving work package:', error);
        return { success: false, error: error.message };
      }

      // TODO: Sync back to JSON template for backward compatibility
      await this.syncToTemplate(mandateId);

      return { success: true };
    } catch (error) {
      console.error('Error in saveWorkPackage:', error);
      return { success: false, error: String(error) };
    }
  }

  /**
   * Delete work package
   */
  static async deleteWorkPackage(
    mandateId: string, 
    workPackageId: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase
        .from('mandate_work_packages')
        .delete()
        .eq('mandate_id', mandateId)
        .eq('work_package_id', workPackageId);

      if (error) {
        console.error('Error deleting work package:', error);
        return { success: false, error: error.message };
      }

      // Sync back to JSON template
      await this.syncToTemplate(mandateId);

      return { success: true };
    } catch (error) {
      console.error('Error in deleteWorkPackage:', error);
      return { success: false, error: String(error) };
    }
  }

  /**
   * Convert database row to StandardWorkPackage
   */
  private static rowToStandardWorkPackage(row: MandateWorkPackageRow): StandardWorkPackage {
    return {
      id: row.work_package_id,
      title: row.title,
      description: row.description || '',
      phase_id: row.phase_id,
      bucket_id: row.bucket_id,
      position: row.position,
      status: row.status as "open" | "in_progress" | "done",
      owner_id: row.owner_id,
      deadline: row.deadline,
      in_scope: row.in_scope,
      out_of_scope: row.out_of_scope,
      questions: Array.isArray(row.questions) ? 
        (row.questions as any[]).map((q: any) => ({
          id: q.id || `q_${Date.now()}_${Math.random()}`,
          text: q.text || '',
          type: q.type || 'text',
          required: q.required || false,
          ...(q.options && { options: [...q.options] })
        })) : [],
      assumptions: row.assumptions || '',
      pricing_type: row.pricing_type as "aufwand" | "festpreis" | "cap",
      fee_model: row.fee_model as "Aufwand" | "Festpreis" | "Cap" | undefined,
      pricing: row.pricing,
      currency: row.currency,
      pricing_details: row.pricing_details || {
        currency: row.currency,
        hourly_rates: {},
        total_amount: null,
        cap_amount: null
      },
      external_comments: row.external_comments,
      created_at: row.created_at,
      updated_at: row.updated_at,
      wip_total_billed: row.wip_total_billed || undefined,
      wip_last_updated_at: row.wip_last_updated_at || undefined,
      timesheet_code: row.timesheet_code
    };
  }

  /**
   * Convert StandardWorkPackage to database row
   */
  private static standardWorkPackageToRow(
    mandateId: string, 
    wp: StandardWorkPackage,
    timesheetCode?: string
  ): Omit<MandateWorkPackageRow, 'id' | 'created_at' | 'updated_at' | 'last_synced_at'> {
    return {
      mandate_id: mandateId,
      work_package_id: wp.id,
      title: wp.title,
      description: wp.description,
      phase_id: wp.phase_id,
      bucket_id: wp.bucket_id,
      position: wp.position,
      status: wp.status,
      owner_id: wp.owner_id,
      deadline: wp.deadline,
      in_scope: wp.in_scope,
      out_of_scope: wp.out_of_scope,
      questions: Array.isArray(wp.questions) ? 
        wp.questions.map((q: Question) => ({
          id: q.id || `q_${Date.now()}_${Math.random()}`,
          text: q.text || '',
          type: q.type || 'text',
          required: q.required || false,
          document_upload_enabled: q.document_upload_enabled || false,
          ...(q.options && { options: [...q.options] })
        })) as any : [], // Store full Question objects in JSONB
      assumptions: wp.assumptions,
      pricing_type: wp.pricing_type,
      fee_model: wp.fee_model as "Aufwand" | "Festpreis" | "Cap" | undefined,
      pricing: wp.pricing,
      currency: wp.currency,
      pricing_details: wp.pricing_details,
      external_comments: wp.external_comments,
      timesheet_code: timesheetCode || wp.timesheet_code,
      sync_version: Date.now() // Simple versioning
    };
  }

  /**
   * Merge individual and template work packages, preferring individual
   */
  private static mergeWorkPackages(
    individualWPs: StandardWorkPackage[], 
    templateWPs: StandardWorkPackage[]
  ): StandardWorkPackage[] {
    const individualIds = new Set(individualWPs.map(wp => wp.id));
    const templateOnlyWPs = templateWPs.filter(wp => !individualIds.has(wp.id));
    
    return [...individualWPs, ...templateOnlyWPs].sort((a, b) => a.position - b.position);
  }

  /**
   * Sync individual work packages back to JSON template for backward compatibility
   * This is a simplified implementation for Phase 1
   */
  private static async syncToTemplate(mandateId: string): Promise<void> {
    try {
      // Load all work packages from individual table
      const { data: individualWPs } = await supabase
        .from('mandate_work_packages')
        .select('*')
        .eq('mandate_id', mandateId)
        .order('position');

      if (!individualWPs?.length) return;

      // Load current template to get buckets
      const { data: template } = await supabase
        .from('matter_templates')
        .select('phases')
        .eq('mandate_id', mandateId)
        .maybeSingle();

      if (!template) return;

      const currentTemplate = WorkPackageService.parseTemplateData(template.phases);
      
      // Update work packages in template while preserving buckets
      const updatedWPs = individualWPs.map(this.rowToStandardWorkPackage);
      const updatedTemplate = {
        buckets: currentTemplate.buckets,
        workPackages: updatedWPs
      };

      // Save back to JSON
      const preparedData = WorkPackageService.prepareForStorage(updatedTemplate);
      
      await supabase
        .from('matter_templates')
        .update({ 
          phases: preparedData,
          updated_at: new Date().toISOString()
        })
        .eq('mandate_id', mandateId);

    } catch (error) {
      console.warn('Error syncing to template:', error);
      // Don't throw - this is a background sync operation
    }
  }
}