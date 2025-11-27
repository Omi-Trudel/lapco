import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface BudgetForecastPanelProps {
  totalBudget: number;
  consumed: number;
  committed: number;
  monthsRemaining?: number;
}

export function BudgetForecastPanel({ 
  totalBudget, 
  consumed, 
  committed,
  monthsRemaining = 6
}: BudgetForecastPanelProps) {
  const available = totalBudget - consumed - committed;
  const currentUtilization = ((consumed + committed) / totalBudget) * 100;
  
  // Simple projection based on current burn rate
  const monthsElapsed = 12 - monthsRemaining;
  const monthlyBurnRate = monthsElapsed > 0 ? consumed / monthsElapsed : 0;
  const projectedYearEnd = consumed + (monthlyBurnRate * monthsRemaining);
  const projectedOverrun = projectedYearEnd > totalBudget;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Budgetprognose
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Aktuelle Auslastung</span>
            <Badge variant={currentUtilization > 90 ? 'destructive' : currentUtilization > 75 ? 'secondary' : 'default'}>
              {currentUtilization.toFixed(1)}%
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Verbleibende Monate</span>
            <span className="text-sm font-medium">{monthsRemaining}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Ø Monatliche Burn Rate</span>
            <span className="text-sm font-medium">{formatCurrency(monthlyBurnRate)}</span>
          </div>
        </div>

        <div className="border-t pt-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Hochrechnung Jahresende</span>
              <span className="text-lg font-bold">{formatCurrency(projectedYearEnd)}</span>
            </div>
            {projectedOverrun ? (
              <div className="flex items-center gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                <AlertTriangle className="h-4 w-4" />
                <span>
                  Überschreitung um {formatCurrency(projectedYearEnd - totalBudget)} erwartet
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-md bg-primary/10 p-3 text-sm text-primary">
                <CheckCircle className="h-4 w-4" />
                <span>
                  Budget voraussichtlich ausreichend
                </span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
