/**
 * Domain Layer: Access Control
 * Re-exports all access control domain functions
 */

export {
  canManageOrganization,
  canManageUsers,
  hasRole,
  hasMinimumRole,
  getRoleBadgeVariant,
  getRoleLabel,
  type UserRole,
  type OrganizationContext
} from './permission.rules';
