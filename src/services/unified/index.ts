/**
 * Unified Services - Phase 1: Service Layer Consolidation
 * Export consolidated services for application-wide use
 */

export { UnifiedWorkPackageService } from './UnifiedWorkPackageService';
export { SafeDatabaseOperations } from './SafeDatabaseOperations';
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

// Convenience exports for backward compatibility
export { WorkPackageService } from '../workPackageService';
export { MandateWorkPackageService } from '../mandateWorkPackageService';
export { ExternalSubmissionService } from '../externalSubmissionService';