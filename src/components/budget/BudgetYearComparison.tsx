import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '@/lib/utils';
import { useBudget } from '@/hooks/useBudget';
import { useBudgetSummary } from '@/hooks/useBudgetSummary';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface BudgetYearComparisonProps {
  currentYear: number;
}

export function BudgetYearComparison({ currentYear }: BudgetYearComparisonProps) {
  const { t } = useTranslation(['budget']);
  const { data: currentYearBudgets } = useBudget(currentYear);
  const { data: lastYearBudgets } = useBudget(currentYear - 1);
  
  const { data: currentSummary } = useBudgetSummary(currentYearBudgets?.[0]?.id);
  const { data: lastYearSummary } = useBudgetSummary(lastYearBudgets?.[0]?.id);

  if (!currentSummary || !lastYearSummary) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t('budget:yearComparison.title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {t('budget:yearComparison.noDataAvailable')}
          </p>
        </CardContent>
      </Card>
    );
  }

  const data = [
    {
      category: t('budget:yearComparison.allocated'),
      [currentYear - 1]: lastYearSummary.total_allocated,
      [currentYear]: currentSummary.total_allocated
    },
    {
      category: t('budget:yearComparison.consumed'),
      [currentYear - 1]: lastYearSummary.total_consumed,
      [currentYear]: currentSummary.total_consumed
    },
    {
      category: t('budget:yearComparison.available'),
      [currentYear - 1]: lastYearSummary.total_available,
      [currentYear]: currentSummary.total_available
    }
  ];

  const consumedChange = currentSummary.total_consumed - lastYearSummary.total_consumed;
  const consumedChangePercent = lastYearSummary.total_consumed > 0
    ? ((consumedChange / lastYearSummary.total_consumed) * 100)
    : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('budget:yearComparison.title')}: {currentYear - 1} vs {currentYear}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-lg border p-4">
            <p className="text-sm text-muted-foreground">{t('budget:yearComparison.budgetChange')}</p>
            <p className="text-2xl font-bold">
              {formatCurrency(currentSummary.total_allocated - lastYearSummary.total_allocated)}
            </p>
            <div className="flex items-center gap-1 text-sm">
              {consumedChange > 0 ? (
                <>
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  <span className="text-green-600">+{consumedChangePercent.toFixed(1)}%</span>
                </>
              ) : (
                <>
                  <TrendingDown className="h-4 w-4 text-red-600" />
                  <span className="text-red-600">{consumedChangePercent.toFixed(1)}%</span>
                </>
              )}
            </div>
          </div>

          <div className="rounded-lg border p-4">
            <p className="text-sm text-muted-foreground">{t('budget:yearComparison.utilization')} {currentYear - 1}</p>
            <p className="text-2xl font-bold">
              {lastYearSummary.utilization_pct.toFixed(1)}%
            </p>
          </div>

          <div className="rounded-lg border p-4">
            <p className="text-sm text-muted-foreground">{t('budget:yearComparison.utilization')} {currentYear}</p>
            <p className="text-2xl font-bold">
              {currentSummary.utilization_pct.toFixed(1)}%
            </p>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="category" className="text-xs" />
            <YAxis 
              className="text-xs"
              tickFormatter={(value) => `€${(value / 1000).toFixed(0)}k`}
            />
            <Tooltip 
              formatter={(value: number) => formatCurrency(value)}
              contentStyle={{
                backgroundColor: 'hsl(var(--background))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px'
              }}
            />
            <Legend />
            <Bar dataKey={currentYear - 1} fill="hsl(var(--muted))" name={`${currentYear - 1}`} />
            <Bar dataKey={currentYear} fill="hsl(var(--primary))" name={`${currentYear}`} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}