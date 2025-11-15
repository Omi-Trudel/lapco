import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '@/lib/utils';

interface BudgetBurnRateChartProps {
  data?: Array<{
    date: string;
    consumed: number;
    reserved: number;
    forecast: number;
  }>;
}

export function BudgetBurnRateChart({ data = [] }: BudgetBurnRateChartProps) {
  // Generate sample data if none provided
  const chartData = data.length > 0 ? data : [
    { date: 'Jan', consumed: 50000, reserved: 30000, forecast: 55000 },
    { date: 'Feb', consumed: 120000, reserved: 40000, forecast: 130000 },
    { date: 'Mrz', consumed: 180000, reserved: 50000, forecast: 195000 },
    { date: 'Apr', consumed: 250000, reserved: 60000, forecast: 270000 },
    { date: 'Mai', consumed: 320000, reserved: 70000, forecast: 350000 },
    { date: 'Jun', consumed: 400000, reserved: 80000, forecast: 430000 },
    { date: 'Jul', consumed: 480000, reserved: 90000, forecast: 510000 },
    { date: 'Aug', consumed: 560000, reserved: 100000, forecast: 590000 },
    { date: 'Sep', consumed: 640000, reserved: 110000, forecast: 670000 },
    { date: 'Okt', consumed: 720000, reserved: 120000, forecast: 750000 },
    { date: 'Nov', consumed: 800000, reserved: 130000, forecast: 830000 },
    { date: 'Dez', consumed: 880000, reserved: 140000, forecast: 910000 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Budget Burn Rate</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="date" className="text-xs" />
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
            <Line 
              type="monotone" 
              dataKey="consumed" 
              stroke="hsl(var(--destructive))" 
              strokeWidth={2}
              name="Verbraucht"
            />
            <Line 
              type="monotone" 
              dataKey="reserved" 
              stroke="hsl(var(--primary))" 
              strokeWidth={2}
              name="Reserviert"
            />
            <Line 
              type="monotone" 
              dataKey="forecast" 
              stroke="hsl(var(--muted-foreground))" 
              strokeWidth={2}
              strokeDasharray="5 5"
              name="Prognose"
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
