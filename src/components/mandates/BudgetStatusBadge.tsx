import { useTranslation } from 'react-i18next';
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { StandardWorkPackage } from '@/types/workpackage';
import { formatCurrency } from '@/domain/shared';
import { calculateUtilizationPercentage, getAlertLevel } from '@/domain/budget';
import { AlertTriangle } from 'lucide-react';

interface BudgetStatusBadgeProps {
  workPackage: StandardWorkPackage;
}

export function BudgetStatusBadge({ workPackage }: BudgetStatusBadgeProps) {
  const { t } = useTranslation(['mandates', 'common']);
  
  // Only show for "aufwand" pricing type (hourly billing)
  if (workPackage.pricing_type !== 'aufwand') {
    return null;
  }

  const budget = workPackage.pricing_details?.indicative_amount || 0;
  const wip = typeof workPackage.wip_total_billed === 'number' 
    ? workPackage.wip_total_billed 
    : 0;
  
  if (budget === 0) {
    return (
      <Badge variant="outline" className="text-xs">
        {t('mandates:budgetCard.noBudgetDefined')}
      </Badge>
    );
  }

  // Use domain functions for calculations
  const usagePercent = calculateUtilizationPercentage(wip, budget);
  const alertLevel = getAlertLevel(usagePercent);
  
  const statusVariant = 
    alertLevel === 'critical' ? 'destructive' :
    alertLevel === 'warning' ? 'default' :
    'secondary';

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="space-y-1">
            <Badge variant={statusVariant} className="font-mono text-xs">
              {usagePercent.toFixed(0)}% {t('mandates:budgetStatus.consumed')}
            </Badge>
            <div className="text-xs text-muted-foreground">
              {formatCurrency(wip)} / {formatCurrency(budget)}
            </div>
            {wip > budget && (
              <div className="flex items-center gap-1 text-xs text-destructive font-medium">
                <AlertTriangle className="h-3 w-3" />
                <span>{t('mandates:budgetStatus.budgetExceeded')}</span>
              </div>
            )}
          </div>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-xs">
          <div className="space-y-1 text-xs">
            <p className="font-medium">{t('budget:cards.budgetStatus', { defaultValue: 'Budget Status' })}</p>
            <p>{t('mandates:budgetCard.consumedLabel')}: {formatCurrency(wip)}</p>
            <p>{t('mandates:budgetCard.budgetLabel')}: {formatCurrency(budget)}</p>
            <p>{t('mandates:budgetCard.remaining')}: {formatCurrency(Math.max(0, budget - wip))}</p>
            {wip > budget && (
              <p className="text-destructive font-medium">
                {t('mandates:budgetStatus.exceededBy')}: {formatCurrency(wip - budget)}
              </p>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}