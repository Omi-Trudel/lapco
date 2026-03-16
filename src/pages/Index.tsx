import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from 'react-i18next';
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { KPICard } from "@/components/dashboard/KPICard";
import { ActiveRFPsCard } from "@/components/dashboard/ActiveRFPsCard";
import { AnbieterCountCard } from "@/components/dashboard/AnbieterCountCard";
import { RFPQuickStart } from "@/components/dashboard/RFPQuickStart";
import { ActiveMandates } from "@/components/dashboard/ActiveMandates";
import { BudgetOverview } from "@/components/dashboard/BudgetOverview";
import { MatterDashboard } from "@/components/matter-dashboard/MatterDashboard";
import { useAuth } from "@/hooks/useAuth";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useDashboardStats } from "@/hooks/useDashboardStats";
import { useSavingsStats } from "@/hooks/useSavingsStats";
import { useBudget } from "@/hooks/useBudget";
import { 
  Euro, 
  FileText, 
  Building2, 
  TrendingUp,
  Users,
  Clock
} from "lucide-react";

const Index = () => {
  const { t } = useTranslation(['dashboard', 'common', 'auth']);
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { dashboardStats, isLoading: isLoadingStats } = useDashboardStats();
  const { savingsStats, isLoading: isSavingsLoading } = useSavingsStats();
  const { data: budgets, isLoading: isBudgetLoading } = useBudget();

  // Derive budget total from real data
  const activeBudget = budgets?.[0];
  const budgetTotal = activeBudget?.total_budget || 0;
  const budgetDisplay = budgetTotal >= 1000
    ? `€${(budgetTotal / 1000).toFixed(0)}k`
    : `€${budgetTotal}`;

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner text={t('common:loading')} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold text-legal-gray">LegalTech Platform</h1>
          <p className="text-muted-foreground">{t('auth:loginToAccount')}</p>
          <Button asChild>
            <a href="/auth">{t('auth:login')}</a>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            <Tabs defaultValue="global" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="global">Global Dashboard</TabsTrigger>
                <TabsTrigger value="matter">Matter Dashboard</TabsTrigger>
              </TabsList>
              
              <TabsContent value="global" className="space-y-6">
                {/* Header */}
                <div>
                  <h1 className="text-3xl font-bold text-legal-gray">{t('dashboard:title')}</h1>
                  <p className="text-muted-foreground">
                    {t('dashboard:overview')}
                  </p>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <KPICard
                    title="Budget"
                    value={isBudgetLoading ? "..." : budgetDisplay}
                    change={activeBudget ? `FY ${activeBudget.fiscal_year}` : "Kein Budget"}
                    changeType="neutral"
                    icon={Euro}
                  />
                  <KPICard
                    title="Savings"
                    value={isSavingsLoading ? "..." : savingsStats.formattedTotalSavings}
                    change={`${savingsStats.savingsCount} RFPs mit Einsparungen`}
                    changeType="positive"
                    icon={TrendingUp}
                  />
                  <ActiveRFPsCard />
                  <AnbieterCountCard />
                </div>

                {/* Quick Start Actions */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <RFPQuickStart />
                </div>

                {/* Budget Overview - Full Width */}
                <BudgetOverview />

                {/* Active Mandates - Full Width */}
                <ActiveMandates />
              </TabsContent>
              
              <TabsContent value="matter" className="space-y-6">
                <MatterDashboard />
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Index;
