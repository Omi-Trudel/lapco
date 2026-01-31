import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Minus, Award, AlertTriangle } from 'lucide-react';
import { SRMService } from '@/services/srmService';

interface PerformanceOverviewProps {
  anbieter_id: string;
}

export function PerformanceOverview({ anbieter_id }: PerformanceOverviewProps) {
  const { t, i18n } = useTranslation(['srm', 'common']);
  
  const { data: stats, isLoading } = useQuery({
    queryKey: ['supplier-performance', anbieter_id],
    queryFn: () => SRMService.getSupplierPerformanceStats(anbieter_id)
  });

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <div className="h-4 w-24 bg-muted animate-pulse rounded" />
            </CardHeader>
            <CardContent>
              <div className="h-8 w-16 bg-muted animate-pulse rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const performanceCards = [
    {
      title: t('srm:averageRating'),
      value: stats?.avgRating ? stats.avgRating.toFixed(1) : 'N/A',
      suffix: stats?.avgRating ? '/ 5.0' : '',
      icon: Award,
      trend: stats?.avgRating && stats.avgRating >= 4 ? 'up' : stats?.avgRating && stats.avgRating < 3 ? 'down' : 'neutral',
      color: stats?.avgRating && stats.avgRating >= 4 ? 'text-success' : stats?.avgRating && stats.avgRating < 3 ? 'text-destructive' : 'text-muted-foreground'
    },
    {
      title: t('srm:wouldRehire') + ' Rate',
      value: stats?.rehirePercentage ? `${Math.round(stats.rehirePercentage)}%` : 'N/A',
      icon: TrendingUp,
      trend: stats?.rehirePercentage && stats.rehirePercentage >= 80 ? 'up' : stats?.rehirePercentage && stats.rehirePercentage < 60 ? 'down' : 'neutral',
      color: stats?.rehirePercentage && stats.rehirePercentage >= 80 ? 'text-success' : stats?.rehirePercentage && stats.rehirePercentage < 60 ? 'text-destructive' : 'text-muted-foreground'
    },
    {
      title: t('srm:totalAssessments'),
      value: stats?.totalAssessments || 0,
      icon: Award,
      trend: 'neutral',
      color: 'text-muted-foreground'
    },
    {
      title: t('srm:onTimeDelivery'),
      value: stats?.latestKPI?.matters_completed_on_time && stats?.latestKPI?.total_matters_assigned 
        ? `${Math.round((stats.latestKPI.matters_completed_on_time / stats.latestKPI.total_matters_assigned) * 100)}%`
        : 'N/A',
      icon: stats?.latestKPI?.matters_completed_on_time && stats?.latestKPI?.total_matters_assigned && 
            (stats.latestKPI.matters_completed_on_time / stats.latestKPI.total_matters_assigned) >= 0.9 
        ? TrendingUp : AlertTriangle,
      trend: 'neutral',
      color: 'text-muted-foreground'
    }
  ];

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-success" />;
      case 'down':
        return <TrendingDown className="h-4 w-4 text-destructive" />;
      default:
        return <Minus className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(i18n.language === 'de' ? 'de-DE' : 'en-GB', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {performanceCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {card.title}
                </CardTitle>
                <Icon className={`h-4 w-4 ${card.color}`} />
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <div className="text-2xl font-bold">
                    {card.value}
                  </div>
                  {card.suffix && (
                    <span className="text-sm text-muted-foreground">{card.suffix}</span>
                  )}
                  {getTrendIcon(card.trend)}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {stats?.latestKPI && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('srm:currentKPIs')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <p className="text-sm text-muted-foreground">{t('srm:totalSpend')}</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(stats.latestKPI.total_spend)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t('srm:costSavings')}</p>
                <p className="text-2xl font-bold text-success">
                  {formatCurrency(stats.latestKPI.cost_savings_achieved)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t('srm:budgetAdherence')}</p>
                <p className="text-2xl font-bold">
                  {stats.latestKPI.budget_adherence_percentage 
                    ? `${stats.latestKPI.budget_adherence_percentage.toFixed(0)}%` 
                    : 'N/A'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {(!stats?.avgRating && !stats?.totalAssessments) && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-8">
            <Award className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-center text-muted-foreground">
              {t('srm:noPerformanceData')}<br />
              {t('srm:createAssessmentToTrack')}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
