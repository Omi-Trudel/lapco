import { useTranslation } from 'react-i18next';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, AlertCircle } from 'lucide-react';
import type { BudgetAlert } from '@/hooks/useBudgetAlerts';

interface BudgetAlertBannerProps {
  alerts: BudgetAlert[];
}

export function BudgetAlertBanner({ alerts }: BudgetAlertBannerProps) {
  const { t } = useTranslation(['budget']);
  
  if (alerts.length === 0) return null;

  const criticalAlerts = alerts.filter(a => a.severity === 'critical');
  const warningAlerts = alerts.filter(a => a.severity === 'warning');

  return (
    <div className="space-y-2">
      {criticalAlerts.length > 0 && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>{t('budget:alerts.criticalWarnings')} ({criticalAlerts.length})</AlertTitle>
          <AlertDescription>
            {criticalAlerts.map(alert => (
              <div key={alert.id}>{alert.message}</div>
            ))}
          </AlertDescription>
        </Alert>
      )}
      {warningAlerts.length > 0 && (
        <Alert className="border-orange-500 bg-orange-50 dark:bg-orange-950">
          <AlertTriangle className="h-4 w-4 text-orange-600" />
          <AlertTitle className="text-orange-800 dark:text-orange-200">
            {t('budget:alerts.warnings')} ({warningAlerts.length})
          </AlertTitle>
          <AlertDescription className="text-orange-700 dark:text-orange-300">
            {warningAlerts.map(alert => (
              <div key={alert.id}>{alert.message}</div>
            ))}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}