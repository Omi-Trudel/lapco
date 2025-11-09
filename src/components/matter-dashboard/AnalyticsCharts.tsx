import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { getMatterTypeDisplayName } from '@/utils/matterTypeMapper';

interface AnalyticsChartsProps {
  data?: {
    matterTypeData?: Array<{ matter_type: string; budget: number; matter_count: number }>;
    regionalData?: Array<{ region: string; budget: number; wip: number; matter_count: number }>;
    pricingTypeData?: Array<{ pricing_type: string; budget: number; work_package_count: number }>;
    bidderParticipation?: Array<{ 
      anbieter_name: string; 
      anbieter_id: string;
      invitation_count: number; 
      submission_count: number;
      acceptance_count: number;
    }>;
  };
  isLoading: boolean;
}

// Colors for Matter Type Pie Chart
const MATTER_TYPE_COLORS = [
  'hsl(var(--chart-1))',  // Blue
  'hsl(var(--chart-2))',  // Green
  'hsl(var(--chart-3))',  // Orange
  'hsl(var(--chart-4))',  // Purple
  'hsl(var(--chart-5))',  // Teal
  'hsl(var(--chart-6))',  // Rose
  'hsl(var(--chart-7))',  // Yellow
  'hsl(var(--chart-8))'   // Deep Purple
];

// Colors for Pricing Type Pie Chart (semantic color mapping)
const PRICING_TYPE_COLORS = [
  'hsl(var(--chart-2))',  // Green - for "Festpreis" (stable)
  'hsl(var(--chart-3))',  // Orange - for "Cap" (limited risk)
  'hsl(var(--chart-1))',  // Blue - for "Aufwand" (standard)
  'hsl(var(--chart-5))',  // Teal
  'hsl(var(--chart-4))',  // Purple
];

export function AnalyticsCharts({ data, isLoading }: AnalyticsChartsProps) {
  if (isLoading) {
    return (
      <div className="space-y-6">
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
              <CardTitle>Budget nach Pricing Type</CardTitle>
            </CardHeader>
            <CardContent>
              <Skeleton className="h-[300px]" />
            </CardContent>
          </Card>
        </div>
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
    <div className="space-y-6">
      {/* Top Row: Two Pie Charts Side by Side */}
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
                    label={(entry) => `${getMatterTypeDisplayName(entry.matter_type)}: ${formatCurrency(entry.budget)}`}
                  >
                  {data.matterTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={MATTER_TYPE_COLORS[index % MATTER_TYPE_COLORS.length]} />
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

        {/* Budget by Pricing Type */}
        <Card>
          <CardHeader>
            <CardTitle>Budget nach Pricing Type</CardTitle>
            <CardDescription>Verteilung nach Abrechnungsmodell</CardDescription>
          </CardHeader>
          <CardContent>
            {data?.pricingTypeData && data.pricingTypeData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={data.pricingTypeData}
                    dataKey="budget"
                    nameKey="pricing_type"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={(entry) => `${entry.pricing_type}: ${formatCurrency(entry.budget)}`}
                  >
                  {data.pricingTypeData.map((entry, index) => (
                    <Cell key={`cell-pricing-${index}`} fill={PRICING_TYPE_COLORS[index % PRICING_TYPE_COLORS.length]} />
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
      </div>

      {/* Bottom Row: Bidder Participation (Full Width) */}
      <Card>
        <CardHeader>
          <CardTitle>Bieter-Beteiligung</CardTitle>
          <CardDescription>Einladungen und Einreichungen pro Kanzlei</CardDescription>
        </CardHeader>
        <CardContent>
          {data?.bidderParticipation && data.bidderParticipation.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart 
                data={data.bidderParticipation}
                margin={{ top: 20, right: 30, left: 20, bottom: 80 }}
              >
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis 
                  dataKey="anbieter_name" 
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  interval={0}
                  className="text-xs"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                />
                <YAxis 
                  label={{ value: 'Anzahl', angle: -90, position: 'insideLeft' }}
                  className="text-xs"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px'
                  }}
                  formatter={(value: number, name: string) => {
                    const labels: Record<string, string> = {
                      invitation_count: 'Eingeladen',
                      submission_count: 'Eingereicht',
                      acceptance_count: 'Ausgewählt'
                    };
                    return [value, labels[name] || name];
                  }}
                />
                <Legend 
                  wrapperStyle={{ paddingTop: '20px' }}
                  formatter={(value: string) => {
                    const labels: Record<string, string> = {
                      invitation_count: 'Eingeladen',
                      submission_count: 'Eingereicht',
                      acceptance_count: 'Ausgewählt'
                    };
                    return labels[value] || value;
                  }}
                />
                <Bar 
                  dataKey="invitation_count" 
                  fill="hsl(var(--primary))" 
                  name="invitation_count"
                />
                <Bar 
                  dataKey="submission_count" 
                  fill="hsl(var(--chart-2))" 
                  name="submission_count"
                />
                <Bar 
                  dataKey="acceptance_count" 
                  fill="hsl(var(--chart-3))" 
                  name="acceptance_count"
                />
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
