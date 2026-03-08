import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, Euro } from "lucide-react";
import { useTranslation } from "react-i18next";

export function BudgetOverview() {
  const { t } = useTranslation(['dashboard']);

  const budgetData = [{
    category: t('categories.maAdvisory'),
    spent: 1200000,
    budget: 1500000,
    percentage: 80,
    trend: "up",
    trendValue: "+15%"
  }, {
    category: t('categories.employmentLaw'),
    spent: 890000,
    budget: 1100000,
    percentage: 81,
    trend: "down",
    trendValue: "-8%"
  }, {
    category: t('categories.ipPatents'),
    spent: 450000,
    budget: 600000,
    percentage: 75,
    trend: "up",
    trendValue: "+12%"
  }, {
    category: t('categories.compliance'),
    spent: 223000,
    budget: 563000,
    percentage: 40,
    trend: "down",
    trendValue: "-5%"
  }];

  const totalSpent = budgetData.reduce((sum, item) => sum + item.spent, 0);
  const totalBudget = budgetData.reduce((sum, item) => sum + item.budget, 0);
  return <Card className="shadow-card">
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
              €{(totalSpent / 1000).toFixed(0)}k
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
              €{((totalBudget - totalSpent) / 1000).toFixed(0)}k
            </div>
            <div className="text-xs text-muted-foreground">{t('available')}</div>
          </div>
        </div>

        <div className="space-y-4">
          {budgetData.map((item, index) => <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-legal-gray">
                  {item.category}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    €{(item.spent / 1000).toFixed(0)}k / €{(item.budget / 1000).toFixed(0)}k
                  </span>
                  <div className={`flex items-center gap-1 ${item.trend === "up" ? "text-destructive" : "text-accent"}`}>
                    {item.trend === "up" ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                    <span className="text-xs">{item.trendValue}</span>
                  </div>
                </div>
              </div>
              <Progress value={item.percentage} className="h-2" />
            </div>)}
        </div>
      </CardContent>
    </Card>;
}
