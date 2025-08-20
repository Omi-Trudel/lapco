import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, DollarSign } from "lucide-react";

const budgetData = [
  {
    category: "M&A Beratung",
    spent: 245000,
    budget: 300000,
    percentage: 82,
    trend: "up",
    trendValue: "+15%",
  },
  {
    category: "Arbeitsrecht",
    spent: 89000,
    budget: 150000,
    percentage: 59,
    trend: "down",
    trendValue: "-8%",
  },
  {
    category: "IP & Patente",
    spent: 67000,
    budget: 100000,
    percentage: 67,
    trend: "up",
    trendValue: "+22%",
  },
  {
    category: "Compliance",
    spent: 34000,
    budget: 80000,
    percentage: 43,
    trend: "down",
    trendValue: "-5%",
  },
];

export function BudgetOverview() {
  const totalSpent = budgetData.reduce((sum, item) => sum + item.spent, 0);
  const totalBudget = budgetData.reduce((sum, item) => sum + item.budget, 0);

  return (
    <Card className="shadow-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-legal-gray">Budget Übersicht 2024</CardTitle>
        <Button variant="ghost" size="sm">
          Details
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-3 gap-4 p-4 bg-gradient-subtle rounded-lg">
          <div className="text-center">
            <div className="text-2xl font-bold text-legal-gray">
              €{(totalSpent / 1000).toFixed(0)}k
            </div>
            <div className="text-xs text-muted-foreground">Ausgegeben</div>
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
            <div className="text-xs text-muted-foreground">Verfügbar</div>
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
                  <div className={`flex items-center gap-1 ${
                    item.trend === "up" ? "text-destructive" : "text-accent"
                  }`}>
                    {item.trend === "up" ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    <span className="text-xs">{item.trendValue}</span>
                  </div>
                </div>
              </div>
              <Progress 
                value={item.percentage} 
                className="h-2"
              />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}