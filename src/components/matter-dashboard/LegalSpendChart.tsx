import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import type { MonthlySpendData } from '@/types/matterDashboard';
import { format, subMonths, addMonths } from 'date-fns';
import { de } from 'date-fns/locale';

interface LegalSpendChartProps {
  monthlyData?: MonthlySpendData[];
  isLoading: boolean;
}

export function LegalSpendChart({ monthlyData, isLoading }: LegalSpendChartProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Legal Spend im Zeitverlauf</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[300px]" />
        </CardContent>
      </Card>
    );
  }

  if (!monthlyData || monthlyData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Legal Spend im Zeitverlauf</CardTitle>
          <CardDescription>Budget und WIP nach Monat</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center text-muted-foreground">
            Keine Daten verfügbar
          </div>
        </CardContent>
      </Card>
    );
  }

  const formatValue = (value: number) => {
    if (value >= 1000000) return `€${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `€${(value / 1000).toFixed(0)}k`;
    return `€${value}`;
  };

  // Calculate dynamic date labels for the chart
  const currentDate = new Date();
  const startMonth = format(subMonths(currentDate, 6), 'MMM yyyy', { locale: de });
  const endMonth = format(addMonths(currentDate, 6), 'MMM yyyy', { locale: de });
  const currentMonthLabel = format(currentDate, 'MMM yyyy', { locale: de });
  const currentMonthKey = format(currentDate, 'MMM yy', { locale: de });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Legal Spend im Zeitverlauf</CardTitle>
        <CardDescription>
          Budget und WIP nach Monat ({startMonth} - {endMonth}) • Aktuell: {currentMonthLabel}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis 
              dataKey="month" 
              className="text-xs"
              tick={{ fill: 'hsl(var(--muted-foreground))' }}
            />
            <YAxis 
              className="text-xs"
              tick={{ fill: 'hsl(var(--muted-foreground))' }}
              tickFormatter={formatValue}
            />
            <Tooltip 
              formatter={(value: number) => formatValue(value)}
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '6px'
              }}
            />
            <Legend />
            <ReferenceLine 
              x={currentMonthKey} 
              stroke="hsl(var(--muted-foreground))" 
              strokeDasharray="3 3"
              label={{ 
                value: 'Heute', 
                position: 'top',
                fill: 'hsl(var(--muted-foreground))',
                fontSize: 12
              }}
            />
            <Line 
              type="monotone" 
              dataKey="budget" 
              stroke="hsl(var(--primary))" 
              strokeWidth={2}
              name="Budget"
              dot={{ fill: 'hsl(var(--primary))' }}
            />
            <Line 
              type="monotone" 
              dataKey="wip" 
              stroke="hsl(var(--accent))" 
              strokeWidth={2}
              name="WIP"
              dot={{ fill: 'hsl(var(--accent))' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
