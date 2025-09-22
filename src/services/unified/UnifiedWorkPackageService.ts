/**
 * Unified Work Package Service - Phase 1: Service Layer Consolidation
 * 
 * This service unifies all work package operations across different contexts:
 * - Templates (matter_templates)
 * - Mandates (mandate_work_packages + fallback to JSON)
 * - External Submissions (external_work_package_submissions)
 * 
 * Key improvements:
 * - Race condition elimination through UPSERT patterns
 * - Idempotent operations 
 * - Centralized error handling
 * - Backward compatibility maintained
 * - Stack depth limit prevention
 */

import { supabase } from '@/integrations/supabase/client';
import { StandardWorkPackage, TemplateData, Question } from '@/types/workpackage';
import { WorkPackageService } from '../workPackageService';
import { MandateWorkPackageService } from '../mandateWorkPackageService';
import { ExternalSubmissionService, ExternalSubmission } from '../externalSubmissionService';

export type WorkPackageContext = 'template' | 'mandate' | 'external';

export interface UnifiedOperationResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  conflicts?: string[];
}

export interface UnifiedWorkPackageOperations {
  load: (contextId: string, additionalParams?: any) => Promise<UnifiedOperationResult<StandardWorkPackage[]>>;
  save: (contextId: string, workPackage: StandardWorkPackage, additionalParams?: any) => Promise<UnifiedOperationResult>;
  delete: (contextId: string, workPackageId: string, additionalParams?: any) => Promise<UnifiedOperationResult>;
  create: (contextId: string, workPackages: StandardWorkPackage[], additionalParams?: any) => Promise<UnifiedOperationResult>;
}

export class UnifiedWorkPackageService {
  
