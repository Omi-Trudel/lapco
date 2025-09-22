import { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

interface ExternalUser {
  id: string;
  user_id: string;
  email: string;
  name: string;
  anbieter?: {
    id: string;
    name: string;
  };
}

interface ExternalAuthContextType {
  user: User | null;
  session: Session | null;
  externalUser: ExternalUser | null;
  loading: boolean;
  signOut: () => Promise<void>;
  updateExternalUser: (data: Partial<ExternalUser>) => Promise<void>;
}

const ExternalAuthContext = createContext<ExternalAuthContextType | undefined>(undefined);

export function ExternalAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [externalUser, setExternalUser] = useState<ExternalUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setLoading(true);
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          await loadExternalUser(session.user.id);
        } else {
          setExternalUser(null);
        }
        setLoading(false);
      }
    );

    // Initialize with existing session
    const initializeExternalAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        await loadExternalUser(session.user.id);
      }
      setLoading(false);
    };

    initializeExternalAuth();

    return () => subscription.unsubscribe();
  }, []);

  const loadExternalUser = async (userId: string) => {
    try {
      const { data: extUser, error } = await supabase
        .from('external_users')
        .select(`
          *,
          external_user_anbieter(
            anbieter(id, name)
          )
        `)
        .eq('user_id', userId)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        console.error('Error loading external user:', error);
        setExternalUser(null);
        setLoading(false);
        return;
      }

      if (!extUser) {
        // Auto-provision external profile for the current user (e.g., super user)
        const { data: authUser } = await supabase.auth.getUser();
        const email = authUser?.user?.email || '';
        const fullName = (authUser?.user?.user_metadata as any)?.full_name || email;

        const { data: inserted, error: insertError } = await supabase
          .from('external_users')
          .insert({ user_id: userId, email, name: fullName })
          .select(`
            *,
            external_user_anbieter(
              anbieter(id, name)
            )
          `)
          .single();

        if (insertError) {
          console.error('Error auto-creating external user:', insertError);
          setExternalUser(null);
        } else {
          setExternalUser({
            ...inserted,
            anbieter: inserted.external_user_anbieter?.[0]?.anbieter || null,
          });
        }
      } else {
        setExternalUser({
          ...extUser,
          anbieter: (extUser as any).external_user_anbieter?.[0]?.anbieter || null,
        });
      }
    } catch (error) {
      console.error('Error loading external user:', error);
      setExternalUser(null);
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const updateExternalUser = async (data: Partial<ExternalUser>) => {
    if (!user) return;
    
    try {
      const { error } = await supabase
        .from('external_users')
        .update(data)
        .eq('user_id', user.id);

      if (error) throw error;
      
      await loadExternalUser(user.id);
    } catch (error) {
      console.error('Error updating external user:', error);
      throw error;
    }
  };

  const value = useMemo(() => ({
    user,
    session,
    externalUser,
    loading,
    signOut,
    updateExternalUser,
  }), [user, session, externalUser, loading]);

  return <ExternalAuthContext.Provider value={value}>{children}</ExternalAuthContext.Provider>;
}

export function useExternalAuth() {
  const context = useContext(ExternalAuthContext);
  if (context === undefined) {
    throw new Error('useExternalAuth must be used within an ExternalAuthProvider');
  }
  return context;
}