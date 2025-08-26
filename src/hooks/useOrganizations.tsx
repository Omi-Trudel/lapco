import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface Organization {
  org_id: string;
  org_name: string;
  user_role: 'systemadmin' | 'admin' | 'user';
}

export function useOrganizations() {
  const { user } = useAuth();
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [selectedOrganization, setSelectedOrganization] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSystemAdmin, setIsSystemAdmin] = useState(false);

  useEffect(() => {
    if (!user) {
      setOrganizations([]);
      setSelectedOrganization(null);
      setLoading(false);
      return;
    }

    loadUserOrganizations();
  }, [user]);

  const loadUserOrganizations = async () => {
    if (!user) return;

    try {
      setLoading(true);
      
      // Get user's organizations using the database function
      const { data: orgs, error } = await supabase.rpc('get_user_organizations', {
        _user_id: user.id
      });

      if (error) {
        console.error('Error loading organizations:', error);
        return;
      }

      setOrganizations(orgs || []);
      
      // Check if user is systemadmin
      const hasSystemAdmin = orgs?.some((org: Organization) => org.user_role === 'systemadmin');
      setIsSystemAdmin(hasSystemAdmin || false);
      
      // Set default organization selection
      if (orgs && orgs.length > 0) {
        setSelectedOrganization(orgs[0].org_id);
      }
    } catch (error) {
      console.error('Error in loadUserOrganizations:', error);
    } finally {
      setLoading(false);
    }
  };

  const selectOrganization = (orgId: string | 'all') => {
    setSelectedOrganization(orgId);
  };

  return {
    organizations,
    selectedOrganization,
    selectOrganization,
    loading,
    isSystemAdmin,
    refresh: loadUserOrganizations
  };
}