import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, DollarSign, CheckCircle2, AlertTriangle, Clock, Target } from 'lucide-react';
import { SRMService } from '@/services/srmService';

interface KPIDashboardProps {
  anbieter_id: string;
}

export function KPIDashboard({ anbieter_id }: KPIDashboardProps) {
  const { t, i18n } = useTranslation(['srm', 'common']);

  const { data: latestKPI, isLoading } = useQuery({
    queryKey: ['supplier-kpi-latest', anbieter_id],
    queryFn: () => SRMService.getLatestKPI(anbieter_id),
  });

  const { data: kpiHistory = [] } = useQuery({
    queryKey: ['supplier-kpis', anbieter_id],
    queryFn: () => SRMService.getKPIsByAnbieter(anbieter_id),
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(i18n.language === 'de' ? 'de-DE' : 'en-GB', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString(i18n.language === 'de' ? 'de-DE' : 'en-GB');
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t('srm:kpiDashboard')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-muted animate-pulse rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!latestKPI) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t('srm:kpiDashboard')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Target className="mx-auto h-12 w-12 mb-4 opacity-50" />
            <p>{t('srm:noKPIData')}</p>
            <p className="text-sm mt-2">{t('srm:kpisCalculatedAutomatically')}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const completionRate = latestKPI.total_matters_assigned > 0
    ? (latestKPI.matters_completed_on_time / latestKPI.total_matters_assigned) * 100
    : 0;

  const budgetAdherence = latestKPI.budget_adherence_percentage || 0;
  const avgSatisfaction = latestKPI.average_satisfaction_score || 0;
  const issueResolutionRate = latestKPI.issues_escalated > 0
    ? (latestKPI.issues_resolved / latestKPI.issues_escalated) * 100
    : 100;

  const getTrendIcon = (current: number, threshold: number) => {
    if (current >= threshold) {
      return <TrendingUp className="h-4 w-4 text-success" />;
    }
    return <TrendingDown className="h-4 w-4 text-destructive" />;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{t('srm:kpiDashboard')}</CardTitle>
          <Badge variant="outline">
            {formatDate(latestKPI.period_start)} - {formatDate(latestKPI.period_end)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Completion Rate */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-muted-foreground" />
                  <span className="text-sm font-medium">{t('srm:punctuality')}</span>
                </div>
                {getTrendIcon(completionRate, 80)}
              </div>
              <div className="text-2xl font-bold">{completionRate.toFixed(0)}%</div>
              <p className="text-xs text-muted-foreground mt-1">
                {latestKPI.matters_completed_on_time} {t('srm:ofMatters', { count: latestKPI.total_matters_assigned })}
              </p>
            </CardContent>
          </Card>

          {/* Budget Adherence */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-muted-foreground" />
                  <span className="text-sm font-medium">{t('srm:budgetAdherence')}</span>
                </div>
                {getTrendIcon(budgetAdherence, 90)}
              </div>
              <div className="text-2xl font-bold">{budgetAdherence.toFixed(0)}%</div>
              <p className="text-xs text-muted-foreground mt-1">
                {t('srm:spend')}: {formatCurrency(latestKPI.total_spend)}
              </p>
            </CardContent>
          </Card>

          {/* Satisfaction Score */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-muted-foreground" />
                  <span className="text-sm font-medium">{t('srm:satisfaction')}</span>
                </div>
                {getTrendIcon(avgSatisfaction, 4)}
              </div>
              <div className="text-2xl font-bold">{avgSatisfaction.toFixed(1)}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {t('srm:ofStars')}
              </p>
            </CardContent>
          </Card>

          {/* Issue Resolution */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-muted-foreground" />
                  <span className="text-sm font-medium">{t('srm:issueResolution')}</span>
                </div>
                {getTrendIcon(issueResolutionRate, 85)}
              </div>
              <div className="text-2xl font-bold">{issueResolutionRate.toFixed(0)}%</div>
              <p className="text-xs text-muted-foreground mt-1">
                {t('srm:resolved', { resolved: latestKPI.issues_resolved, total: latestKPI.issues_escalated })}
              </p>
            </CardContent>
          </Card>

          {/* Response Time */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm font-medium">{t('srm:responseTime')}</span>
              </div>
              <div className="text-2xl font-bold">
                {latestKPI.response_time_avg_hours?.toFixed(0) || 0}h
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {t('srm:averageResponseTime')}
              </p>
            </CardContent>
          </Card>

          {/* Cost Savings */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="h-5 w-5 text-success" />
                <span className="text-sm font-medium">{t('srm:savings')}</span>
              </div>
              <div className="text-2xl font-bold text-success">
                {formatCurrency(latestKPI.cost_savings_achieved)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {t('srm:achievedCostSavings')}
              </p>
            </CardContent>
          </Card>

          {/* Innovation */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm font-medium">{t('srm:innovation')}</span>
              </div>
              <div className="text-2xl font-bold">
                {latestKPI.innovation_suggestions}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {t('srm:improvementSuggestions')}
              </p>
            </CardContent>
          </Card>

          {/* Total Spend */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm font-medium">{t('srm:totalSpendLabel')}</span>
              </div>
              <div className="text-2xl font-bold">
                {formatCurrency(latestKPI.total_spend)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {t('srm:inCurrentPeriod')}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Trend Indicator */}
        {kpiHistory.length > 1 && (
          <div className="mt-6 p-4 bg-muted rounded-lg">
            <h4 className="text-sm font-medium mb-2">{t('srm:trend')}</h4>
            <p className="text-xs text-muted-foreground">
              {t('srm:basedOnPeriods', { count: kpiHistory.length })}
              {avgSatisfaction >= 4 && completionRate >= 80 && budgetAdherence >= 90 ? (
                <span className="text-success font-medium"> {t('srm:excellentPerformance')}</span>
              ) : avgSatisfaction >= 3.5 && completionRate >= 70 ? (
                <span className="text-primary font-medium"> {t('srm:goodPerformance')}</span>
              ) : (
                <span className="text-warning font-medium"> {t('srm:improvementPotential')}</span>
              )}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
