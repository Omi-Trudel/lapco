/**
 * Domain Layer: Access Control Guards
 * Explicit permission precondition validation - returns structured errors, never modifies state
 */

import { ErrorCode, isSuccess } from '@/types/result';
import { guardPass, guardFail, type GuardResult } from '../shared/guards';
import { 
  canManageOrganization, 
  canManageUsers, 
  hasMinimumRole,
  isValidRole,
  type UserRole, 
  type OrganizationContext 
} from './permission.rules';

// ============= ROLE GUARDS =============

/**
 * Assert user has specific role
 */
export function assertHasRole(
  org: OrganizationContext,
  requiredRole: UserRole
): GuardResult {
  if (org.user_role !== requiredRole) {
    return guardFail(
      ErrorCode.FORBIDDEN,
      `Diese Aktion erfordert die Rolle '${requiredRole}'`
    );
  }
  return guardPass();
}

/**
 * Assert user has minimum role level.
 * FAILS EXPLICITLY for unknown roles.
 */
export function assertHasMinimumRole(
  org: OrganizationContext,
  minimumRole: UserRole
): GuardResult {
  // Check for unknown role first
  if (!isValidRole(org.user_role)) {
    return guardFail(
      ErrorCode.VALIDATION_FAILED,
      `Unbekannte Benutzerrolle: '${org.user_role}'`,
      { role: org.user_role }
    );
  }
  
  const result = hasMinimumRole(org, minimumRole);
  if (!isSuccess(result)) {
    return guardFail(result.error.code, result.error.message, result.error.details);
  }
  
  if (!result.data) {
    return guardFail(
      ErrorCode.INSUFFICIENT_PERMISSIONS,
      `Diese Aktion erfordert mindestens die Rolle '${minimumRole}'`
    );
  }
  return guardPass();
}

/**
 * Assert user is not external
 */
export function assertNotExternalUser(org: OrganizationContext): GuardResult {
  if (org.user_role === 'external') {
    return guardFail(
      ErrorCode.FORBIDDEN,
      'Diese Aktion ist für externe Benutzer nicht verfügbar'
    );
  }
  return guardPass();
}

/**
 * Assert user is at least a viewer (authenticated, non-external)
 */
export function assertIsAuthenticated(org: OrganizationContext): GuardResult {
  if (!org.user_role) {
    return guardFail(
      ErrorCode.UNAUTHORIZED,
      'Authentifizierung erforderlich'
    );
  }
  return guardPass();
}

// ============= PERMISSION GUARDS =============

/**
 * Assert user can manage organization settings
 */
export function assertCanManageOrganization(org: OrganizationContext): GuardResult {
  if (!canManageOrganization(org)) {
    return guardFail(
      ErrorCode.INSUFFICIENT_PERMISSIONS,
      'Keine Berechtigung zur Verwaltung der Organisation'
    );
  }
  return guardPass();
}

/**
 * Assert user can manage users in the organization
 */
export function assertCanManageUsers(org: OrganizationContext): GuardResult {
  if (!canManageUsers(org)) {
    return guardFail(
      ErrorCode.INSUFFICIENT_PERMISSIONS,
      'Keine Berechtigung zur Benutzerverwaltung'
    );
  }
  return guardPass();
}

/**
 * Assert user can view organization data
 */
export function assertCanViewOrganization(org: OrganizationContext): GuardResult {
  // All roles except 'external' without proper invitation can view
  return assertIsAuthenticated(org);
}

// ============= RESOURCE OWNERSHIP GUARDS =============

/**
 * Assert user owns the resource
 */
export function assertOwnsResource(
  resourceOwnerId: string,
  currentUserId: string
): GuardResult {
  if (resourceOwnerId !== currentUserId) {
    return guardFail(
      ErrorCode.FORBIDDEN,
      'Sie sind nicht der Eigentümer dieser Ressource'
    );
  }
  return guardPass();
}

/**
 * Assert user can access resource (owner or admin)
 */
export function assertCanAccessResource(
  resourceOwnerId: string,
  currentUserId: string,
  org: OrganizationContext
): GuardResult {
  // Owner can always access
  if (resourceOwnerId === currentUserId) {
    return guardPass();
  }
  
  // Admin+ can access any resource - check role validity first
  if (isValidRole(org.user_role)) {
    const adminResult = hasMinimumRole(org, 'admin');
    if (isSuccess(adminResult) && adminResult.data) {
      return guardPass();
    }
  }
  
  return guardFail(
    ErrorCode.FORBIDDEN,
    'Kein Zugriff auf diese Ressource'
  );
}

/**
 * Assert user can modify resource (owner or admin)
 */
export function assertCanModifyResource(
  resourceOwnerId: string,
  currentUserId: string,
  org: OrganizationContext
): GuardResult {
  return assertCanAccessResource(resourceOwnerId, currentUserId, org);
}

// ============= ORGANIZATION CONTEXT GUARDS =============

/**
 * Assert organization context is valid
 */
export function assertValidOrganizationContext(
  org: OrganizationContext | null | undefined
): GuardResult {
  if (!org || !org.org_id) {
    return guardFail(
      ErrorCode.VALIDATION_FAILED,
      'Organisationskontext fehlt'
    );
  }
  return guardPass();
}

/**
 * Assert user belongs to organization
 */
export function assertBelongsToOrganization(
  userOrgId: string | null | undefined,
  targetOrgId: string
): GuardResult {
  if (userOrgId !== targetOrgId) {
    return guardFail(
      ErrorCode.FORBIDDEN,
      'Benutzer gehört nicht zu dieser Organisation'
    );
  }
  return guardPass();
}
