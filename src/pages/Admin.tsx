import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { CriteriaAdmin } from "@/components/admin/CriteriaAdmin";
import TemplateManager from "@/components/admin/TemplateManager";
import { EmailTemplateAdmin } from "@/components/admin/EmailTemplateAdmin";
import { InvoiceComparisonDiagnostics } from "@/components/admin/InvoiceComparisonDiagnostics";
import { OrganizationalUnitsAdmin } from "@/components/admin/OrganizationalUnitsAdmin";
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { repairAnbieterBoards } from '@/utils/anbieterBoardRepair';
import { runBoardRepair } from '@/utils/repairAnbieterBoards';
import { runAllMandatesWorkPackageRepair } from '@/utils/repairMandateWorkPackageIds';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertCircle, Building2, Star, BarChart3, Plus, Trash2, Edit } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';

interface Rating {
  id: string;
  anbieter_id: string;
  category: string;
  stars: number;
  comment: string | null;
  created_at: string;
  anbieter: { name: string };
}

interface Benchmark {
  id: string;
  category: string;
  average_stars: number;
  peer_group_avg: number | null;
  created_at: string;
}

export default function Admin() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isRepairing, setIsRepairing] = useState(false);
  const [isSubmittingD2, setIsSubmittingD2] = useState(false);
  const [isRepairingWorkPackages, setIsRepairingWorkPackages] = useState(false);
  const { toast } = useToast();
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [benchmarks, setBenchmarks] = useState<Benchmark[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  const [newBenchmark, setNewBenchmark] = useState({
    category: '',
    average_stars: 0,
    peer_group_avg: 0
  });

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
      return;
    }

    if (user) {
      checkAdminStatus();
      loadData();
    }
  }, [user, loading]);

  const checkAdminStatus = async () => {
    try {
      const { data } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user?.id)
        .eq('role', 'admin')
        .single();

      setIsAdmin(!!data);
      if (!data) {
        navigate('/');
      }
    } catch (error) {
      console.error('Error checking admin status:', error);
      navigate('/');
    }
  };

  const loadData = async () => {
    setLoadingData(true);
    try {
      // Load ratings with provider names
      const { data: ratingsData } = await supabase
        .from('bewertungen')
        .select(`
          *,
          anbieter:anbieter_id (name)
        `)
        .order('created_at', { ascending: false });

      // Load benchmarks
      const { data: benchmarksData } = await supabase
        .from('benchmark')
        .select('*')
        .order('created_at', { ascending: false });

      setRatings(ratingsData || []);
      setBenchmarks(benchmarksData || []);
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: "Fehler",
        description: "Fehler beim Laden der Daten",
        variant: "destructive",
      });
    } finally {
      setLoadingData(false);
    }
  };

  const handleCreateBenchmark = async () => {
    try {
      const { error } = await supabase
        .from('benchmark')
        .insert({
          category: newBenchmark.category,
          average_stars: newBenchmark.average_stars,
          peer_group_avg: newBenchmark.peer_group_avg || null
        });

      if (error) throw error;

      toast({
        title: "Erfolg", 
        description: "Benchmark erfolgreich erstellt",
      });
      setNewBenchmark({
        category: '',
        average_stars: 0,
        peer_group_avg: 0
      });
      loadData();
    } catch (error) {
      console.error('Error creating benchmark:', error);
      toast({
        title: "Fehler",
        description: "Fehler beim Erstellen des Benchmarks", 
        variant: "destructive",
      });
    }
  };

  const handleDeleteBenchmark = async (id: string) => {
    try {
      const { error } = await supabase
        .from('benchmark')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Erfolg",
        description: "Benchmark gelöscht",
      });
      loadData();
    } catch (error) {
      console.error('Error deleting benchmark:', error);
      toast({
        title: "Fehler", 
        description: "Fehler beim Löschen des Benchmarks",
        variant: "destructive",
      });
    }
  };

  const handleRepairBoards = async () => {
    setIsRepairing(true);
    try {
      // Run both repair utilities
      const templateResult = await repairAnbieterBoards();
      const idResult = await runBoardRepair();
      
      toast({
        title: "Board-Reparatur abgeschlossen",
        description: `Template-Reparatur: ${templateResult.repaired}/${templateResult.total} | ID-Reparatur: ${idResult.repaired}/${idResult.total}`,
      });
    } catch (error) {
      console.error('Board repair failed:', error);
      toast({
        title: "Fehler bei der Reparatur",
        description: "Board-Reparatur fehlgeschlagen. Siehe Konsole für Details.",
        variant: "destructive",
      });
    } finally {
      setIsRepairing(false);
    }
  };

  const handleRepairWorkPackageIds = async () => {
    setIsRepairingWorkPackages(true);
    try {
      const result = await runAllMandatesWorkPackageRepair();
      
      toast({
        title: "Work Package ID-Reparatur abgeschlossen",
        description: `${result.repaired} von ${result.total} Arbeitspaketen repariert`,
      });
    } catch (error) {
      console.error('Work package repair failed:', error);
      toast({
        title: "Fehler bei der Reparatur",
        description: "Work Package ID-Reparatur fehlgeschlagen. Siehe Konsole für Details.",
        variant: "destructive",
      });
    } finally {
      setIsRepairingWorkPackages(false);
    }
  };

  const handleSetD2Submitted = async () => {
    setIsSubmittingD2(true);
    try {
      const { data: mandates, error: mErr } = await supabase
        .from('mandates')
        .select('id, title')
        .ilike('title', 'D2%');
      if (mErr) throw mErr;
      if (!mandates || mandates.length === 0) {
        toast({
          title: "Nicht gefunden",
          description: "Kein Mandat mit Titel 'D2' gefunden.",
          variant: "destructive",
        });
        return;
      }

      const mandateIds = mandates.map(m => m.id);
      const { data: rfpsData, error: rErr } = await supabase
        .from('rfps')
        .select('id')
        .in('mandate_id', mandateIds);
      if (rErr) throw rErr;

      const rfpIds = (rfpsData || []).map(r => r.id);
      if (rfpIds.length === 0) {
        toast({
          title: "Keine RFPs",
          description: "Für Mandat 'D2' wurden keine RFPs gefunden.",
          variant: "destructive",
        });
        return;
      }

      const updates = await Promise.allSettled([
        supabase
          .from('rfp_invitations')
          .update({ status: 'submitted' })
          .in('rfp_id', rfpIds)
          .select('id'),
        supabase
          .from('anbieter_rfp_boards')
          .update({ status: 'submitted' })
          .in('rfp_id', rfpIds)
          .select('id'),
        supabase
          .from('external_work_package_submissions')
          .update({ status: 'submitted', submitted_at: new Date().toISOString() })
          .in('rfp_invitation_id', rfpIds)
          .select('id'),
      ]);

      const [invRes, boardsRes, submissionsRes] = updates;

      const invCount = invRes.status === 'fulfilled' ? (invRes.value.data?.length || 0) : 0;
      const boardsCount = boardsRes.status === 'fulfilled' ? (boardsRes.value.data?.length || 0) : 0;
      const submissionsCount = submissionsRes.status === 'fulfilled' ? (submissionsRes.value.data?.length || 0) : 0;

      toast({
        title: "Status gesetzt",
        description: `Einladungen: ${invCount} | Boards: ${boardsCount} | Submissions: ${submissionsCount}`,
      });
    } catch (error) {
      console.error('Error setting D2 submitted:', error);
      toast({
        title: "Fehler",
        description: "Status konnte nicht gesetzt werden.",
        variant: "destructive",
      });
    } finally {
      setIsSubmittingD2(false);
    }
  };

  if (loading || loadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Laden...</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Alert className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Sie haben keine Berechtigung für diese Seite.
          </AlertDescription>
        </Alert>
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
            <div>
              <h1 className="text-3xl font-bold text-legal-gray">Admin Panel</h1>
              <p className="text-muted-foreground">
                Verwaltung von Anbietern, Bewertungen und Benchmarks
              </p>
            </div>

            {/* System Maintenance Section */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>System-Wartung</CardTitle>
                <CardDescription>
                  Reparatur-Tools für Anbieter-Boards und Datenintegrität
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4 flex-wrap">
                  <Button 
                    onClick={handleRepairBoards}
                    disabled={isRepairing}
                    variant="outline"
                  >
                    {isRepairing ? "Repariere..." : "Anbieter-Boards reparieren"}
                  </Button>
                  <Button 
                    onClick={handleRepairWorkPackageIds}
                    disabled={isRepairingWorkPackages}
                    variant="outline"
                  >
                    {isRepairingWorkPackages ? "Repariere..." : "Work Package IDs reparieren"}
                  </Button>
                  <Button 
                    onClick={handleSetD2Submitted}
                    disabled={isSubmittingD2}
                    variant="outline"
                  >
                    {isSubmittingD2 ? "Setze Status..." : "D2 auf 'submitted' setzen"}
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  Behebt Template-Daten und UUID-Formatprobleme | Konvertiert wp-prefixed IDs zu UUIDs | Setzt D2-Status auf 'submitted'
                </p>
              </CardContent>
            </Card>

            <Tabs defaultValue={searchParams.get('tab') || "criteria"} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="criteria">Bewertungskriterien</TabsTrigger>
            <TabsTrigger value="benchmarks">Benchmarks ({benchmarks.length})</TabsTrigger>
            <TabsTrigger value="templates">Vorlagen</TabsTrigger>
            <TabsTrigger value="email">E-Mail</TabsTrigger>
            <TabsTrigger value="org-units">Organisationseinheiten</TabsTrigger>
            <TabsTrigger value="invoice-diagnostics">Invoice Diagnostics</TabsTrigger>
          </TabsList>

              <TabsContent value="criteria" className="space-y-6">
                <CriteriaAdmin />
              </TabsContent>

              <TabsContent value="benchmarks" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Plus className="h-5 w-5" />
                      Neuen Benchmark hinzufügen
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="benchmark-category">Kategorie</Label>
                      <Input
                        id="benchmark-category"
                        value={newBenchmark.category}
                        onChange={(e) => setNewBenchmark({...newBenchmark, category: e.target.value})}
                        placeholder="z.B. Fachkompetenz"
                      />
                    </div>
                    <div>
                      <Label htmlFor="benchmark-stars">Durchschnittliche Sterne</Label>
                      <Input
                        id="benchmark-stars"
                        type="number"
                        min="0"
                        max="5"
                        step="0.1"
                        value={newBenchmark.average_stars}
                        onChange={(e) => setNewBenchmark({...newBenchmark, average_stars: parseFloat(e.target.value)})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="benchmark-peer">Peer Group Durchschnitt</Label>
                      <Input
                        id="benchmark-peer"
                        type="number"
                        min="0"
                        max="5"
                        step="0.1"
                        value={newBenchmark.peer_group_avg}
                        onChange={(e) => setNewBenchmark({...newBenchmark, peer_group_avg: parseFloat(e.target.value)})}
                      />
                    </div>
                    <Button onClick={handleCreateBenchmark} className="w-full">
                      Benchmark erstellen
                    </Button>
                  </CardContent>
                </Card>

                <div className="grid gap-4">
                  {benchmarks.map((benchmark) => (
                    <Card key={benchmark.id}>
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-semibold">{benchmark.category}</h3>
                            <div className="flex items-center gap-4 mt-2">
                              <Badge variant="outline" className="flex items-center gap-1">
                                <Star className="h-3 w-3" />
                                Ø {benchmark.average_stars.toFixed(1)}
                              </Badge>
                              {benchmark.peer_group_avg && (
                                <Badge variant="secondary" className="flex items-center gap-1">
                                  <BarChart3 className="h-3 w-3" />
                                  Peer: {benchmark.peer_group_avg.toFixed(1)}
                                </Badge>
                              )}
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteBenchmark(benchmark.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="templates" className="space-y-6">
                <TemplateManager />
              </TabsContent>

              <TabsContent value="email" className="space-y-6">
                <EmailTemplateAdmin />
              </TabsContent>

              <TabsContent value="org-units" className="space-y-6">
                <OrganizationalUnitsAdmin />
              </TabsContent>

              <TabsContent value="invoice-diagnostics">
                <InvoiceComparisonDiagnostics />
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}