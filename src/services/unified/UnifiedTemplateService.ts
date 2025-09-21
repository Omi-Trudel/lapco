import { supabase } from "@/integrations/supabase/client";
import { ErrorHandler } from '@/utils/errorHandler';
import type { TemplateData, StandardWorkPackage, StandardBucket } from '@/types/workpackage';

/**
 * Unified Template Service
 * Handles all template types (matter, rfp, proposal) through a single interface
 */

export type TemplateType = 'matter' | 'rfp' | 'proposal';

// Database row type (with Json for phases)
interface UnifiedTemplateRow {
  id: string;
  template_type: string;
  parent_template_id?: string | null;
  matter_id?: string | null;
  anbieter_id?: string | null;
  organization_id: string;
  created_by: string;
  owner_id?: string | null;
  name: string;
  description?: string | null;
  matter_type?: string | null;
  phases: any; // JSONB from database
  status: string;
  visibility: string;
  source_template_type?: string | null;
  source_template_id?: string | null;
  created_at: string;
  updated_at: string;
}

// Application interface (with typed TemplateData)
export interface UnifiedTemplate {
  id: string;
  template_type: TemplateType;
  parent_template_id?: string | null;
  matter_id?: string | null;
  anbieter_id?: string | null;
  organization_id: string;
  created_by: string;
  owner_id?: string | null;
  name: string;
  description?: string | null;
  matter_type?: string | null;
  phases: TemplateData;
  status: 'active' | 'inactive' | 'archived';
  visibility: 'public' | 'private' | 'organization';
  source_template_type?: string | null;
  source_template_id?: string | null;
  created_at: string;
  updated_at: string;
}

// Helper function to convert database row to typed interface
function mapRowToTemplate(row: UnifiedTemplateRow): UnifiedTemplate {
  return {
    ...row,
    template_type: row.template_type as TemplateType,
    phases: row.phases as TemplateData,
    status: row.status as 'active' | 'inactive' | 'archived',
    visibility: row.visibility as 'public' | 'private' | 'organization'
  };
}

export interface CreateTemplateParams {
  template_type: TemplateType;
  name: string;
  description?: string;
  matter_type?: string;
  phases?: TemplateData;
  parent_template_id?: string;
  matter_id?: string;
  anbieter_id?: string;
  organization_id: string;
  visibility?: 'public' | 'private' | 'organization';
  source_template_type?: string;
  source_template_id?: string;
}

export class UnifiedTemplateService {
  /**
   * Get templates by type with optional filters
   */
  static async getTemplatesByType(
    templateType: TemplateType,
    filters: {
      organization_id?: string;
      matter_id?: string;
      anbieter_id?: string;
      status?: string;
      limit?: number;
    } = {}
  ): Promise<{ data: UnifiedTemplate[] | null; error: any | null }> {
    try {
      let query = supabase
        .from('unified_templates')
        .select('*')
        .eq('template_type', templateType);

      // Apply filters
      if (filters.organization_id) {
        query = query.eq('organization_id', filters.organization_id);
      }
      if (filters.matter_id) {
        query = query.eq('matter_id', filters.matter_id);
      }
      if (filters.anbieter_id) {
        query = query.eq('anbieter_id', filters.anbieter_id);
      }
      if (filters.status) {
        query = query.eq('status', filters.status);
      }
      if (filters.limit) {
        query = query.limit(filters.limit);
      }

      query = query.order('created_at', { ascending: false });

      const { data, error } = await query;
      
      if (error) {
        return { data: null, error: ErrorHandler.handleSupabaseError(error) };
      }
      
      return { data: data.map(mapRowToTemplate), error: null };
    } catch (error) {
      return { 
        data: null, 
        error: ErrorHandler.handle(error, { logError: true, showToast: false }) 
      };
    }
  }

