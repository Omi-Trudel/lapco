import { useState, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, Eye, FileText, Users, Award } from "lucide-react";
import { LawFirmService } from "@/services/lawFirmService";
import { LawFirmAnalytics, DateRange } from "@/types/lawFirm";
import { format, subDays } from "date-fns";

export default function LawFirmDashboard() {
  const [analytics, setAnalytics] = useState<LawFirmAnalytics[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange] = useState<DateRange>({
    start: format(subDays(new Date(), 30), 'yyyy-MM-dd'),
    end: format(new Date(), 'yyyy-MM-dd')
  });

  // For demo, using Big Law's ID
  const firmId = '550e8400-e29b-41d4-a716-446655440003';

  useEffect(() => {
    loadAnalytics();
  }, [dateRange]);

  const loadAnalytics = async () => {
    try {
      const data = await LawFirmService.getAnalytics(firmId, dateRange);
      setAnalytics(data);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = (field: keyof LawFirmAnalytics) => {
    return analytics.reduce((sum, day) => sum + (day[field] as number), 0);
  };

  const calculateTrend = (field: keyof LawFirmAnalytics) => {
    if (analytics.length < 2) return 0;
    const recent = analytics.slice(0, 7);
    const previous = analytics.slice(7, 14);
    const recentAvg = recent.reduce((sum, d) => sum + (d[field] as number), 0) / recent.length;
    const previousAvg = previous.reduce((sum, d) => sum + (d[field] as number), 0) / previous.length;
    return previousAvg > 0 ? ((recentAvg - previousAvg) / previousAvg) * 100 : 0;
  };

  const kpiData = [
    {
      title: "Profile Views",
      value: calculateTotal('profile_views'),
      trend: calculateTrend('profile_views'),
      icon: Eye
    },
    {
      title: "RFP Einladungen",
      value: calculateTotal('rfp_invitations_received'),
      trend: calculateTrend('rfp_invitations_received'),
      icon: FileText
    },
    {
      title: "Leads generiert",
      value: calculateTotal('leads_generated'),
      trend: calculateTrend('leads_generated'),
      icon: Users
    },
    {
      title: "Win Rate",
      value: analytics.length > 0 
        ? Math.round((calculateTotal('rfp_responses_submitted') / Math.max(calculateTotal('rfp_invitations_received'), 1)) * 100)
        : 0,
      trend: 0,
      icon: Award,
      isPercentage: true
    }
  ];

  return (
    <div className="min-h-screen flex w-full bg-background">
      <Sidebar />
      <div className="flex-1">
        <Header />
        <main className="p-6">
          {/* Header */}
          <div className="mb-6">
            <div className="text-sm text-muted-foreground mb-2">
              Kanzleiprofile &gt; Dashboard
            </div>
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold">Dashboard</h1>
                <p className="text-muted-foreground mt-1">
                  Willkommen zurück! Hier ist Ihre Übersicht für die letzten 30 Tage.
                </p>
              </div>
              <Button variant="outline">Export</Button>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            {kpiData.map((kpi, idx) => {
              const Icon = kpi.icon;
              const isPositive = kpi.trend >= 0;
              return (
                <Card key={idx}>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      {kpi.title}
                    </CardTitle>
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">
                      {kpi.value}{kpi.isPercentage ? '%' : ''}
                    </div>
                    {kpi.trend !== 0 && (
                      <div className={`flex items-center gap-1 text-sm mt-2 ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                        {isPositive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                        <span>{Math.abs(kpi.trend).toFixed(1)}%</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="font-semibold">Profil bearbeiten</p>
                  <p className="text-sm text-muted-foreground">Daten aktualisieren</p>
                </div>
              </CardContent>
            </Card>
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="font-semibold">Anwälte verwalten</p>
                  <p className="text-sm text-muted-foreground">Team-Profile</p>
                </div>
              </CardContent>
            </Card>
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Eye className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="font-semibold">Medien hochladen</p>
                  <p className="text-sm text-muted-foreground">Fotos & Videos</p>
                </div>
              </CardContent>
            </Card>
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="font-semibold">Case Studies</p>
                  <p className="text-sm text-muted-foreground">Referenzen hinzufügen</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Letzte Aktivitäten</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.slice(0, 5).map((day, idx) => (
                  <div key={idx} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div>
                      <p className="font-medium">{format(new Date(day.date), 'dd. MMMM yyyy')}</p>
                      <p className="text-sm text-muted-foreground">
                        {day.profile_views} Profile Views • {day.leads_generated} Leads
                      </p>
                    </div>
                    <Badge variant="secondary">
                      {day.rfp_invitations_received} RFPs
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
