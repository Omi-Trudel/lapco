/**
 * Unified Services - Phase 1: Service Layer Consolidation
 * Export consolidated services for application-wide use
 */

export { UnifiedWorkPackageService } from './UnifiedWorkPackageService';
export { SafeDatabaseOperations } from './SafeDatabaseOperations';
export { ConsolidatedDataService } from './ConsolidatedDataService';
export { ConsolidatedTemplateService } from './ConsolidatedTemplateService';
export { UnifiedTemplateService } from './UnifiedTemplateService';

// Alias for backward compatibility
export { UnifiedWorkPackageService as ConsolidatedWorkPackageService } from './UnifiedWorkPackageService';

export type { 
  WorkPackageContext,
  UnifiedOperationResult,
  UnifiedWorkPackageOperations 
} from './UnifiedWorkPackageService';
export type { 
  RetryConfig,
  SafeOperationResult,
  UpsertOptions 
} from './SafeDatabaseOperations';
export type { 
  QueryOptions,
  ConsolidatedResponse 
} from './ConsolidatedDataService';
export type { 
  TemplateType,
  TemplateMetadata 
} from './ConsolidatedTemplateService';
export type {
  TemplateType as UnifiedTemplateType,
  UnifiedTemplate,
  CreateTemplateParams
} from './UnifiedTemplateService';

// Convenience exports for backward compatibility
export { WorkPackageService } from '../workPackageService';
export { MandateWorkPackageService } from '../mandateWorkPackageService';
export { ExternalSubmissionService } from '../externalSubmissionService';