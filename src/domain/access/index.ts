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
  isValidRole,
  getRoleLevel,
  VALID_ROLES,
  ROLE_HIERARCHY,
  type UserRole,
  type OrganizationContext
} from './permission.rules';

// Access guards (explicit state validation)
export {
  assertHasRole,
  assertHasMinimumRole,
  assertNotExternalUser,
  assertIsAuthenticated,
  assertCanManageOrganization,
  assertCanManageUsers,
  assertCanViewOrganization,
  assertOwnsResource,
  assertCanAccessResource,
  assertCanModifyResource,
  assertValidOrganizationContext,
  assertBelongsToOrganization
} from './access.guards';
