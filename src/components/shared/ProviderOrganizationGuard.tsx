import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useProviderContext } from '@/providers/ProviderContextProvider';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { Scale } from 'lucide-react';

interface ProviderOrganizationGuardProps {
  children: ReactNode;
  requireAnbieter?: boolean;
  fallback?: ReactNode;
}

export function ProviderOrganizationGuard({ 
  children, 
  requireAnbieter = true,
  fallback 
}: ProviderOrganizationGuardProps) {
  const { t } = useTranslation('common');
  const { 
    isProvider, 
    activeAnbieterId, 
    anbieterOrganizations, 
    loading, 
    error 
  } = useProviderContext();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <Alert>
        <Scale className="h-4 w-4" />
        <AlertDescription>
          {t('errorLoadingProviderOrgs')}: {error}
        </AlertDescription>
      </Alert>
    );
  }

  if (!isProvider) {
    return fallback || (
      <Alert>
        <Scale className="h-4 w-4" />
        <AlertDescription>
          {t('providerAreaOnly')}
        </AlertDescription>
      </Alert>
    );
  }

  if (requireAnbieter && (!activeAnbieterId || anbieterOrganizations.length === 0)) {
    return fallback || (
      <Alert>
        <Scale className="h-4 w-4" />
        <AlertDescription>
          {t('noActiveProviderOrg')}
        </AlertDescription>
      </Alert>
    );
  }

  return <>{children}</>;
}
