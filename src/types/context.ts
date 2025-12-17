/**
 * Application Context Types
 * 
 * These types define the explicit context that flows through the application.
 * All API and domain functions receive context explicitly - no hidden state access.
 */

import type { OrgRole } from '@/providers/OrganizationProvider';

/**
 * Core application context that must be passed explicitly to all API calls.
 * This ensures tenant isolation and makes authorization decisions traceable.
 */
export interface AppContext {
  /** Current user's auth ID (from Supabase auth.users) */
  userId: string;
  
  /** Active organization/tenant ID */
  tenantId: string;
  
  /** User's roles within the active organization */
  roles: OrgRole[];
  
  /** Optional: User's email for display/logging purposes */
  userEmail?: string;
}

/**
 * Partial context for operations that may not require full context
 */
export interface PartialContext {
  userId?: string;
  tenantId?: string;
  roles?: OrgRole[];
}

/**
 * Context for external/provider users who operate outside the main tenant model
 */
export interface ExternalContext {
  userId: string;
  externalUserId: string;
  anbieterId?: string;
}

/**
 * Union type for all context variants
 */
export type AnyContext = AppContext | ExternalContext | PartialContext;

/**
 * Type guard to check if context is a full AppContext
 */
export function isFullContext(ctx: AnyContext): ctx is AppContext {
  return 'userId' in ctx && 'tenantId' in ctx && 'roles' in ctx &&
    typeof ctx.userId === 'string' && 
    typeof ctx.tenantId === 'string' &&
    Array.isArray(ctx.roles);
}

/**
 * Type guard to check if context is an ExternalContext
 */
export function isExternalContext(ctx: AnyContext): ctx is ExternalContext {
  return 'externalUserId' in ctx && typeof ctx.externalUserId === 'string';
}

/**
 * Create an empty/anonymous context for public operations
 */
export function createAnonymousContext(): PartialContext {
  return {};
}

/**
 * Create a context from existing values
 */
export function createContext(
  userId: string,
  tenantId: string,
  roles: OrgRole[],
  userEmail?: string
): AppContext {
  return { userId, tenantId, roles, userEmail };
}
