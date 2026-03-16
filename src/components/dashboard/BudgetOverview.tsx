import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, Euro } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useBudget } from "@/hooks/useBudget";
import { useBudgetAllocations } from "@/hooks/useBudgetAllocations";
import { Skeleton } from "@/components/ui/skeleton";

export function BudgetOverview() {
  const { t } = useTranslation(['dashboard']);
  const { data: budgets, isLoading: budgetsLoading } = useBudget();

  // Use the first (most recent) budget
  const activeBudget = budgets?.[0];
  const { data: allocations, isLoading: allocationsLoading } = useBudgetAllocations(activeBudget?.id);

  const isLoading = budgetsLoading || allocationsLoading;

  if (isLoading) {
    return (
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="text-legal-gray">{t('budgetByLegalAreas')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    );
  }

  // No budget exists for this org — show empty state
  if (!activeBudget || !allocations || allocations.length === 0) {
    return (
      <Card className="shadow-card">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-legal-gray">{t('budgetByLegalAreas')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            {t('common:noData', { defaultValue: 'Kein Budget für diese Organisation vorhanden.' })}
          </div>
        </CardContent>
      </Card>
    );
  }

  const totalBudget = activeBudget.total_budget || 0;
  const totalAllocated = allocations.reduce((sum, a) => sum + (a.allocated_amount || 0), 0);
  const totalConsumed = allocations.reduce((sum, a) => sum + (a.consumed_amount || 0), 0);
  const totalAvailable = totalBudget - totalConsumed;

  const budgetData = allocations.map(a => {
    const allocated = a.allocated_amount || 0;
    const consumed = a.consumed_amount || 0;
    const percentage = allocated > 0 ? Math.round((consumed / allocated) * 100) : 0;
    return {
      category: a.matter_type,
      spent: consumed,
      budget: allocated,
      percentage: Math.min(percentage, 100),
    };
  });

  return (
    <Card className="shadow-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-legal-gray">{t('budgetByLegalAreas')}</CardTitle>
        <Button variant="ghost" size="sm">
          {t('common:details')}
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-3 gap-4 p-4 bg-gradient-subtle rounded-lg">
          <div className="text-center">
            <div className="text-2xl font-bold text-legal-gray">
              €{(totalConsumed / 1000).toFixed(0)}k
            </div>
            <div className="text-xs text-muted-foreground">{t('spent')}</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-legal-gray">
              €{(totalBudget / 1000).toFixed(0)}k
            </div>
            <div className="text-xs text-muted-foreground">Budget</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-accent">
              €{(totalAvailable / 1000).toFixed(0)}k
            </div>
            <div className="text-xs text-muted-foreground">{t('available')}</div>
          </div>
        </div>

        <div className="space-y-4">
          {budgetData.map((item, index) => (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-legal-gray">
                  {item.category}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    €{(item.spent / 1000).toFixed(0)}k / €{(item.budget / 1000).toFixed(0)}k
                  </span>
                </div>
              </div>
              <Progress value={item.percentage} className="h-2" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
