import { createContext, useContext, useEffect, useState, useCallback, ReactNode, useMemo, startTransition } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { ProviderContextType, AnbieterOrganization, ActiveContextType } from '@/types/provider-context';

const ProviderContext = createContext<ProviderContextType | undefined>(undefined);

const INHOUSE_STORAGE_KEY = 'active_org_id';
const ANBIETER_STORAGE_KEY = 'active_anbieter_id';
const CONTEXT_TYPE_STORAGE_KEY = 'active_context_type';

interface ProviderContextProviderProps {
  children: ReactNode;
}

export function ProviderContextProvider({ children }: ProviderContextProviderProps) {
  const { user } = useAuth();
  
  // Simplified provider check - will get proper user type later
  const [isProvider, setIsProvider] = useState(false);
  
  // In-house organization state
  const [inhouseOrganizations, setInhouseOrganizations] = useState<Array<{
    org_id: string;
    org_name: string;
    user_role: string;
  }>>([]);
  const [activeInhouseOrgId, setActiveInhouseOrgId] = useState<string | null>(null);
  
  // Anbieter organization state
  const [anbieterOrganizations, setAnbieterOrganizations] = useState<AnbieterOrganization[]>([]);
  const [activeAnbieterId, setActiveAnbieterId] = useState<string | null>(null);
  
  // Context coordination state
  const [activeContextType, setActiveContextType] = useState<ActiveContextType>('inhouse');
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const setActiveInhouseOrganization = useCallback(async (orgId: string) => {
    setActiveInhouseOrgId(orgId);
    setActiveContextType('inhouse');
    setActiveAnbieterId(null); // Clear anbieter context when switching to inhouse
    
    localStorage.setItem(INHOUSE_STORAGE_KEY, orgId);
    localStorage.setItem(CONTEXT_TYPE_STORAGE_KEY, 'inhouse');
    localStorage.removeItem(ANBIETER_STORAGE_KEY);

    // Log organization context switch
    if (user?.id) {
      try {
        await supabase.from('audit_events').insert({
          user_id: user.id,
          action: 'inhouse_organization_switch',
          payload: { from_org: activeInhouseOrgId, to_org: orgId }
        });
      } catch (err) {
        console.warn('Failed to log inhouse organization switch:', err);
      }
    }
  }, [user?.id, activeInhouseOrgId]);

  const setActiveAnbieterOrganization = useCallback(async (anbieterId: string) => {
    setActiveAnbieterId(anbieterId);
    setActiveContextType('anbieter');
    
    localStorage.setItem(ANBIETER_STORAGE_KEY, anbieterId);
    localStorage.setItem(CONTEXT_TYPE_STORAGE_KEY, 'anbieter');

    // Log anbieter context switch
    if (user?.id) {
      try {
        await supabase.from('audit_events').insert({
          user_id: user.id,
          action: 'anbieter_organization_switch',
          payload: { from_anbieter: activeAnbieterId, to_anbieter: anbieterId }
        });
      } catch (err) {
        console.warn('Failed to log anbieter organization switch:', err);
      }
    }
  }, [user?.id, activeAnbieterId]);

  useEffect(() => {
    const loadProviderContext = async () => {
      if (!user?.id) {
        setLoading(false);
        return;
      }

      try {
        setError(null);

        // Check user type first
        const { data: profileData } = await supabase
          .from('profiles')
          .select('user_type')
          .eq('user_id', user.id)
          .maybeSingle();
        
        const userIsProvider = profileData?.user_type === 'provider';
        setIsProvider(userIsProvider);

        // Load in-house organizations for all users
        const { data: inhouseData, error: inhouseError } = await supabase
          .rpc('get_user_organizations');

        if (inhouseError) throw inhouseError;

        const userInhouseOrgs = inhouseData || [];
        setInhouseOrganizations(userInhouseOrgs);

        // Set initial active in-house organization
        if (userInhouseOrgs.length > 0) {
          const storedInhouseOrgId = localStorage.getItem(INHOUSE_STORAGE_KEY);
          const validStoredInhouseOrg = storedInhouseOrgId && userInhouseOrgs.find(org => org.org_id === storedInhouseOrgId);
          
          const initialInhouseOrgId = validStoredInhouseOrg ? storedInhouseOrgId : userInhouseOrgs[0].org_id;
          setActiveInhouseOrgId(initialInhouseOrgId);
          localStorage.setItem(INHOUSE_STORAGE_KEY, initialInhouseOrgId);
        }

        // Load anbieter organizations only for provider users
        if (userIsProvider) {
          const { data: anbieterData, error: anbieterError } = await supabase
            .from('anbieter')
            .select('id, name, description')
            .order('name');

          if (anbieterError) throw anbieterError;

          const anbieterOrgs = (anbieterData || []).map((anbieter: any) => ({
            id: anbieter.id,
            name: anbieter.name,
            description: anbieter.description
          }));
          
          // Use startTransition for non-critical state updates
          startTransition(() => {
            setAnbieterOrganizations(anbieterOrgs);

            // Set initial active anbieter organization
            if (anbieterOrgs.length > 0) {
              const storedAnbieterId = localStorage.getItem(ANBIETER_STORAGE_KEY);
              const validStoredAnbieter = storedAnbieterId && anbieterOrgs.find((anbieter: AnbieterOrganization) => anbieter.id === storedAnbieterId);
              
              const initialAnbieterId = validStoredAnbieter ? storedAnbieterId : anbieterOrgs[0].id;
              setActiveAnbieterId(initialAnbieterId);
              localStorage.setItem(ANBIETER_STORAGE_KEY, initialAnbieterId);
            }

            // Set initial context type based on stored preference for providers
            const storedContextType = localStorage.getItem(CONTEXT_TYPE_STORAGE_KEY) as ActiveContextType;
            if (storedContextType === 'anbieter' && anbieterOrgs.length > 0) {
              setActiveContextType('anbieter');
            } else {
              setActiveContextType('inhouse');
              localStorage.setItem(CONTEXT_TYPE_STORAGE_KEY, 'inhouse');
            }
          });
        } else {
          // For non-providers, always use inhouse context
          startTransition(() => {
            setActiveContextType('inhouse');
            localStorage.setItem(CONTEXT_TYPE_STORAGE_KEY, 'inhouse');
          });
        }
      } catch (err: any) {
        console.error('Failed to load provider context:', err);
        setError(err.message || 'Failed to load organizations');
      } finally {
        setLoading(false);
      }
    };

    loadProviderContext();
  }, [user?.id]);

  const value: ProviderContextType = useMemo(() => ({
    inhouseOrganizations,
    activeInhouseOrgId,
    setActiveInhouseOrganization,
    anbieterOrganizations,
    activeAnbieterId,
    setActiveAnbieterOrganization,
    activeContextType,
    loading,
    error,
    isProvider,
  }), [
    inhouseOrganizations,
    activeInhouseOrgId,
    setActiveInhouseOrganization,
    anbieterOrganizations,
    activeAnbieterId,
    setActiveAnbieterOrganization,
    activeContextType,
    loading,
    error,
    isProvider,
  ]);

  return (
    <ProviderContext.Provider value={value}>
      {children}
    </ProviderContext.Provider>
  );
}

export function useProviderContext() {
  const context = useContext(ProviderContext);
  if (context === undefined) {
    throw new Error('useProviderContext must be used within a ProviderContextProvider');
  }
  return context;
}