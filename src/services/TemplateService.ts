/**
 * Template Service with Proper Isolation Architecture
 * Ensures template inheritance without backward sync contamination
 */

import { supabase } from '@/integrations/supabase/client';
import { StandardWorkPackage, TemplateData } from '@/types/workpackage';
import { ErrorHandler } from '@/utils/errorHandler';
import { toast } from '@/hooks/use-toast';

export interface TemplateContext {
  isTemplateEditing: boolean;
  templateType: 'matter' | 'company' | 'personal' | 'system';
  templateId: string;
}

export class TemplateService {
  /**
   * Save template data directly without backward sync
   * This preserves template isolation principles
   */
  static async saveTemplate(
    templateId: string,
    templateType: 'matter' | 'company' | 'personal' | 'system',
    templateData: TemplateData
  ): Promise<{ success: boolean; error?: string }> {
    try {
      console.log('🔍 [TemplateService.saveTemplate] Saving template:', {
        templateId,
        templateType,
        bucketsCount: templateData.buckets?.length,
        workPackagesCount: templateData.workPackages?.length
      });

      const tableName = this.getTableName(templateType);
      
      const { error } = await supabase
        .from(tableName as any)
        .update({
          phases: templateData,
          updated_at: new Date().toISOString()
        })
        .eq('id', templateId);

      if (error) {
        throw error;
      }

      toast({
        title: "Template gespeichert",
        description: "Die Template-Änderungen wurden erfolgreich gespeichert.",
        variant: "default"
      });

      return { success: true };
    } catch (error) {
      const handledError = ErrorHandler.handle(error, {
        title: "Fehler beim Speichern",
        description: "Das Template konnte nicht gespeichert werden."
      });
      
      return {
        success: false,
        error: handledError.message
      };
    }
  }

  /**
   * Save work package in template context (no backward sync)
   */
  static async saveWorkPackageInTemplate(
    templateId: string,
    templateType: 'matter' | 'company' | 'personal' | 'system',
    workPackage: StandardWorkPackage,
    allWorkPackages: StandardWorkPackage[],
    buckets: any[]
  ): Promise<{ success: boolean; error?: string; workPackage?: StandardWorkPackage }> {
    try {
      console.log('🔍 [TemplateService.saveWorkPackageInTemplate] Saving work package in template:', {
        templateId,
        templateType,
        workPackageId: workPackage.id,
        title: workPackage.title,
        pricing_type: workPackage.pricing_type,
        pricing_details: workPackage.pricing_details,
        total_amount: workPackage.pricing_details?.total_amount
      });

      // Update the work package in the array
      const updatedWorkPackages = allWorkPackages.map(wp => 
        wp.id === workPackage.id ? workPackage : wp
      );

      // DEBUG: Log the updated work packages array
      console.log('🔍 [TemplateService.saveWorkPackageInTemplate] Updated work packages array:', {
        updatedWorkPackagesCount: updatedWorkPackages.length,
        targetWorkPackage: updatedWorkPackages.find(wp => wp.id === workPackage.id),
        targetWorkPackagePricing: updatedWorkPackages.find(wp => wp.id === workPackage.id)?.pricing_details
      });

      // Save the entire template with updated work packages
      const templateData: TemplateData = {
        buckets,
        workPackages: updatedWorkPackages
      };

      const result = await this.saveTemplate(templateId, templateType, templateData);
      
      if (result.success) {
        return {
          success: true,
          workPackage
        };
      } else {
        return result;
      }
    } catch (error) {
      const handledError = ErrorHandler.handle(error, {
        title: "Fehler beim Speichern",
        description: "Das Arbeitspaket konnte nicht gespeichert werden."
      });
      
      return {
        success: false,
        error: handledError.message
      };
    }
  }

  /**
   * Load template data with proper type safety
   */
  static async loadTemplate(
    templateId: string,
    templateType: 'matter' | 'company' | 'personal' | 'system'
  ): Promise<{ data?: TemplateData; error?: string }> {
    try {
      const tableName = this.getTableName(templateType);
      
      const { data, error } = await supabase
        .from(tableName as any)
        .select('phases')
        .eq('id', templateId)
        .single();

      if (error) {
        throw error;
      }

      return { data: (data as any)?.phases };
    } catch (error) {
      const handledError = ErrorHandler.handle(error, {
        title: "Fehler beim Laden",
        description: "Das Template konnte nicht geladen werden."
      });
      
      return {
        error: handledError.message
      };
    }
  }

  /**
   * Create inheritance snapshot (forward-only)
   * Templates create snapshots for child templates without back-reference
   */
  static async createInheritanceSnapshot(
    sourceTemplateId: string,
    sourceTemplateType: 'matter' | 'company' | 'personal' | 'system',
    targetTemplateId: string,
    targetTemplateType: 'matter' | 'company' | 'personal' | 'system'
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Load source template
      const { data: sourceData, error: loadError } = await this.loadTemplate(
        sourceTemplateId,
        sourceTemplateType
      );

      if (loadError || !sourceData) {
        return { success: false, error: loadError || 'Source template not found' };
      }

      // Create snapshot in target (no parent reference to prevent backward sync)
      const result = await this.saveTemplate(targetTemplateId, targetTemplateType, sourceData);
      
      if (result.success) {
        console.log('🔍 [TemplateService.createInheritanceSnapshot] Created inheritance snapshot:', {
          from: `${sourceTemplateType}:${sourceTemplateId}`,
          to: `${targetTemplateType}:${targetTemplateId}`
        });
      }

      return result;
    } catch (error) {
      const handledError = ErrorHandler.handle(error, {
        title: "Fehler bei Template-Vererbung",
        description: "Die Template-Vererbung konnte nicht erstellt werden."
      });
      
      return {
        success: false,
        error: handledError.message
      };
    }
  }

  /**
   * Get the correct table name for template type
   */
  private static getTableName(templateType: 'matter' | 'company' | 'personal' | 'system'): string {
    switch (templateType) {
      case 'matter':
        return 'matter_templates';
      case 'company':
        return 'company_templates';
      case 'personal':
        return 'personal_templates';
      case 'system':
        return 'system_templates';
      default:
        throw new Error(`Unknown template type: ${templateType}`);
    }
  }

  /**
   * Detect if we're in template editing context
   */
  static detectTemplateContext(
    templateId?: string,
    mandateId?: string,
    templateType?: string
  ): TemplateContext | null {
    // If we have templateId but no mandateId, we're editing a template
    if (templateId && !mandateId && templateType) {
      return {
        isTemplateEditing: true,
        templateType: templateType as 'matter' | 'company' | 'personal' | 'system',
        templateId
      };
    }

    return null;
  }
}