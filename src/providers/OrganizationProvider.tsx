import { createContext, useContext, useEffect, useState, useCallback, ReactNode, useRef, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useUserProfile } from '@/hooks/useUserProfile';

export type OrgRole = 'admin' | 'user' | 'viewer' | 'systemadmin';

export interface UserOrganization {
  org_id: string;
  org_name: string;
  user_role: OrgRole;
}

interface OrganizationContextType {
  organizations: UserOrganization[];
  activeOrgId: string | null;
  activeOrg: UserOrganization | null;
  setActiveOrganization: (orgId: string) => void;
  loading: boolean;
  error: string | null;
}

const OrganizationContext = createContext<OrganizationContextType | undefined>(undefined);

const STORAGE_KEY = 'active_org_id'; // Use same key as existing hook

interface OrganizationProviderProps {
  children: ReactNode;
}

export function OrganizationProvider({ children }: OrganizationProviderProps) {
  const { user } = useAuth();
  const { isProvider } = useUserProfile();
  const [organizations, setOrganizations] = useState<UserOrganization[]>([]);
  const [activeOrgId, setActiveOrgId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const activeOrg = organizations.find(org => org.org_id === activeOrgId) || null;

  const activeOrgIdRef = useRef(activeOrgId);
  useEffect(() => {
    activeOrgIdRef.current = activeOrgId;
  }, [activeOrgId]);

  const setActiveOrganization = useCallback(async (orgId: string) => {
    const previousOrgId = activeOrgIdRef.current;
    setActiveOrgId(orgId);
    localStorage.setItem(STORAGE_KEY, orgId);

    // Log organization context switch
    if (user?.id) {
      try {
        await supabase.from('audit_events').insert({
          user_id: user.id,
          action: 'organization_switch',
          payload: { from_org: previousOrgId, to_org: orgId }
        });
      } catch (err) {
        console.warn('Failed to log organization switch:', err);
      }
    }
  }, [user?.id]);

  useEffect(() => {
    const loadUserOrganizations = async () => {
      if (!user?.id) {
        setLoading(false);
        return;
      }

      try {
        setError(null);
        const { data, error: rpcError } = await supabase
          .rpc('get_user_organizations');

        if (rpcError) throw rpcError;

        const userOrgs = data || [];
        setOrganizations(userOrgs);

        // Set initial active organization
        if (userOrgs.length > 0) {
          const storedOrgId = localStorage.getItem(STORAGE_KEY);
          const validStoredOrg = storedOrgId && userOrgs.find(org => org.org_id === storedOrgId);
          
          const initialOrgId = validStoredOrg ? storedOrgId : userOrgs[0].org_id;
          setActiveOrgId(initialOrgId);
          localStorage.setItem(STORAGE_KEY, initialOrgId);
        }
      } catch (err: any) {
        console.error('Failed to load user organizations:', err);
        setError(err.message || 'Failed to load organizations');
      } finally {
        setLoading(false);
      }
    };

    loadUserOrganizations();
  }, [user?.id, isProvider]);

  const value = useMemo(() => ({
    organizations,
    activeOrgId,
    activeOrg,
    setActiveOrganization,
    loading,
    error,
  }), [organizations, activeOrgId, activeOrg, setActiveOrganization, loading, error]);

  return (
    <OrganizationContext.Provider value={value}>
      {children}
    </OrganizationContext.Provider>
  );
}

export function useOrganizationContext() {
  const context = useContext(OrganizationContext);
  if (context === undefined) {
    throw new Error('useOrganizationContext must be used within an OrganizationProvider');
  }
  return context;
}

// Alias for backwards compatibility and cleaner naming
export const useOrganization = useOrganizationContext;