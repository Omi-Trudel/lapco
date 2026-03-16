import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation('common');
  const { activeOrg, loading, error } = useOrganizationContext();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <Alert>
        <AlertDescription>
          {t('errorLoadingOrg')}: {error}
        </AlertDescription>
      </Alert>
    );
  }

  if (!activeOrg) {
    return fallback || (
      <Alert>
        <AlertDescription>
          {t('noActiveOrgFound')}
        </AlertDescription>
      </Alert>
    );
  }

  if (requiredRole) {
    const userRole = activeOrg.user_role;
    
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
            {t('insufficientRole', { role: requiredRole })}
          </AlertDescription>
        </Alert>
      );
    }
  }

  return <>{children}</>;
}
