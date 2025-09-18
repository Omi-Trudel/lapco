/**
 * Consolidated Template Service - Phase 1: Service Layer Consolidation
 * 
 * Provides template-specific operations for all template types:
 * - System Templates
 * - Company Templates  
 * - Personal Templates
 * - Matter Templates
 */

import { ConsolidatedDataService } from './ConsolidatedDataService';
import { WorkPackageService } from '../workPackageService';
import { TemplateData } from '@/types/workpackage';

export type TemplateType = 'system' | 'company' | 'personal' | 'matter';

export interface TemplateMetadata {
  id: string;
  name: string;
  description?: string;
  template_type: TemplateType;
  created_at?: string;
  updated_at?: string;
}

export class ConsolidatedTemplateService {
  
  /**
   * Get template data for any template type
   */
  static async getTemplateData(
    type: TemplateType,
    id: string
  ): Promise<{ success: boolean; data?: TemplateData; error?: string }> {
    console.log('🔗 [CONSOLIDATED_TEMPLATE] Getting template data:', { type, id });
    
    try {
      const tableName = this.getTableName(type);
      const response = await ConsolidatedDataService.getSingle(tableName, id);
      
      if (!response.success || !response.data) {
        return {
          success: false,
          error: response.error || 'Template not found'
        };
      }

      // Parse the phases data into TemplateData format
      const templateData = WorkPackageService.parseTemplateData(response.data.phases);
      
      return {
        success: true,
        data: templateData
      };
    } catch (error) {
      console.error('🔗 [CONSOLIDATED_TEMPLATE] Error getting template data:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Save template data for any template type
   */
  static async saveTemplateData(
    type: TemplateType,
    id: string,
    templateData: TemplateData
  ): Promise<{ success: boolean; error?: string }> {
    console.log('🔗 [CONSOLIDATED_TEMPLATE] Saving template data:', { type, id });
    
    try {
      const tableName = this.getTableName(type);
      const preparedData = WorkPackageService.prepareForStorage(templateData);
      
      const response = await ConsolidatedDataService.update(tableName, id, {
        phases: preparedData,
        updated_at: new Date().toISOString()
      });
      
      return {
        success: response.success,
        error: response.error
      };
    } catch (error) {
      console.error('🔗 [CONSOLIDATED_TEMPLATE] Error saving template data:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Get template metadata
   */
  static async getTemplateMetadata(
    type: TemplateType,
    id: string
  ): Promise<{ success: boolean; data?: TemplateMetadata; error?: string }> {
    console.log('🔗 [CONSOLIDATED_TEMPLATE] Getting template metadata:', { type, id });
    
    try {
      const tableName = this.getTableName(type);
      const response = await ConsolidatedDataService.getSingle(
        tableName, 
        id, 
        'id, name, description, created_at, updated_at'
      );
      
      if (!response.success || !response.data) {
        return {
          success: false,
          error: response.error || 'Template not found'
        };
      }

      const metadata: TemplateMetadata = {
        ...response.data,
        template_type: type
      };
      
      return {
        success: true,
        data: metadata
      };
    } catch (error) {
      console.error('🔗 [CONSOLIDATED_TEMPLATE] Error getting template metadata:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Create a new template
   */
  static async createTemplate(
    type: TemplateType,
    templateData: Partial<TemplateMetadata> & { phases: TemplateData }
  ): Promise<{ success: boolean; data?: { id: string }; error?: string }> {
    console.log('🔗 [CONSOLIDATED_TEMPLATE] Creating new template:', { type });
    
    try {
      const tableName = this.getTableName(type);
      const preparedPhases = WorkPackageService.prepareForStorage(templateData.phases);
      
      const response = await ConsolidatedDataService.insert(tableName, {
        name: templateData.name,
        description: templateData.description,
        phases: preparedPhases,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
      
      return {
        success: response.success,
        data: response.success && response.data ? { id: response.data.id } : undefined,
        error: response.error
      };
    } catch (error) {
      console.error('🔗 [CONSOLIDATED_TEMPLATE] Error creating template:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Delete a template
   */
  static async deleteTemplate(
    type: TemplateType,
    id: string
  ): Promise<{ success: boolean; error?: string }> {
    console.log('🔗 [CONSOLIDATED_TEMPLATE] Deleting template:', { type, id });
    
    try {
      const tableName = this.getTableName(type);
      const response = await ConsolidatedDataService.delete(tableName, id);
      
      return {
        success: response.success,
        error: response.error
      };
    } catch (error) {
      console.error('🔗 [CONSOLIDATED_TEMPLATE] Error deleting template:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * List templates of a specific type
   */
  static async listTemplates(
    type: TemplateType,
    filters: Record<string, any> = {}
  ): Promise<{ success: boolean; data?: TemplateMetadata[]; error?: string }> {
    console.log('🔗 [CONSOLIDATED_TEMPLATE] Listing templates:', { type, filters });
    
    try {
      const tableName = this.getTableName(type);
      const response = await ConsolidatedDataService.query(tableName, {
        select: 'id, name, description, created_at, updated_at',
        filters,
        orderBy: { column: 'updated_at', ascending: false }
      });
      
      if (!response.success) {
        return {
          success: false,
          error: response.error
        };
      }

      const templates: TemplateMetadata[] = (response.data || []).map(item => ({
        ...item,
        template_type: type
      }));
      
      return {
        success: true,
        data: templates
      };
    } catch (error) {
      console.error('🔗 [CONSOLIDATED_TEMPLATE] Error listing templates:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Get the correct table name for a template type
   */
  private static getTableName(type: TemplateType): string {
    const tableMap: Record<TemplateType, string> = {
      system: 'system_templates',
      company: 'company_templates', 
      personal: 'personal_templates',
      matter: 'matter_templates'
    };
    
    return tableMap[type];
  }
}