/**
 * Domain Layer: Access Control - Permission Rules
 * Pure business logic for role-based access control
 */

import { Result, ErrorCode, success, failure, isSuccess } from '@/types/result';

export type UserRole = 'systemadmin' | 'admin' | 'user' | 'viewer' | 'external';

export const VALID_ROLES: readonly UserRole[] = ['systemadmin', 'admin', 'user', 'viewer', 'external'] as const;

export const ROLE_HIERARCHY: Record<UserRole, number> = {
  systemadmin: 4,
  admin: 3,
  user: 2,
  viewer: 1,
  external: 0,
};

export interface OrganizationContext {
  user_role?: UserRole | string;
  org_name?: string;
  org_id?: string;
}

/**
 * Validate that a role is known
 */
export function isValidRole(role: string | undefined): role is UserRole {
  return role !== undefined && VALID_ROLES.includes(role as UserRole);
}

/**
 * Get role level - FAILS EXPLICITLY for unknown roles
 */
export function getRoleLevel(role: string | undefined): Result<number> {
  if (!role) {
    return failure(
      ErrorCode.VALIDATION_FAILED,
      'Rolle ist nicht definiert',
      { role }
    );
  }
  
  if (!isValidRole(role)) {
    return failure(
      ErrorCode.VALIDATION_FAILED,
      `Unbekannte Rolle: '${role}'`,
      { role, validRoles: VALID_ROLES }
    );
  }
  
  return success(ROLE_HIERARCHY[role]);
}

/**
 * Check if user can manage the organization
 */
export function canManageOrganization(org: OrganizationContext | null): boolean {
  if (!org) return false;
  return org.user_role === 'admin' || org.user_role === 'systemadmin';
}

/**
 * Check if user can manage other users
 */
export function canManageUsers(org: OrganizationContext | null): boolean {
  return canManageOrganization(org);
}

/**
 * Check if user has a specific role
 */
export function hasRole(org: OrganizationContext | null, role: UserRole): boolean {
  if (!org) return false;
  return org.user_role === role;
}

/**
 * Check if user has at least a certain role level.
 * FAILS EXPLICITLY for unknown roles.
 */
export function hasMinimumRole(org: OrganizationContext | null, minimumRole: UserRole): Result<boolean> {
  if (!org) {
    return success(false);
  }
  
  const userLevelResult = getRoleLevel(org.user_role as string);
  if (!isSuccess(userLevelResult)) {
    return userLevelResult;
  }
  
  const requiredLevel = ROLE_HIERARCHY[minimumRole];
  return success(userLevelResult.data >= requiredLevel);
}

/**
 * Get badge variant for a role
 */
export function getRoleBadgeVariant(role: string): 'default' | 'destructive' | 'secondary' | 'outline' {
  switch (role) {
    case 'systemadmin': return 'default';
    case 'admin': return 'destructive';
    case 'user': return 'secondary';
    case 'viewer': return 'outline';
    default: return 'secondary';
  }
}

/**
 * Get display label for a role
 */
export function getRoleLabel(role: string, lang: 'de' | 'en' = 'de'): string {
  const labels: Record<string, Record<string, string>> = {
    systemadmin: { de: 'System Admin', en: 'System Admin' },
    admin: { de: 'Administrator', en: 'Administrator' },
    user: { de: 'Benutzer', en: 'User' },
    viewer: { de: 'Betrachter', en: 'Viewer' },
    external: { de: 'Extern', en: 'External' },
  };
  
  return labels[role]?.[lang] ?? role;
}
