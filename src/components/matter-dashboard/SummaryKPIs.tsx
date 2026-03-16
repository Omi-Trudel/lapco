import { useTranslation } from 'react-i18next';
import { KPICard } from '@/components/dashboard/KPICard';
import { Skeleton } from '@/components/ui/skeleton';
import { FileText, Euro, TrendingUp, Users } from 'lucide-react';
import type { MatterDashboardKPIs } from '@/types/matterDashboard';

interface SummaryKPIsProps {
  kpis?: MatterDashboardKPIs;
  isLoading: boolean;
}

export function SummaryKPIs({ kpis, isLoading }: SummaryKPIsProps) {
  const { t } = useTranslation('common');

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map(i => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    if (amount >= 1000000) return `€${(amount / 1000000).toFixed(1)}M`;
    if (amount >= 1000) return `€${(amount / 1000).toFixed(0)}k`;
    return `€${amount.toFixed(0)}`;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <KPICard
        title="Mandate"
        value={kpis?.total_matters.toString() || '0'}
        change={kpis?.period_label}
        changeType="neutral"
        icon={FileText}
      />
      
      <KPICard
        title="Budget"
        value={formatCurrency(kpis?.total_budget || 0)}
        change={kpis?.period_label}
        changeType="neutral"
        icon={Euro}
      />
      
      <KPICard
        title="Billed"
        value={formatCurrency(kpis?.total_wip || 0)}
        change={`${kpis?.wip_budget_ratio.toFixed(0)}% ${t('ofBudget')}`}
        changeType={kpis && kpis.wip_budget_ratio > 90 ? "negative" : kpis && kpis.wip_budget_ratio > 70 ? "neutral" : "positive"}
        icon={TrendingUp}
      />
      
      <KPICard
        title="Bidders"
        value={`${kpis?.total_bids_submitted || 0} / ${kpis?.total_bidders_invited || 0}`}
        change={t('submittedSlashInvited')}
        changeType="neutral"
        icon={Users}
      />
    </div>
  );
}
