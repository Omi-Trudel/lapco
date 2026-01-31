import { useState } from 'react';
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation(['budget', 'common']);
  const [showEditDialog, setShowEditDialog] = useState(false);

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card className="cursor-pointer hover:border-primary transition-colors" onClick={() => setShowEditDialog(true)}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('budget:cards.totalBudget')}</CardTitle>
            <div className="flex items-center gap-2">
              <Pencil className="h-3 w-3 text-muted-foreground" />
              <Euro className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(summary.total_budget)}</div>
            <p className="text-xs text-muted-foreground">{t('budget:cards.totalBudgetDesc')}</p>
          </CardContent>
        </Card>
      
      <Card 
        className="cursor-pointer hover:border-primary transition-colors" 
        onClick={onNavigateToAllocations}
      >
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{t('budget:cards.allocated')}</CardTitle>
          <Wallet className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(summary.total_allocated)}</div>
          <p className="text-xs text-muted-foreground">{t('budget:cards.allocatedDesc')}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{t('budget:cards.committed')}</CardTitle>
          <TrendingUp className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(summary.total_committed)}</div>
          <p className="text-xs text-muted-foreground">{t('budget:cards.committedDesc')}</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{t('budget:cards.billed')}</CardTitle>
          <TrendingDown className="h-4 w-4 text-destructive" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(summary.total_billed)}</div>
          <p className="text-xs text-muted-foreground">{t('budget:cards.billedDesc', { percent: summary.billed_pct.toFixed(1) })}</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{t('budget:cards.available')}</CardTitle>
          <Euro className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(summary.total_available)}</div>
          <p className="text-xs text-muted-foreground">{t('budget:cards.availableDesc')}</p>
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