import { ReactNode } from 'react';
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
          Fehler beim Laden der Anbieter-Organisationen: {error}
        </AlertDescription>
      </Alert>
    );
  }

  if (!isProvider) {
    return fallback || (
      <Alert>
        <Scale className="h-4 w-4" />
        <AlertDescription>
          Dieser Bereich ist nur für externe Berater verfügbar.
        </AlertDescription>
      </Alert>
    );
  }

  if (requireAnbieter && (!activeAnbieterId || anbieterOrganizations.length === 0)) {
    return fallback || (
      <Alert>
        <Scale className="h-4 w-4" />
        <AlertDescription>
          Keine aktive Anbieter-Organisation gefunden. Bitte kontaktieren Sie den Administrator.
        </AlertDescription>
      </Alert>
    );
  }

  return <>{children}</>;
}