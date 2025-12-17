/**
 * useAppContext Hook
 * 
 * Single source of truth for application context.
 * Composes auth state and organization context into a unified AppContext.
 * 
 * UI components should use this hook ONCE at the top level
 * and pass the context explicitly to API calls.
 */

import { useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useOrganizationContext, type OrgRole } from '@/providers/OrganizationProvider';
import type { AppContext, PartialContext, ExternalContext } from '@/types/context';

export interface UseAppContextResult {
  /** Full application context - null if not fully loaded */
  context: AppContext | null;
  
  /** Partial context available even during loading */
  partialContext: PartialContext;
  
  /** Whether context is still loading */
  loading: boolean;
  
  /** Whether the user is fully authenticated with org context */
  isReady: boolean;
  
  /** Any error that occurred during context loading */
  error: string | null;
}

/**
 * Hook to retrieve the current application context.
 * This is the ONLY place context should be retrieved from.
 */
export function useAppContext(): UseAppContextResult {
  const { user, loading: authLoading } = useAuth();
  const { activeOrgId, activeOrg, loading: orgLoading, error: orgError } = useOrganizationContext();

  const loading = authLoading || orgLoading;
  
  const partialContext = useMemo<PartialContext>(() => ({
    userId: user?.id,
    tenantId: activeOrgId ?? undefined,
    roles: activeOrg?.user_role ? [activeOrg.user_role] : undefined,
  }), [user?.id, activeOrgId, activeOrg?.user_role]);

  const context = useMemo<AppContext | null>(() => {
    if (!user?.id || !activeOrgId || !activeOrg?.user_role) {
      return null;
    }
    
    return {
      userId: user.id,
      tenantId: activeOrgId,
      roles: [activeOrg.user_role] as OrgRole[],
      userEmail: user.email,
    };
  }, [user?.id, user?.email, activeOrgId, activeOrg?.user_role]);

  const isReady = !loading && context !== null;

  return {
    context,
    partialContext,
    loading,
    isReady,
    error: orgError,
  };
}

/**
 * Hook variant for external/provider users
 */
export function useExternalAppContext(): {
  context: ExternalContext | null;
  loading: boolean;
} {
  const { user, loading } = useAuth();
  
  // For external context, we'd need to fetch external_users data
  // This is a placeholder - actual implementation depends on external auth flow
  const context = useMemo<ExternalContext | null>(() => {
    if (!user?.id) return null;
    
    return {
      userId: user.id,
      externalUserId: user.id, // Would be fetched from external_users table
    };
  }, [user?.id]);

  return { context, loading };
}

/**
 * Utility to assert context is available (throws if not)
 */
export function requireContext(context: AppContext | null): AppContext {
  if (!context) {
    throw new Error('Application context not available. User may not be authenticated or organization not selected.');
  }
  return context;
}
