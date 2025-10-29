import { useState } from 'react';
import { TimePeriodFilterPanel } from './TimePeriodFilterPanel';
import { SummaryKPIs } from './SummaryKPIs';
import { MatterDataTable } from './MatterDataTable';
import { AnalyticsCharts } from './AnalyticsCharts';
import { LegalSpendChart } from './LegalSpendChart';
import { useMatterDashboardData } from '@/hooks/useMatterDashboardData';
import type { MatterDashboardFilters } from '@/types/matterDashboard';

export function MatterDashboard() {
  const [filters, setFilters] = useState<MatterDashboardFilters>({
    selectedMandateId: null,
    matterName: '',
    matterTypes: [],
    regions: [],
    priorities: [],
    timePeriodType: 'all-time',
  });

  const { data, isLoading, error } = useMatterDashboardData(filters);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-legal-gray">Matter Dashboard</h1>
        <p className="text-muted-foreground">
          Detaillierte Analyse nach Mandat und Zeitraum
        </p>
      </div>

      <TimePeriodFilterPanel filters={filters} onChange={setFilters} />

      <SummaryKPIs kpis={data?.kpis} isLoading={isLoading} />

      <LegalSpendChart monthlyData={data?.monthlySpend} isLoading={isLoading} />

      <MatterDataTable rows={data?.matters || []} isLoading={isLoading} filters={filters} />

      <AnalyticsCharts data={data} isLoading={isLoading} />
    </div>
  );
}
