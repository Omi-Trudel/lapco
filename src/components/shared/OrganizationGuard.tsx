import { ReactNode } from 'react';
import { useOrganizationContext } from '@/providers/OrganizationProvider';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';

interface OrganizationGuardProps {
  children: ReactNode;
  requiredRole?: 'admin' | 'user' | 'viewer';
  fallback?: ReactNode;
}

export function OrganizationGuard({ 
  children, 
  requiredRole, 
  fallback 
}: OrganizationGuardProps) {
  const { activeOrg, loading, error } = useOrganizationContext();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <Alert>
        <AlertDescription>
          Fehler beim Laden der Organisation: {error}
        </AlertDescription>
      </Alert>
    );
  }

  if (!activeOrg) {
    return fallback || (
      <Alert>
        <AlertDescription>
          Keine aktive Organisation gefunden. Bitte kontaktieren Sie den Administrator.
        </AlertDescription>
      </Alert>
    );
  }

  // Check role requirements
  if (requiredRole) {
    const userRole = activeOrg.user_role;
    
    // Special handling for systemadmin - they have access to everything
    if (userRole === 'systemadmin') {
      return <>{children}</>;
    }
    
    const roleHierarchy = ['viewer', 'user', 'admin'];
    const requiredLevel = roleHierarchy.indexOf(requiredRole);
    const userLevel = roleHierarchy.indexOf(userRole);

    if (userLevel < requiredLevel) {
      return fallback || (
        <Alert>
          <AlertDescription>
            Unzureichende Berechtigung. Diese Aktion erfordert die Rolle "{requiredRole}".
          </AlertDescription>
        </Alert>
      );
    }
  }

  return <>{children}</>;
}