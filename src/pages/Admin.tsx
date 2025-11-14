import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { SpecializationsAdmin } from "@/components/admin/SpecializationsAdmin";
import { CriteriaAdmin } from "@/components/admin/CriteriaAdmin";
import { SizeCategoriesAdmin } from "@/components/admin/SizeCategoriesAdmin";
import TemplateManager from "@/components/admin/TemplateManager";
import { EmailTemplateAdmin } from "@/components/admin/EmailTemplateAdmin";
import { PricingInconsistencyRepair } from "@/components/admin/PricingInconsistencyRepair";
import { TimesheetTestDataGenerator } from "@/components/admin/TimesheetTestDataGenerator";
import { InvoiceComparisonDiagnostics } from "@/components/admin/InvoiceComparisonDiagnostics";
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { repairAnbieterBoards } from '@/utils/anbieterBoardRepair';
import { runBoardRepair } from '@/utils/repairAnbieterBoards';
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

interface Provider {
  id: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  specialties: any; // JSON array from database
  size_desc: string | null;
  mandate_count: number;
  afa_rate: number;
  ansprechpartner?: string | null;
  created_at: string;
}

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
  const { toast } = useToast();
  const [providers, setProviders] = useState<Provider[]>([]);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [benchmarks, setBenchmarks] = useState<Benchmark[]>([]);
  const [availableSizes, setAvailableSizes] = useState<string[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Form states
  const [newProvider, setNewProvider] = useState({
    name: '',
    description: '',
    logo_url: '',
    specialties: '',
    size_desc: '',
    mandate_count: 0,
    afa_rate: 0,
    ansprechpartner: ''
  });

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
      // Load providers
      const { data: providersData } = await supabase
        .from('anbieter')
        .select('*')
        .order('created_at', { ascending: false });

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

      // Load unique size descriptions
      const { data: sizeData } = await supabase
        .from('anbieter')
        .select('size_desc')
        .not('size_desc', 'is', null);

      const uniqueSizes = [...new Set(sizeData?.map(item => item.size_desc).filter(Boolean))].sort();

      setProviders(providersData || []);
      setRatings(ratingsData || []);
      setBenchmarks(benchmarksData || []);
      setAvailableSizes(uniqueSizes);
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

  const handleCreateProvider = async () => {
    try {
      const { error } = await supabase
        .from('anbieter')
        .insert({
          name: newProvider.name,
          description: newProvider.description || null,
          logo_url: newProvider.logo_url || null,
          specialties: newProvider.specialties.split(',').map(s => s.trim()).filter(s => s),
          size_desc: newProvider.size_desc || null,
          mandate_count: newProvider.mandate_count,
          afa_rate: newProvider.afa_rate,
          ansprechpartner: newProvider.ansprechpartner || null
        });

      if (error) throw error;

      toast({
        title: "Erfolg",
        description: "Anbieter erfolgreich erstellt",
      });
      setNewProvider({
        name: '',
        description: '',
        logo_url: '',
        specialties: '',
        size_desc: '',
        mandate_count: 0,
        afa_rate: 0,
        ansprechpartner: ''
      });
      loadData();
    } catch (error) {
      console.error('Error creating provider:', error);
      toast({
        title: "Fehler",
        description: "Fehler beim Erstellen des Anbieters",
        variant: "destructive",
      });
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

  const handleDeleteProvider = async (id: string) => {
    try {
      const { error } = await supabase
        .from('anbieter')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Erfolg",
        description: "Anbieter gelöscht",
      });
      loadData();
    } catch (error) {
      console.error('Error deleting provider:', error);
      toast({
        title: "Fehler",
        description: "Fehler beim Löschen des Anbieters",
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
                <div className="flex gap-4">
                  <Button 
                    onClick={handleRepairBoards}
                    disabled={isRepairing}
                    variant="outline"
                  >
                    {isRepairing ? "Repariere..." : "Anbieter-Boards reparieren"}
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
                  Behebt Template-Daten und UUID-Formatprobleme in Anbieter-Boards | Setzt alle D2-Status auf 'submitted'
                </p>
              </CardContent>
            </Card>

            <Tabs defaultValue={searchParams.get('tab') || "providers"} className="space-y-6">
              <TabsList className="grid w-full grid-cols-11">
                <TabsTrigger value="providers">Anbieter ({providers.length})</TabsTrigger>
                <TabsTrigger value="criteria">Bewertungskriterien</TabsTrigger>
                <TabsTrigger value="benchmarks">Benchmarks ({benchmarks.length})</TabsTrigger>
                <TabsTrigger value="specializations">Spezialisierungen</TabsTrigger>
                <TabsTrigger value="size-categories">Größenkategorien</TabsTrigger>
                <TabsTrigger value="templates">Vorlagen</TabsTrigger>
                <TabsTrigger value="email">E-Mail</TabsTrigger>
                <TabsTrigger value="rate-cards">Rate Cards</TabsTrigger>
                <TabsTrigger value="pricing-repair">Pricing Repair</TabsTrigger>
                <TabsTrigger value="test-data">Test Data</TabsTrigger>
                <TabsTrigger value="invoice-diagnostics">Invoice Diagnostics</TabsTrigger>
              </TabsList>

              <TabsContent value="providers" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Plus className="h-5 w-5" />
                      Neuen Anbieter hinzufügen
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="name">Name *</Label>
                        <Input
                          id="name"
                          value={newProvider.name}
                          onChange={(e) => setNewProvider({...newProvider, name: e.target.value})}
                          placeholder="Kanzleiname"
                        />
                      </div>
                      <div>
                        <Label htmlFor="logo_url">Logo URL</Label>
                        <Input
                          id="logo_url"
                          value={newProvider.logo_url}
                          onChange={(e) => setNewProvider({...newProvider, logo_url: e.target.value})}
                          placeholder="https://..."
                        />
                      </div>
                      <div>
                        <Label htmlFor="specialties">Spezialisierungen (kommagetrennt)</Label>
                        <Input
                          id="specialties"
                          value={newProvider.specialties}
                          onChange={(e) => setNewProvider({...newProvider, specialties: e.target.value})}
                          placeholder="M&A, Arbeitsrecht, Compliance"
                        />
                      </div>
                      <div>
                        <Label htmlFor="size_desc">Größe</Label>
                        <Select
                          value={newProvider.size_desc}
                          onValueChange={(value) => setNewProvider({...newProvider, size_desc: value})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Größe auswählen" />
                          </SelectTrigger>
                          <SelectContent>
                            {availableSizes.map((size) => (
                              <SelectItem key={size} value={size}>
                                {size}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="mandate_count">Mandatierungen</Label>
                        <Input
                          id="mandate_count"
                          type="number"
                          value={newProvider.mandate_count}
                          onChange={(e) => setNewProvider({...newProvider, mandate_count: parseInt(e.target.value) || 0})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="afa_rate">AFA Rate</Label>
                        <Input
                          id="afa_rate"
                          type="number"
                          step="0.01"
                          value={newProvider.afa_rate}
                          onChange={(e) => setNewProvider({...newProvider, afa_rate: parseFloat(e.target.value) || 0})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="ansprechpartner">Ansprechpartner</Label>
                        <Input
                          id="ansprechpartner"
                          value={newProvider.ansprechpartner}
                          onChange={(e) => setNewProvider({...newProvider, ansprechpartner: e.target.value})}
                          placeholder="Name des Ansprechpartners"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="description">Beschreibung</Label>
                      <Textarea
                        id="description"
                        value={newProvider.description}
                        onChange={(e) => setNewProvider({...newProvider, description: e.target.value})}
                        placeholder="Beschreibung der Kanzlei..."
                      />
                    </div>
                    <Button onClick={handleCreateProvider} disabled={!newProvider.name}>
                      <Plus className="h-4 w-4 mr-2" />
                      Anbieter erstellen
                    </Button>
                  </CardContent>
                </Card>

                <div className="grid gap-4">
                  {providers.map((provider) => (
                    <Card key={provider.id}>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="flex items-center gap-2">
                              <Building2 className="h-5 w-5" />
                              {provider.name}
                            </CardTitle>
                            <CardDescription>{provider.description}</CardDescription>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteProvider(provider.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex flex-wrap gap-2">
                            {(Array.isArray(provider.specialties) ? provider.specialties : []).map((specialty, index) => (
                              <Badge key={index} variant="secondary">{specialty}</Badge>
                            ))}
                          </div>
                          <div className="flex gap-4 text-sm text-muted-foreground">
                            <span>Größe: {provider.size_desc || 'Nicht angegeben'}</span>
                            <span>Mandatierungen: {provider.mandate_count}</span>
                            <span>AFA Rate: {provider.afa_rate}</span>
                            {provider.ansprechpartner && <span>Ansprechpartner: {provider.ansprechpartner}</span>}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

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
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="benchmark-category">Kategorie *</Label>
                        <Input
                          id="benchmark-category"
                          value={newBenchmark.category}
                          onChange={(e) => setNewBenchmark({...newBenchmark, category: e.target.value})}
                          placeholder="z.B. M&A, Arbeitsrecht"
                        />
                      </div>
                      <div>
                        <Label htmlFor="average-stars">Durchschnittliche Sterne</Label>
                        <Input
                          id="average-stars"
                          type="number"
                          step="0.1"
                          min="0"
                          max="5"
                          value={newBenchmark.average_stars}
                          onChange={(e) => setNewBenchmark({...newBenchmark, average_stars: parseFloat(e.target.value) || 0})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="peer-group-avg">Peer Group Durchschnitt</Label>
                        <Input
                          id="peer-group-avg"
                          type="number"
                          step="0.1"
                          value={newBenchmark.peer_group_avg}
                          onChange={(e) => setNewBenchmark({...newBenchmark, peer_group_avg: parseFloat(e.target.value) || 0})}
                        />
                      </div>
                    </div>
                    <Button onClick={handleCreateBenchmark} disabled={!newBenchmark.category}>
                      <Plus className="h-4 w-4 mr-2" />
                      Benchmark erstellen
                    </Button>
                  </CardContent>
                </Card>

                <div className="grid gap-4">
                  {benchmarks.map((benchmark) => (
                    <Card key={benchmark.id}>
                      <CardContent className="pt-6">
                        <div className="flex justify-between items-start">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <BarChart3 className="h-4 w-4" />
                              <span className="font-medium">{benchmark.category}</span>
                            </div>
                            <div className="flex gap-4 text-sm text-muted-foreground">
                              <span>Ø Sterne: {benchmark.average_stars}</span>
                              {benchmark.peer_group_avg && (
                                <span>Peer Group: {benchmark.peer_group_avg}</span>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {new Date(benchmark.created_at).toLocaleDateString('de-DE')}
                            </p>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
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

              <TabsContent value="specializations" className="space-y-6">
                <SpecializationsAdmin />
              </TabsContent>

              <TabsContent value="size-categories" className="space-y-6">
                <SizeCategoriesAdmin />
              </TabsContent>

              <TabsContent value="templates" className="space-y-6">
                <TemplateManager />
              </TabsContent>

              <TabsContent value="email" className="space-y-6">
                <EmailTemplateAdmin />
              </TabsContent>

              <TabsContent value="rate-cards" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Rate Cards Verwaltung</CardTitle>
                    <CardDescription>
                      Verwaltung der Stundensätze für alle Anbieter
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <p className="text-sm text-muted-foreground">
                        Rate Cards werden automatisch über die Anbieter-Detail-Seiten verwaltet. 
                        Hier können Sie eine Übersicht aller Rate Cards einsehen.
                      </p>
                      <Button 
                        onClick={() => navigate('/rate-cards')}
                        className="w-full md:w-auto"
                      >
                        Rate Cards Übersicht öffnen
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="pricing-repair">
                <PricingInconsistencyRepair />
              </TabsContent>

              <TabsContent value="test-data">
                <TimesheetTestDataGenerator />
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