/**
 * Phase 3: Consolidated Service Layer
 * Clean, working unified services without complex typing issues
 */

import { supabase } from '@/integrations/supabase/client';
import { StandardWorkPackage, TemplateData } from '@/types/workpackage';

// Simple, working error handler
export class ConsolidatedErrorHandler {
  static handle(error: any, context = 'Operation') {
    console.error(`[${context}]`, error);
    const message = error?.message || 'An error occurred';
    return { error: message, data: null };
  }
}

// Working data service with proper Supabase types
export class ConsolidatedDataService {
  static async query<T>(table: string, options: {
    select?: string;
    filters?: Record<string, any>;
    limit?: number;
    orderBy?: { column: string; ascending?: boolean };
  } = {}) {
    try {
      let query = (supabase as any).from(table).select(options.select || '*');
      
      // Apply filters
      if (options.filters) {
        Object.entries(options.filters).forEach(([key, value]) => {
          query = query.eq(key, value);
        });
      }
      
      // Apply ordering
      if (options.orderBy) {
        query = query.order(options.orderBy.column, { 
          ascending: options.orderBy.ascending !== false 
        });
      }
      
      // Apply limit
      if (options.limit) {
        query = query.limit(options.limit);
      }
      
      const result = await query;
      return { data: result.data, error: result.error };
    } catch (error) {
      return ConsolidatedErrorHandler.handle(error, `Query ${table}`);
    }
  }

  static async getSingle<T>(table: string, id: string, select = '*') {
    try {
      const result = await (supabase as any)
        .from(table)
        .select(select)
        .eq('id', id)
        .maybeSingle();
      
      return { data: result.data, error: result.error };
    } catch (error) {
      return ConsolidatedErrorHandler.handle(error, `Get ${table}`);
    }
  }

  static async insert<T>(table: string, data: any) {
    try {
      const result = await (supabase as any)
        .from(table)
        .insert(data)
        .select();
      
      return { data: result.data, error: result.error };
    } catch (error) {
      return ConsolidatedErrorHandler.handle(error, `Insert ${table}`);
    }
  }

  static async update<T>(table: string, id: string, data: any) {
    try {
      const result = await (supabase as any)
        .from(table)
        .update(data)
        .eq('id', id)
        .select();
      
      return { data: result.data, error: result.error };
    } catch (error) {
      return ConsolidatedErrorHandler.handle(error, `Update ${table}`);
    }
  }

  static async delete(table: string, id: string) {
    try {
      const result = await (supabase as any)
        .from(table)
        .delete()
        .eq('id', id);
      
      return { data: null, error: result.error };
    } catch (error) {
      return ConsolidatedErrorHandler.handle(error, `Delete ${table}`);
    }
  }
}

// Work package operations
export class ConsolidatedWorkPackageService {
  static async getWorkPackages(context: 'template' | 'mandate' | 'external', contextId: string) {
    const tableMap = {
      template: 'work_package_templates',
      mandate: 'work_packages',
      external: 'external_work_package_submissions'
    };
    
    const table = tableMap[context];
    const filters = context === 'external' 
      ? { rfp_invitation_id: contextId }
      : context === 'template'
      ? { template_id: contextId }
      : { phase_id: contextId };

    return ConsolidatedDataService.query<StandardWorkPackage>(table, { filters });
  }

  static async saveWorkPackage(
    context: 'template' | 'mandate' | 'external', 
    workPackage: StandardWorkPackage, 
    contextId?: string
  ) {
    if (workPackage.id) {
      return this.updateWorkPackage(context, workPackage);
    } else {
      return this.createWorkPackage(context, workPackage, contextId);
    }
  }

  private static async createWorkPackage(
    context: 'template' | 'mandate' | 'external',
    workPackage: StandardWorkPackage,
    contextId?: string
  ) {
    const tableMap = {
      template: 'work_package_templates',
      mandate: 'work_packages', 
      external: 'external_work_package_submissions'
    };
    
    const table = tableMap[context];
    const data: any = {
      ...workPackage,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    if (context === 'external' && contextId) {
      data.rfp_invitation_id = contextId;
    }

    return ConsolidatedDataService.insert(table, data);
  }

  private static async updateWorkPackage(
    context: 'template' | 'mandate' | 'external',
    workPackage: StandardWorkPackage
  ) {
    const tableMap = {
      template: 'work_package_templates',
      mandate: 'work_packages',
      external: 'external_work_package_submissions'
    };
    
    const table = tableMap[context];
    const data = {
      ...workPackage,
      updated_at: new Date().toISOString()
    };

    return ConsolidatedDataService.update(table, workPackage.id, data);
  }
}

// Template operations
export class ConsolidatedTemplateService {
  static async getTemplateData(type: 'matter_template' | 'anbieter_board' | 'mandate_phases', id: string) {
    return ConsolidatedDataService.getSingle<TemplateData>(type, id);
  }

  static async saveTemplateData(
    type: 'matter_template' | 'anbieter_board' | 'mandate_phases', 
    id: string, 
    templateData: TemplateData
  ) {
    const data = {
      phases: JSON.stringify(templateData),
      updated_at: new Date().toISOString()
    };

    return ConsolidatedDataService.update(type, id, data);
  }
}

// Specialized service classes
export class ConsolidatedMandateService {
  static getMandatesForUser(userId: string, organizationId?: string) {
    const filters: Record<string, any> = { owner_id: userId };
    if (organizationId) {
      filters.organization_id = organizationId;
    }
    return ConsolidatedDataService.query('mandates', { filters });
  }

  static createMandate(data: any, userId: string) {
    return ConsolidatedDataService.insert('mandates', {
      ...data,
      owner_id: userId,
      created_at: new Date().toISOString()
    });
  }

  static updateMandate(id: string, data: any) {
    return ConsolidatedDataService.update('mandates', id, {
      ...data,
      updated_at: new Date().toISOString()
    });
  }

  static deleteMandate(id: string) {
    return ConsolidatedDataService.delete('mandates', id);
  }
}

export class ConsolidatedRFPService {
  static getRFPInvitations(anbieterId: string) {
    return ConsolidatedDataService.query('rfp_invitations', {
      filters: { anbieter_id: anbieterId }
    });
  }

  static submitProposal(invitationId: string) {
    return ConsolidatedDataService.update('rfp_invitations', invitationId, {
      status: 'submitted',
      submitted_at: new Date().toISOString()
    });
  }

  static updateInvitationStatus(invitationId: string, status: string) {
    return ConsolidatedDataService.update('rfp_invitations', invitationId, { status });
  }
}

export class ConsolidatedProviderService {
  static getProviders(organizationId?: string) {
    const filters = organizationId ? { organization_id: organizationId } : {};
    return ConsolidatedDataService.query('anbieter', { 
      filters,
      orderBy: { column: 'name', ascending: true }
    });
  }

  static createProvider(data: any) {
    return ConsolidatedDataService.insert('anbieter', {
      ...data,
      created_at: new Date().toISOString()
    });
  }

  static updateProvider(id: string, data: any) {
    return ConsolidatedDataService.update('anbieter', id, {
      ...data,
      updated_at: new Date().toISOString()
    });
  }

  static deleteProvider(id: string) {
    return ConsolidatedDataService.delete('anbieter', id);
  }
}

// Export convenience aliases
export const WorkPackageService = ConsolidatedWorkPackageService;
export const TemplateService = ConsolidatedTemplateService;
export const MandateService = ConsolidatedMandateService;
export const RFPService = ConsolidatedRFPService;
export const ProviderService = ConsolidatedProviderService;