import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Euro, TrendingUp, AlertTriangle, Download, CheckCircle } from 'lucide-react';
import { BudgetSelector } from '@/components/budget/BudgetSelector';
import { BudgetOverviewCards } from '@/components/budget/BudgetOverviewCards';
import { BudgetAlertBanner } from '@/components/budget/BudgetAlertBanner';
import { BudgetAllocationTable } from '@/components/budget/BudgetAllocationTable';
import { BudgetBurnRateChart } from '@/components/budget/BudgetBurnRateChart';
import { BudgetForecastPanel } from '@/components/budget/BudgetForecastPanel';
import { CreateBudgetDialog } from '@/components/budget/CreateBudgetDialog';
import { CreateAllocationDialog } from '@/components/budget/CreateAllocationDialog';
import { BudgetApprovalQueue } from '@/components/budget/BudgetApprovalQueue';
import { BudgetYearComparison } from '@/components/budget/BudgetYearComparison';
import { BudgetExportDialog } from '@/components/budget/BudgetExportDialog';
import { useBudget } from '@/hooks/useBudget';
import { useBudgetAllocations } from '@/hooks/useBudgetAllocations';
import { useBudgetSummary } from '@/hooks/useBudgetSummary';
import { useBudgetAlerts } from '@/hooks/useBudgetAlerts';
import { useBudgetBurnRate } from '@/hooks/useBudgetBurnRate';
import { Skeleton } from '@/components/ui/skeleton';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';

export default function Budget() {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [createBudgetOpen, setCreateBudgetOpen] = useState(false);
  const [createAllocationOpen, setCreateAllocationOpen] = useState(false);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);

  const { data: budgets, isLoading: budgetsLoading, refetch: refetchBudgets } = useBudget(selectedYear);
  const selectedBudget = budgets?.[0];
  
  const { data: allocations = [], isLoading: allocationsLoading, refetch: refetchAllocations } = useBudgetAllocations(selectedBudget?.id);
  const { data: summary, isLoading: summaryLoading } = useBudgetSummary(selectedBudget?.id);
  const alerts = useBudgetAlerts(allocations);
  const { 
    data: burnRateData, 
    isLoading: isBurnRateLoading,
    error: burnRateError 
  } = useBudgetBurnRate(selectedBudget?.id);

  const isLoading = budgetsLoading || allocationsLoading || summaryLoading;

  const handleBudgetCreated = () => {
    refetchBudgets();
  };

  const handleAllocationCreated = () => {
    refetchAllocations();
  };

  if (isLoading) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="flex-1 overflow-auto p-8">
            <div className="container mx-auto space-y-6 py-6">
              <Skeleton className="h-12 w-64" />
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-32" />
                ))}
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (!selectedBudget) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="flex-1 overflow-auto p-8">
            <div className="container mx-auto py-12">
              <Card>
                <CardHeader className="text-center">
                  <Euro className="mx-auto h-12 w-12 text-muted-foreground" />
                  <CardTitle>Kein Budget vorhanden</CardTitle>
                  <CardDescription>
                    Erstellen Sie ein Jahresbudget für {selectedYear}, um zu beginnen.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex justify-center">
                  <Button onClick={() => setCreateBudgetOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Jahresbudget erstellen
                  </Button>
                </CardContent>
              </Card>
              <CreateBudgetDialog
                open={createBudgetOpen}
                onOpenChange={setCreateBudgetOpen}
                onSuccess={handleBudgetCreated}
              />
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 overflow-auto p-8">
          <div className="container mx-auto space-y-6 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Budget Management</h1>
                <p className="text-muted-foreground">
                  Verwalten Sie Ihr Jahresbudget und Allokationen
                </p>
        </div>
        <div className="flex items-center gap-4">
          <BudgetSelector value={selectedYear} onChange={setSelectedYear} />
          <Button onClick={() => setExportDialogOpen(true)} variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Exportieren
          </Button>
          <Button onClick={() => setCreateBudgetOpen(true)} variant="outline">
            <Plus className="mr-2 h-4 w-4" />
            Neues Budget
          </Button>
        </div>
      </div>

      {alerts.length > 0 && <BudgetAlertBanner alerts={alerts} />}

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">
            <Euro className="mr-2 h-4 w-4" />
            Übersicht
          </TabsTrigger>
          <TabsTrigger value="allocations">
            <TrendingUp className="mr-2 h-4 w-4" />
            Allokationen
          </TabsTrigger>
          <TabsTrigger value="analytics">
            <AlertTriangle className="mr-2 h-4 w-4" />
            Analysen
          </TabsTrigger>
          <TabsTrigger value="approvals">
            <CheckCircle className="mr-2 h-4 w-4" />
            Genehmigungen
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {summary && <BudgetOverviewCards summary={summary} />}
          
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <BudgetBurnRateChart 
                data={burnRateData}
                isLoading={isBurnRateLoading}
                error={burnRateError}
              />
            </div>
            <div>
              {summary && (
                <BudgetForecastPanel
                  totalBudget={summary.total_allocated}
                  consumed={summary.total_consumed}
                  reserved={summary.total_reserved}
                />
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="allocations" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Budgetallokationen</CardTitle>
                  <CardDescription>
                    Verwalten Sie die Verteilung Ihres Budgets
                  </CardDescription>
                </div>
                <Button onClick={() => setCreateAllocationOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Neue Allokation
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <BudgetAllocationTable 
                allocations={allocations} 
                onUpdate={refetchAllocations}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <BudgetYearComparison currentYear={selectedYear} />
          <div className="grid gap-6 lg:grid-cols-2">
            <BudgetBurnRateChart 
              data={burnRateData}
              isLoading={isBurnRateLoading}
              error={burnRateError}
            />
            {summary && (
              <BudgetForecastPanel
                totalBudget={summary.total_allocated}
                consumed={summary.total_consumed}
                reserved={summary.total_reserved}
              />
            )}
          </div>
        </TabsContent>

        <TabsContent value="approvals" className="space-y-6">
          <BudgetApprovalQueue />
        </TabsContent>
      </Tabs>

      <CreateBudgetDialog
        open={createBudgetOpen}
        onOpenChange={setCreateBudgetOpen}
        onSuccess={handleBudgetCreated}
      />

      {selectedBudget && (
        <>
          <CreateAllocationDialog
            open={createAllocationOpen}
            onOpenChange={setCreateAllocationOpen}
            budgetId={selectedBudget.id}
            onSuccess={handleAllocationCreated}
          />
          <BudgetExportDialog
            open={exportDialogOpen}
            onOpenChange={setExportDialogOpen}
            budget={selectedBudget}
            allocations={allocations}
          />
        </>
      )}
          </div>
        </main>
      </div>
    </div>
  );
}
