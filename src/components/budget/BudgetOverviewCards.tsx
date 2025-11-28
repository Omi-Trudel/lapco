import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Euro, TrendingDown, TrendingUp, Wallet, Pencil } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import type { BudgetSummary } from '@/types/budget';
import { EditTotalBudgetDialog } from './EditTotalBudgetDialog';
import { Button } from '@/components/ui/button';

interface BudgetOverviewCardsProps {
  summary: BudgetSummary;
  budgetId: string;
  fiscalYear: number;
  onUpdate: () => void;
  onNavigateToAllocations?: () => void;
}

export function BudgetOverviewCards({ summary, budgetId, fiscalYear, onUpdate, onNavigateToAllocations }: BudgetOverviewCardsProps) {
  const [showEditDialog, setShowEditDialog] = useState(false);

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card className="cursor-pointer hover:border-primary transition-colors" onClick={() => setShowEditDialog(true)}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gesamtbudget</CardTitle>
            <div className="flex items-center gap-2">
              <Pencil className="h-3 w-3 text-muted-foreground" />
              <Euro className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(summary.total_budget)}</div>
            <p className="text-xs text-muted-foreground">Geschäftsjahr · Klicken zum Bearbeiten</p>
          </CardContent>
        </Card>
      
      <Card 
        className="cursor-pointer hover:border-primary transition-colors" 
        onClick={onNavigateToAllocations}
      >
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Allokiert</CardTitle>
          <Wallet className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(summary.total_allocated)}</div>
          <p className="text-xs text-muted-foreground">Vorab verteilt · Klicken für Details</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Gebunden (TBV)</CardTitle>
          <TrendingUp className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(summary.total_committed)}</div>
          <p className="text-xs text-muted-foreground">Vergebene Mandate</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Verbraucht</CardTitle>
          <TrendingDown className="h-4 w-4 text-destructive" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(summary.total_consumed)}</div>
          <p className="text-xs text-muted-foreground">{summary.utilization_pct.toFixed(1)}% Auslastung</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Verfügbar</CardTitle>
          <Euro className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(summary.total_available)}</div>
          <p className="text-xs text-muted-foreground">Noch verwendbar</p>
        </CardContent>
      </Card>
    </div>

      <EditTotalBudgetDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        budgetId={budgetId}
        currentAmount={summary.total_budget}
        totalAllocated={summary.total_allocated}
        fiscalYear={fiscalYear}
        onSuccess={onUpdate}
      />
    </>
  );
}
