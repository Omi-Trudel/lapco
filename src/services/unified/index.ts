/**
 * Phase 3: Consolidated Service Layer
 * Unified exports for all consolidated services
 */

// Core unified services
export { 
  UnifiedDataService,
  type UnifiedQueryOptions,
  type UnifiedApiResponse,
  type BatchOperation
} from './UnifiedDataService';

export { 
  UnifiedQueryBuilder,
  createQueryBuilder,
  UnifiedQueries,
  type JoinClause,
  type AggregateOptions
} from './UnifiedQueryBuilder';

export {
  UnifiedErrorHandler,
  type UnifiedError,
  type ErrorHandlingOptions,
  type ErrorSeverity,
  type ErrorCategory
} from './UnifiedErrorHandler';

// Convenience factory functions
export const createQuery = createQueryBuilder;
export const handleError = UnifiedErrorHandler.handle.bind(UnifiedErrorHandler);

// Common query patterns
export const CommonQueries = {
  mandates: UnifiedQueries.getMandatesWithStats,
  rfpInvitations: UnifiedQueries.getRFPInvitationsWithData,
  proposals: UnifiedQueries.getProposalsForRFP,
  workPackages: UnifiedQueries.getWorkPackagesByContext
};

// Specialized service classes that use the unified foundation
export class UnifiedMandateService {
  static getMandatesForUser(userId: string, organizationId?: string) {
    return UnifiedQueries.getMandatesWithStats(userId, organizationId).get();
  }

  static createMandate(data: any, userId: string) {
    return UnifiedDataService.insert('mandates', {
      ...data,
      owner_id: userId,
      created_at: new Date().toISOString()
    });
  }

  static updateMandate(id: string, data: any) {
    return UnifiedDataService.update('mandates', id, {
      ...data,
      updated_at: new Date().toISOString()
    });
  }

  static deleteMandate(id: string) {
    return UnifiedDataService.delete('mandates', id);
  }
}

export class UnifiedRFPService {
  static getRFPInvitations(anbieterId: string) {
    return UnifiedQueries.getRFPInvitationsWithData(anbieterId).get();
  }

  static getProposalsForRFP(rfpId: string) {
    return UnifiedQueries.getProposalsForRFP(rfpId).get();
  }

  static submitProposal(invitationId: string) {
    return UnifiedDataService.update('rfp_invitations', invitationId, {
      status: 'submitted',
      submitted_at: new Date().toISOString()
    });
  }

  static updateInvitationStatus(invitationId: string, status: string) {
    return UnifiedDataService.update('rfp_invitations', invitationId, { status });
  }
}

export class UnifiedWorkPackageService {
  static getWorkPackages(context: 'template' | 'mandate' | 'external', contextId: string) {
    return UnifiedDataService.getWorkPackages(context, contextId);
  }

  static saveWorkPackage(context: 'template' | 'mandate' | 'external', workPackage: any, contextId?: string) {
    return UnifiedDataService.saveWorkPackage(context, workPackage, contextId);
  }

  static getTemplateData(type: 'matter_template' | 'anbieter_board' | 'mandate_phases', id: string) {
    return UnifiedDataService.getTemplateData(type, id);
  }

  static saveTemplateData(type: 'matter_template' | 'anbieter_board' | 'mandate_phases', id: string, data: any) {
    return UnifiedDataService.saveTemplateData(type, id, data);
  }
}

export class UnifiedProviderService {
  static getProviders(organizationId?: string) {
    let query = createQueryBuilder('anbieter')
      .select('*')
      .orderBy('name', 'asc');
    
    if (organizationId) {
      query = query.where('organization_id', organizationId);
    }
    
    return query.get();
  }

  static createProvider(data: any) {
    return UnifiedDataService.insert('anbieter', {
      ...data,
      created_at: new Date().toISOString()
    });
  }

  static updateProvider(id: string, data: any) {
    return UnifiedDataService.update('anbieter', id, {
      ...data,
      updated_at: new Date().toISOString()
    });
  }

  static deleteProvider(id: string) {
    return UnifiedDataService.delete('anbieter', id);
  }
}