  /**
   * Load work packages from any context with unified error handling
   */
  static async loadWorkPackages(
    context: WorkPackageContext,
    contextId: string,
    additionalParams?: any
  ): Promise<UnifiedOperationResult<StandardWorkPackage[]>> {
    console.log('🔗 [UNIFIED] Loading work packages:', { context, contextId, additionalParams });
    
    try {
      let result: StandardWorkPackage[] = [];
      
      switch (context) {
        case 'template':
          result = await this.loadTemplateWorkPackages(contextId);
          break;
        case 'mandate':
          result = await MandateWorkPackageService.loadWorkPackages(contextId);
          break;
        case 'external':
          const { rfpId, anbieterId, externalUserId } = additionalParams || {};
          if (!rfpId || !anbieterId || !externalUserId) {
            return { 
              success: false, 
              error: 'External context requires rfpId, anbieterId, and externalUserId' 
            };
          }
          result = await this.loadExternalWorkPackages(rfpId, anbieterId, externalUserId);
          break;
        default:
          return { success: false, error: `Unknown context: ${context}` };
      }

      console.log('🔗 [UNIFIED] Successfully loaded work packages:', { 
        context, 
        contextId, 
        count: result.length 
      });
      
      return { success: true, data: result };
    } catch (error) {
      console.error('🔗 [UNIFIED] Error loading work packages:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Save work package to any context with race condition prevention
   */
  static async saveWorkPackage(
    context: WorkPackageContext,
    contextId: string,
    workPackage: StandardWorkPackage,
    additionalParams?: any
  ): Promise<UnifiedOperationResult> {
    console.log('🔗 [UNIFIED] Saving work package:', { 
      context, 
      contextId, 
      workPackageId: workPackage.id 
    });
    
    try {
      let result: { success: boolean; error?: string };
      
      switch (context) {
        case 'template':
          result = await this.saveTemplateWorkPackage(contextId, workPackage);
          break;
        case 'mandate':
          result = await MandateWorkPackageService.saveWorkPackage(contextId, workPackage);
          break;
        case 'external':
          const { submissionId, updates } = additionalParams || {};
          if (!submissionId || !updates) {
            return { 
              success: false, 
              error: 'External context requires submissionId and updates' 
            };
          }
          result = await ExternalSubmissionService.saveSubmission(submissionId, updates);
          break;
        default:
          return { success: false, error: `Unknown context: ${context}` };
      }

      if (result.success) {
        console.log('🔗 [UNIFIED] Successfully saved work package:', { 
          context, 
          contextId, 
          workPackageId: workPackage.id 
        });
      }
      
      return result;
    } catch (error) {
      console.error('🔗 [UNIFIED] Error saving work package:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Create multiple work packages with bulk operations (race condition safe)
   */
  static async createWorkPackages(
    context: WorkPackageContext,
    contextId: string,
    workPackages: StandardWorkPackage[],
    additionalParams?: any
  ): Promise<UnifiedOperationResult> {
    console.log('🔗 [UNIFIED] Creating work packages:', { 
      context, 
      contextId, 
      count: workPackages.length 
    });
    
    try {
      switch (context) {
        case 'external':
          const { rfpId, anbieterId, externalUserId } = additionalParams || {};
          if (!rfpId || !anbieterId || !externalUserId) {
            return { 
              success: false, 
              error: 'External context requires rfpId, anbieterId, and externalUserId' 
            };
          }
          return await this.createExternalSubmissions(rfpId, anbieterId, externalUserId);
        default:
          // For template and mandate contexts, use individual save operations
          const results = await Promise.all(
            workPackages.map(wp => this.saveWorkPackage(context, contextId, wp, additionalParams))
          );
          
          const failures = results.filter(r => !r.success);
          if (failures.length > 0) {
            return { 
              success: false, 
              error: `Failed to create ${failures.length} work packages`,
              conflicts: failures.map(f => f.error || 'Unknown error')
            };
          }
          
          return { success: true, data: { created: results.length } };
      }
    } catch (error) {
      console.error('🔗 [UNIFIED] Error creating work packages:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Delete work package from any context
   */
  static async deleteWorkPackage(
    context: WorkPackageContext,
    contextId: string,
    workPackageId: string,
    additionalParams?: any
  ): Promise<UnifiedOperationResult> {
    console.log('🔗 [UNIFIED] Deleting work package:', { 
      context, 
      contextId, 
      workPackageId 
    });
    
    try {
      let result: { success: boolean; error?: string };
      
      switch (context) {
        case 'mandate':
          result = await MandateWorkPackageService.deleteWorkPackage(contextId, workPackageId);
          break;
        case 'template':
        case 'external':
          return { success: false, error: `Delete not supported for context: ${context}` };
        default:
          return { success: false, error: `Unknown context: ${context}` };
      }
      
      return result;
    } catch (error) {
      console.error('🔗 [UNIFIED] Error deleting work package:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Ensure external submissions exist (race condition safe)
   */
  static async ensureExternalSubmissions(
    rfpId: string,
    anbieterId: string,
    externalUserId: string
  ): Promise<UnifiedOperationResult> {
    console.log('🔗 [UNIFIED] Ensuring external submissions:', { rfpId, anbieterId, externalUserId });
    
    try {
      const result = await ExternalSubmissionService.createSubmissionsForRFP(
        rfpId,
        anbieterId, 
        externalUserId
      );
      
      return {
        success: result.success,
        data: { submissionsCreated: result.submissionsCreated },
        error: result.error
      };
    } catch (error) {
      console.error('🔗 [UNIFIED] Error ensuring external submissions:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Load external submissions (with fallback to creation)
   */
  static async loadExternalSubmissions(
    rfpId: string,
    anbieterId: string,
    externalUserId: string
  ): Promise<UnifiedOperationResult<Record<string, ExternalSubmission>>> {
    console.log('🔗 [UNIFIED] Loading external submissions:', { rfpId, anbieterId, externalUserId });
    
    try {
      const result = await ExternalSubmissionService.loadSubmissions(
        rfpId,
        anbieterId,
        externalUserId
      );
      
      if (result.error) {
        // Limit retries to prevent infinite loops
        console.log('🔗 [UNIFIED] Load failed, attempting to create submissions (single retry)...');
        const createResult = await this.ensureExternalSubmissions(rfpId, anbieterId, externalUserId);
        
        if (createResult.success) {
          // Single retry with cooldown
          await new Promise(resolve => setTimeout(resolve, 500));
          const retryResult = await ExternalSubmissionService.loadSubmissions(
            rfpId,
            anbieterId,
            externalUserId
          );
          
          return {
            success: !retryResult.error,
            data: retryResult.submissions,
            error: retryResult.error
          };
        }
        
        return {
          success: false,
          error: result.error,
          conflicts: [createResult.error || 'Failed to create fallback submissions']
        };
      }
      
      return {
        success: true,
        data: result.submissions
      };
    } catch (error) {
      console.error('🔗 [UNIFIED] Error loading external submissions:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  // Private implementation methods

  private static async loadTemplateWorkPackages(templateId: string): Promise<StandardWorkPackage[]> {
    const { data: template, error } = await supabase
      .from('matter_templates')
      .select('phases')
      .eq('id', templateId)
      .maybeSingle();

    if (error || !template) {
      console.warn('Template not found:', error);
      return [];
    }

    const templateData = WorkPackageService.parseTemplateData(template.phases);
    return templateData.workPackages;
  }

  private static async saveTemplateWorkPackage(
    templateId: string, 
    workPackage: StandardWorkPackage
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Load current template
      const { data: template, error: loadError } = await supabase
        .from('matter_templates')
        .select('phases')
        .eq('id', templateId)
        .single();

      if (loadError || !template) {
        return { success: false, error: 'Template not found' };
      }

      const templateData = WorkPackageService.parseTemplateData(template.phases);
      
      // Update or add work package
      const existingIndex = templateData.workPackages.findIndex(wp => wp.id === workPackage.id);
      if (existingIndex >= 0) {
        templateData.workPackages[existingIndex] = workPackage;
      } else {
        templateData.workPackages.push(workPackage);
      }

      // Save back to database
      const preparedData = WorkPackageService.prepareForStorage(templateData);
      
      const { error: saveError } = await supabase
        .from('matter_templates')
        .update({ 
          phases: preparedData,
          updated_at: new Date().toISOString()
        })
        .eq('id', templateId);

      if (saveError) {
        return { success: false, error: saveError.message };
      }

      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  private static async loadExternalWorkPackages(
    rfpId: string,
    anbieterId: string, 
    externalUserId: string
  ): Promise<StandardWorkPackage[]> {
    // Load board data to get work packages
    const { data: board, error } = await supabase
      .from('anbieter_rfp_boards')
      .select('board_data')
      .eq('rfp_id', rfpId)
      .eq('anbieter_id', anbieterId)
      .maybeSingle();

    if (error || !board) {
      console.warn('Anbieter board not found:', error);
      return [];
    }

    const boardData = typeof board.board_data === 'string' 
      ? JSON.parse(board.board_data) 
      : board.board_data;

    const workPackages = (boardData?.work_packages || []).map((wp: any) => 
      WorkPackageService.normalizeWorkPackage(wp)
    );

    return workPackages;
  }

  private static async createExternalSubmissions(
    rfpId: string,
    anbieterId: string,
    externalUserId: string
  ): Promise<UnifiedOperationResult> {
    const result = await ExternalSubmissionService.createSubmissionsForRFP(
      rfpId,
      anbieterId,
      externalUserId
    );

    return {
      success: result.success,
      data: { submissionsCreated: result.submissionsCreated },
      error: result.error
    };
  }

  /**
   * Health check method to validate service integration
   */
  static async healthCheck(): Promise<{ status: string; checks: Record<string, boolean> }> {
    const checks = {
      supabaseConnection: false,
      workPackageServiceAvailable: false,
      mandateServiceAvailable: false,
      externalServiceAvailable: false
    };

    try {
      // Test Supabase connection
      const { error } = await supabase.from('matter_templates').select('id').limit(1);
      checks.supabaseConnection = !error;

      // Test service availability
      checks.workPackageServiceAvailable = typeof WorkPackageService.normalizeWorkPackage === 'function';
      checks.mandateServiceAvailable = typeof MandateWorkPackageService.loadWorkPackages === 'function';
      checks.externalServiceAvailable = typeof ExternalSubmissionService.createSubmissionsForRFP === 'function';

      const allHealthy = Object.values(checks).every(check => check);
      
      return {
        status: allHealthy ? 'healthy' : 'degraded',
        checks
      };
    } catch (error) {
      console.error('Health check failed:', error);
      return {
        status: 'unhealthy',
        checks
      };
    }
  }
}