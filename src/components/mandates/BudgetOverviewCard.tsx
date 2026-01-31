import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { StandardWorkPackage } from '@/types/workpackage';
import { formatCurrency } from '@/lib/utils';
import { TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';

interface BudgetOverviewCardProps {
  workPackages: StandardWorkPackage[];
}

export function BudgetOverviewCard({ workPackages }: BudgetOverviewCardProps) {
  const { t } = useTranslation(['mandates', 'common']);
  
  // Debug logging
  const aufwandWPs = workPackages.filter(wp => wp.pricing_type === 'aufwand');
  console.log('BudgetOverviewCard rendering', {
    totalWorkPackages: workPackages.length,
    aufwandWorkPackages: aufwandWPs.length,
    withIndicativeAmount: aufwandWPs.filter(wp => wp.pricing_details?.indicative_amount).length,
    withWIPData: aufwandWPs.filter(wp => typeof wp.wip_total_billed === 'number').length
  });

  const stats = workPackages.reduce((acc, wp) => {
    if (wp.pricing_type === 'aufwand' && wp.pricing_details?.indicative_amount) {
      const budget = wp.pricing_details.indicative_amount;
      const wip = typeof wp.wip_total_billed === 'number' ? wp.wip_total_billed : 0;
      
      acc.totalBudget += budget;
      acc.totalWIP += wip;
      acc.count += 1;
      
      if (wip > budget) {
        acc.overBudgetCount += 1;
      }
    }
    return acc;
  }, { 
    totalBudget: 0, 
    totalWIP: 0, 
    count: 0,
    overBudgetCount: 0 
  });

  // Return null if no hourly billed work packages
  if (stats.count === 0) {
    return null;
  }

  const usagePercent = stats.totalBudget > 0 
    ? (stats.totalWIP / stats.totalBudget) * 100 
    : 0;

  const remaining = Math.max(0, stats.totalBudget - stats.totalWIP);
  const isOverBudget = stats.totalWIP > stats.totalBudget;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{t('mandates:budgetCard.title')}</span>
          {isOverBudget ? (
            <AlertTriangle className="h-5 w-5 text-destructive" />
          ) : usagePercent > 70 ? (
            <TrendingUp className="h-5 w-5 text-warning" />
          ) : (
            <TrendingDown className="h-5 w-5 text-success" />
          )}
        </CardTitle>
        <CardDescription>
          {t('mandates:budgetCard.workPackagesCount', { count: stats.count })}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-bold">
              {usagePercent.toFixed(1)}%
            </span>
            <span className="text-sm text-muted-foreground">
              {t('mandates:budgetCard.consumed')}
            </span>
          </div>
          <Progress 
            value={Math.min(usagePercent, 100)} 
            className={`h-2 ${
              isOverBudget ? '[&>div]:bg-destructive' :
              usagePercent > 70 ? '[&>div]:bg-warning' :
              '[&>div]:bg-success'
            }`}
          />
        </div>

        <div className="grid grid-cols-2 gap-4 pt-2">
          <div className="space-y-1">
            <div className="text-xs text-muted-foreground">{t('mandates:budgetCard.consumedLabel')}</div>
            <div className="text-lg font-semibold">{formatCurrency(stats.totalWIP)}</div>
          </div>
          <div className="space-y-1">
            <div className="text-xs text-muted-foreground">{t('mandates:budgetCard.budgetLabel')}</div>
            <div className="text-lg font-semibold">{formatCurrency(stats.totalBudget)}</div>
          </div>
        </div>

        <div className="pt-2 border-t">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{t('mandates:budgetCard.remaining')}</span>
            <span className={`font-medium ${isOverBudget ? 'text-destructive' : 'text-foreground'}`}>
              {formatCurrency(remaining)}
            </span>
          </div>
          {stats.overBudgetCount > 0 && (
            <div className="flex items-center gap-2 mt-2 text-sm text-destructive">
              <AlertTriangle className="h-4 w-4" />
              <span>
                {t('mandates:budgetCard.overBudget', { count: stats.overBudgetCount })}
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}