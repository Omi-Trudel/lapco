import { useEffect, useMemo, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type OrgRole = 'admin' | 'user' | 'viewer' | string;

export interface UserOrganization {
  org_id: string;
  org_name: string;
  user_role: OrgRole;
}

const STORAGE_KEY = 'active_org_id';

/**
 * Lightweight organization context for multi-tenant isolation.
 * - Loads organizations the current user belongs to (via RPC get_user_organizations)
 * - Persists active organization to localStorage
 * - Logs context switches to audit_events (non-blocking)
 *
 * NOTE: This hook does not alter existing pages. Use it where needed.
 */
export function useOrganizationContext() {
  const [organizations, setOrganizations] = useState<UserOrganization[]>([]);
  const [activeOrgId, setActiveOrgId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Load organizations for current user
  useEffect(() => {
    let isMounted = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const { data, error } = await supabase.rpc('get_user_organizations');
        if (error) throw error;
        if (!isMounted) return;
        const orgs = (data || []) as UserOrganization[];
        setOrganizations(orgs);

        // Determine active org: localStorage or first available
        const saved = localStorage.getItem(STORAGE_KEY);
        const validSaved = saved && orgs.some(o => o.org_id === saved) ? saved : null;
        const selectedOrgId = validSaved || orgs[0]?.org_id || null;
        
        // For systemadmin users, ensure they can access organizations
        if (selectedOrgId) {
          setActiveOrgId(selectedOrgId);
        } else if (orgs.length === 0) {
          // If no organizations found, this might be a data issue
          console.warn('No organizations found for user');
        }
      } catch (e: any) {
        if (!isMounted) return;
        console.error('Organization loading error:', e);
        setError(e?.message || 'Fehler beim Laden der Organisationen');
      } finally {
        if (isMounted) setLoading(false);
      }
    })();
    return () => { isMounted = false; };
  }, []);

  const activeOrg = useMemo(() => organizations.find(o => o.org_id === activeOrgId) || null, [organizations, activeOrgId]);

  const setActiveOrganization = useCallback(async (newOrgId: string) => {
    if (!newOrgId || newOrgId === activeOrgId) return;
    const from = activeOrgId;
    setActiveOrgId(newOrgId);
    localStorage.setItem(STORAGE_KEY, newOrgId);

    // Non-blocking audit log
    try {
      await supabase.from('audit_events').insert({
        action: 'org_context_switch',
        payload: { from, to: newOrgId },
      });
    } catch {
      // ignore audit failures
    }
  }, [activeOrgId]);

  return {
    organizations,
    activeOrgId,
    activeOrg,
    setActiveOrganization,
    loading,
    error,
  };
}
