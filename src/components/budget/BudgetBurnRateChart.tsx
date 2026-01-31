import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface BudgetBurnRateChartProps {
  data?: Array<{
    date: string;
    totalBudget: number;
    allocated: number;
    committed: number;
    billed: number;
  }>;
  isLoading?: boolean;
  error?: Error | null;
}

export function BudgetBurnRateChart({ 
  data = [], 
  isLoading = false, 
  error = null 
}: BudgetBurnRateChartProps) {
  const { t } = useTranslation(['budget']);

  // Loading state
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t('budget:burnRateChart.title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[350px] w-full" />
        </CardContent>
      </Card>
    );
  }
  
  // Error state
  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t('budget:burnRateChart.title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {t('budget:burnRateChart.errorLoading')}: {error.message}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }
  
  // Empty state
  if (!data || data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t('budget:burnRateChart.title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[350px] flex items-center justify-center text-muted-foreground">
            {t('budget:burnRateChart.noData')}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('budget:burnRateChart.title')}</CardTitle>
        <p className="text-sm text-muted-foreground">
          {t('budget:burnRateChart.description')}
        </p>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis 
              dataKey="date" 
              className="text-xs"
              tick={{ fontSize: 12 }}
            />
            <YAxis 
              className="text-xs"
              tickFormatter={(value) => `€${(value / 1000).toFixed(0)}k`}
              tick={{ fontSize: 12 }}
            />
            <Tooltip 
              formatter={(value: number) => formatCurrency(value)}
              contentStyle={{ 
                backgroundColor: 'hsl(var(--background))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                fontSize: '12px'
              }}
              labelStyle={{ fontWeight: 'bold', marginBottom: '4px' }}
            />
            <Legend 
              wrapperStyle={{ fontSize: '12px' }}
              iconSize={12}
            />
            <Line 
              type="monotone" 
              dataKey="totalBudget" 
              stroke="hsl(var(--muted-foreground))" 
              strokeWidth={2}
              name={t('budget:burnRateChart.legend.totalBudget')}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
            <Line 
              type="monotone" 
              dataKey="allocated" 
              stroke="hsl(var(--primary))" 
              strokeWidth={2}
              name={t('budget:burnRateChart.legend.allocated')}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
            <Line 
              type="monotone" 
              dataKey="committed" 
              stroke="hsl(142 76% 36%)" 
              strokeWidth={2}
              name={t('budget:burnRateChart.legend.committed')}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
            <Line 
              type="monotone" 
              dataKey="billed" 
              stroke="hsl(var(--destructive))" 
              strokeWidth={2}
              name={t('budget:burnRateChart.legend.billed')}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}