  /**
   * Get a single template by ID
   */
  static async getTemplate(id: string): Promise<{ data: UnifiedTemplate | null; error: any | null }> {
    try {
      const { data, error } = await supabase
        .from('unified_templates')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        return { data: null, error: ErrorHandler.handleSupabaseError(error) };
      }

      return { data: mapRowToTemplate(data), error: null };
    } catch (error) {
      return { 
        data: null, 
        error: ErrorHandler.handle(error, { logError: true, showToast: false }) 
      };
    }
  }

  /**
   * Create a new template
   */
  static async createTemplate(params: CreateTemplateParams): Promise<{ data: UnifiedTemplate | null; error: any | null }> {
    try {
      const templateData = {
        template_type: params.template_type,
        name: params.name,
        description: params.description,
        matter_type: params.matter_type,
        phases: JSON.stringify(params.phases || { buckets: [], workPackages: [] }),
        parent_template_id: params.parent_template_id,
        matter_id: params.matter_id,
        anbieter_id: params.anbieter_id,
        organization_id: params.organization_id,
        created_by: (await supabase.auth.getUser()).data.user?.id,
        visibility: params.visibility || 'private',
        source_template_type: params.source_template_type,
        source_template_id: params.source_template_id,
        status: 'active'
      };

      const { data, error } = await supabase
        .from('unified_templates')
        .insert(templateData)
        .select()
        .single();

      if (error) {
        return { data: null, error: ErrorHandler.handleSupabaseError(error) };
      }

      return { data: mapRowToTemplate(data), error: null };
    } catch (error) {
      return { 
        data: null, 
        error: ErrorHandler.handle(error, { logError: true, showToast: false }) 
      };
    }
  }

  /**
   * Update an existing template
   */
  static async updateTemplate(
    id: string, 
    updates: Partial<UnifiedTemplate>
  ): Promise<{ data: UnifiedTemplate | null; error: any | null }> {
    try {
      // Convert TemplateData to JSON if phases are being updated
      const dbUpdates: any = { ...updates };
      if (updates.phases) {
        dbUpdates.phases = JSON.stringify(updates.phases);
      }

      const { data, error } = await supabase
        .from('unified_templates')
        .update(dbUpdates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        return { data: null, error: ErrorHandler.handleSupabaseError(error) };
      }

      return { data: mapRowToTemplate(data), error: null };
    } catch (error) {
      return { 
        data: null, 
        error: ErrorHandler.handle(error, { logError: true, showToast: false }) 
      };
    }
  }

  /**
   * Create RFP template from Matter template
   */
  static async createRFPFromMatter(
    matterTemplateId: string,
    matterId: string,
    name: string,
    description?: string
  ): Promise<{ data: UnifiedTemplate | null; error: any | null }> {
    try {
      // Get the matter template
      const { data: matterTemplate, error: fetchError } = await this.getTemplate(matterTemplateId);
      if (fetchError || !matterTemplate) {
        return { data: null, error: fetchError || 'Matter template not found' };
      }

      // Create RFP template
      return await this.createTemplate({
        template_type: 'rfp',
        name,
        description,
        matter_type: matterTemplate.matter_type,
        phases: matterTemplate.phases,
        parent_template_id: matterTemplateId,
        matter_id: matterId,
        organization_id: matterTemplate.organization_id,
        visibility: 'private'
      });
    } catch (error) {
      return { 
        data: null, 
        error: ErrorHandler.handle(error, { logError: true, showToast: false }) 
      };
    }
  }

  /**
   * Create Proposal template from RFP template (for specific anbieter)
   */
  static async createProposalFromRFP(
    rfpTemplateId: string,
    anbieterId: string,
    matterId: string,
    name: string,
    description?: string
  ): Promise<{ data: UnifiedTemplate | null; error: any | null }> {
    try {
      // Get the RFP template
      const { data: rfpTemplate, error: fetchError } = await this.getTemplate(rfpTemplateId);
      if (fetchError || !rfpTemplate) {
        return { data: null, error: fetchError || 'RFP template not found' };
      }

      // Create Proposal template (ringfenced for this anbieter)
      return await this.createTemplate({
        template_type: 'proposal',
        name,
        description,
        matter_type: rfpTemplate.matter_type,
        phases: rfpTemplate.phases,
        parent_template_id: rfpTemplateId,
        matter_id: matterId,
        anbieter_id: anbieterId,
        organization_id: rfpTemplate.organization_id,
        visibility: 'private'
      });
    } catch (error) {
      return { 
        data: null, 
        error: ErrorHandler.handle(error, { logError: true, showToast: false }) 
      };
    }
  }

  /**
   * Get template hierarchy (parent and children)
   */
  static async getTemplateHierarchy(
    templateId: string
  ): Promise<{ data: { parent?: UnifiedTemplate; children: UnifiedTemplate[] } | null; error: any | null }> {
    try {
      const { data: template, error: templateError } = await this.getTemplate(templateId);
      if (templateError || !template) {
        return { data: null, error: templateError || 'Template not found' };
      }

      // Get parent if exists
      let parent: UnifiedTemplate | undefined;
      if (template.parent_template_id) {
        const { data: parentTemplate } = await this.getTemplate(template.parent_template_id);
        if (parentTemplate) {
          parent = parentTemplate;
        }
      }

      // Get children
      const { data: children } = await this.getTemplatesByType(template.template_type, {
        organization_id: template.organization_id
      });

      const childTemplates = children?.filter(t => t.parent_template_id === templateId) || [];

      return {
        data: {
          parent,
          children: childTemplates
        },
        error: null
      };
    } catch (error) {
      return { 
        data: null, 
        error: ErrorHandler.handle(error, { logError: true, showToast: false }) 
      };
    }
  }

  /**
   * Delete a template
   */
  static async deleteTemplate(id: string): Promise<{ error: any | null }> {
    try {
      const { error } = await supabase
        .from('unified_templates')
        .delete()
        .eq('id', id);

      if (error) {
        return { error: ErrorHandler.handleSupabaseError(error) };
      }

      return { error: null };
    } catch (error) {
      return { 
        error: ErrorHandler.handle(error, { logError: true, showToast: false }) 
      };
    }
  }

  /**
   * Archive a template instead of deleting
   */
  static async archiveTemplate(id: string): Promise<{ data: UnifiedTemplate | null; error: any | null }> {
    return this.updateTemplate(id, { status: 'archived' });
  }

  /**
   * Legacy compatibility methods for backward compatibility
   */

  // For matter_templates compatibility
  static async getMatterTemplateByMandateId(mandateId: string): Promise<{ data: UnifiedTemplate | null; error: any | null }> {
    try {
      const { data, error } = await supabase
        .from('unified_templates')
        .select('*')
        .eq('template_type', 'rfp')
        .eq('matter_id', mandateId)
        .single();

      if (error) {
        return { data: null, error: ErrorHandler.handleSupabaseError(error) };
      }

      return { data: mapRowToTemplate(data), error: null };
    } catch (error) {
      return { 
        data: null, 
        error: ErrorHandler.handle(error, { logError: true, showToast: false }) 
      };
    }
  }

  // For anbieter_rfp_boards compatibility
  static async getProposalTemplate(matterId: string, anbieterId: string): Promise<{ data: UnifiedTemplate | null; error: any | null }> {
    try {
      const { data, error } = await supabase
        .from('unified_templates')
        .select('*')
        .eq('template_type', 'proposal')
        .eq('matter_id', matterId)
        .eq('anbieter_id', anbieterId)
        .single();

      if (error) {
        return { data: null, error: ErrorHandler.handleSupabaseError(error) };
      }

      return { data: mapRowToTemplate(data), error: null };
    } catch (error) {
      return { 
        data: null, 
        error: ErrorHandler.handle(error, { logError: true, showToast: false }) 
      };
    }
  }
}