import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

/**
 * Returns the current user's profile with user_type and convenience flags.
 * Keeps all other app parts untouched.
 */
export function useUserProfile() {
  const { user } = useAuth();

  const {
    data: profile,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['profile', user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      if (!user?.id) return null;
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      if (error) throw error;
      return data as any;
    },
  });

  const userType = (profile as any)?.user_type as 'inhouse' | 'external' | 'provider' | undefined;

  return {
    profile,
    userType,
    isInhouse: userType === 'inhouse',
    isExternal: userType === 'external',
    isProvider: userType === 'provider',
    loading: isLoading,
    error,
    refetch,
  };
}
