import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

interface AnalyticsChartsProps {
  data?: {
    matterTypeData?: Array<{ matter_type: string; budget: number; matter_count: number }>;
    regionalData?: Array<{ region: string; budget: number; wip: number; matter_count: number }>;
    bidderParticipation?: Array<{ matter_type: string; invited: number; submitted: number }>;
  };
  isLoading: boolean;
}

const COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))'
];

export function AnalyticsCharts({ data, isLoading }: AnalyticsChartsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Budget nach Mandatstyp</CardTitle>
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[300px]" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Bieter-Beteiligung</CardTitle>
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[300px]" />
          </CardContent>
        </Card>
      </div>
    );
  }

  const formatCurrency = (value: number) => {
    if (value >= 1000000) return `€${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `€${(value / 1000).toFixed(0)}k`;
    return `€${value}`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Budget by Matter Type */}
      <Card>
        <CardHeader>
          <CardTitle>Budget nach Mandatstyp</CardTitle>
          <CardDescription>Verteilung des Gesamtbudgets</CardDescription>
        </CardHeader>
        <CardContent>
          {data?.matterTypeData && data.matterTypeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={data.matterTypeData}
                  dataKey="budget"
                  nameKey="matter_type"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={(entry) => `${entry.matter_type}: ${formatCurrency(entry.budget)}`}
                >
                  {data.matterTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-muted-foreground">
              Keine Daten verfügbar
            </div>
          )}
        </CardContent>
      </Card>

      {/* Bidder Participation */}
      <Card>
        <CardHeader>
          <CardTitle>Bieter-Beteiligung</CardTitle>
          <CardDescription>Eingeladen vs. Eingereicht nach Mandatstyp</CardDescription>
        </CardHeader>
        <CardContent>
          {data?.bidderParticipation && data.bidderParticipation.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.bidderParticipation}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis 
                  dataKey="matter_type" 
                  className="text-xs"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                />
                <YAxis 
                  className="text-xs"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px'
                  }}
                />
                <Legend />
                <Bar dataKey="invited" fill="hsl(var(--primary))" name="Eingeladen" />
                <Bar dataKey="submitted" fill="hsl(var(--accent))" name="Eingereicht" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-muted-foreground">
              Keine Daten verfügbar
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
