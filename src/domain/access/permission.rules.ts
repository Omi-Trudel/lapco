/**
 * Domain Layer: Access Control - Permission Rules
 * Pure business logic for role-based access control
 */

export type UserRole = 'systemadmin' | 'admin' | 'user' | 'viewer' | 'external';

export interface OrganizationContext {
  user_role?: UserRole | string;
  org_name?: string;
  org_id?: string;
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
 * Check if user has at least a certain role level
 */
export function hasMinimumRole(org: OrganizationContext | null, minimumRole: UserRole): boolean {
  if (!org) return false;
  
  const roleHierarchy: Record<UserRole, number> = {
    systemadmin: 4,
    admin: 3,
    user: 2,
    viewer: 1,
    external: 0,
  };
  
  const userRoleLevel = roleHierarchy[org.user_role as UserRole] ?? 0;
  const requiredLevel = roleHierarchy[minimumRole];
  
  return userRoleLevel >= requiredLevel;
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
