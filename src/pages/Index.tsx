import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { KPICard } from "@/components/dashboard/KPICard";
import { RFPQuickStart } from "@/components/dashboard/RFPQuickStart";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { BudgetOverview } from "@/components/dashboard/BudgetOverview";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { 
  DollarSign, 
  FileText, 
  Building2, 
  TrendingUp,
  Users,
  Clock
} from "lucide-react";

const Index = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Laden...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold text-legal-gray">LegalTech Platform</h1>
          <p className="text-muted-foreground">Sie müssen sich anmelden, um auf das Dashboard zuzugreifen.</p>
          <Button asChild>
            <a href="/auth">Zur Anmeldung</a>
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
          <div className="space-y-6">
            {/* Header */}
            <div>
              <h1 className="text-3xl font-bold text-legal-gray">Dashboard</h1>
              <p className="text-muted-foreground">
                Überblick über Ihre Mandatsvergabe und laufende Projekte
              </p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <KPICard
                title="Gesamtbudget 2024"
                value="€2.4M"
                change="+12% vs. Vorjahr"
                changeType="positive"
                icon={DollarSign}
              />
              <KPICard
                title="Aktive RFPs"
                value="12"
                change="3 neue diese Woche"
                changeType="neutral"
                icon={FileText}
              />
              <KPICard
                title="Kanzleien im Panel"
                value="47"
                change="+5 neue Partner"
                changeType="positive"
                icon={Building2}
              />
              <KPICard
                title="Kosteneinsparung"
                value="€340k"
                change="+18% Effizienz"
                changeType="positive"
                icon={TrendingUp}
              />
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <RecentActivity />
                <BudgetOverview />
              </div>
              <div className="space-y-6">
                <RFPQuickStart />
                
                {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-4">
                  <KPICard
                    title="Ø Antwortzeit"
                    value="3.2 Tage"
                    icon={Clock}
                    className="col-span-2"
                  />
                  <KPICard
                    title="Panel Diversität"
                    value="68%"
                    change="+8% vs. Q3"
                    changeType="positive"
                    icon={Users}
                  />
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Index;
