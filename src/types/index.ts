// Centralized type definitions for the entire application

// Re-export context types for convenience
export type { 
  AppContext, 
  PartialContext, 
  ExternalContext, 
  AnyContext 
} from './context';

export { 
  isFullContext, 
  isExternalContext, 
  createContext, 
  createAnonymousContext 
} from './context';

// Re-export Result types
export type { Result, DomainError } from './result';
export { 
  ErrorCode, 
  success, 
  failure, 
  failureFromError, 
  isSuccess, 
  isFailure, 
  unwrapOrThrow,
  mapResult,
  flatMapResult,
  combineResults
} from './result';

export type MandateStatus = 'active' | 'rfpd' | 'archived' | 'instructed';

export interface Mandate {
  id: string;
  title: string;
  description: string | null;
  matter_type?: string | null;
  status: MandateStatus;
  owner_id: string;
  created_at: string;
  organization_id?: string;
  template_id?: string;
  confidential?: boolean;
  owner?: {
    display_name: string | null;
  } | null;
  rfp_status?: "pending" | "active" | null;
  awarded_law_firm?: string | null;
}

export interface CreateMandateData {
  title: string;
  description?: string;
  matter_type?: string;
  owner_id?: string;
  organization_id?: string;
  confidential?: boolean;
  jurisdiction?: string;
  matter_category?: string;
}

export interface RFPInvitation {
  id: string;
  rfp_id: string;
  access_token: string;
  invited_at: string;
  invitation_title: string;
  invitation_description: string;
  status: string;
  conflict_check_required?: boolean;
  conflict_check_completed?: boolean;
  conflict_check_data?: any;
  einreichungsfrist?: string;
  rfps: {
    id: string;
    step_data: any;
    status: string;
  };
  anbieter: {
    id: string;
    name: string;
  };
}

export interface ExternalUser {
  id: string;
  name: string;
  email: string;
  anbieter?: {
    id: string;
    name: string;
  };
}

export interface ConflictCheckData {
  hasConflictIdentified: boolean;
  conflictDetails?: string;
  conflictType?: string;
  conflictDescription?: string;
}

// API Response types
export interface ApiResponse<T> {
  data: T | null;
  error: any | null;
}
