import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { useAuth } from '@/hooks/useAuth';
import { useOrganizations } from '@/hooks/useOrganizations';
import { supabase } from '@/integrations/supabase/client';
import { TemplateKanban } from '@/components/templates/TemplateKanban';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Building2, Star, BarChart3, Plus, Trash2, Edit, Gavel, Users, Calendar, Check } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';

interface Provider {
  id: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  specialties: any; // JSON array from database
  size_desc: string | null;
  experience_count: number;
  afa_rate: number;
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
  const { selectedOrganization, isSystemAdmin } = useOrganizations();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [benchmarks, setBenchmarks] = useState<Benchmark[]>([]);
  const [systemTemplates, setSystemTemplates] = useState<any[]>([]);
  const [companyTemplates, setCompanyTemplates] = useState<any[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [loadingData, setLoadingData] = useState(true);

  // Form states
  const [newProvider, setNewProvider] = useState({
    name: '',
    description: '',
    logo_url: '',
    specialties: '',
    size_desc: '',
    experience_count: 0,
    afa_rate: 0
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
      loadTemplates();
    }
  }, [user, loading, navigate]);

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

  const loadTemplates = async () => {
    try {
      // Load system templates
      const { data: sysTemplates } = await supabase
        .from('system_templates')
        .select('*')
        .order('name');
      
      setSystemTemplates(sysTemplates || []);

      // Load company templates for selected organization
      if (selectedOrganization && selectedOrganization !== 'all') {
        const { data: compTemplates } = await supabase
          .from('company_templates')
          .select('*')
          .eq('organization_id', selectedOrganization)
          .order('name');
        
        setCompanyTemplates(compTemplates || []);
      }
    } catch (error) {
      console.error('Error loading templates:', error);
      toast('Fehler beim Laden der Vorlagen');
    }
  };

  const copySystemTemplate = async (template: any) => {
    if (!selectedOrganization || selectedOrganization === 'all') return;

    const { error } = await supabase
      .from('company_templates')
      .insert({
        organization_id: selectedOrganization,
        name: template.name,
        description: template.description,
        phases: template.phases,
        created_by: user?.id
      });

    if (!error) {
      loadTemplates();
      toast('Vorlage erfolgreich kopiert');
    } else {
      toast('Fehler beim Kopieren der Vorlage');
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

      setProviders(providersData || []);
      setRatings(ratingsData || []);
      setBenchmarks(benchmarksData || []);
    } catch (error) {
      console.error('Error loading data:', error);
      toast('Fehler beim Laden der Daten');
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
          experience_count: newProvider.experience_count,
          afa_rate: newProvider.afa_rate
        });

      if (error) throw error;

      toast('Anbieter erfolgreich erstellt');
      setNewProvider({
        name: '',
        description: '',
        logo_url: '',
        specialties: '',
        size_desc: '',
        experience_count: 0,
        afa_rate: 0
      });
      loadData();
    } catch (error) {
      console.error('Error creating provider:', error);
      toast('Fehler beim Erstellen des Anbieters');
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

      toast('Benchmark erfolgreich erstellt');
      setNewBenchmark({
        category: '',
        average_stars: 0,
        peer_group_avg: 0
      });
      loadData();
    } catch (error) {
      console.error('Error creating benchmark:', error);
      toast('Fehler beim Erstellen des Benchmarks');
    }
  };

  const handleDeleteProvider = async (id: string) => {
    try {
      const { error } = await supabase
        .from('anbieter')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast('Anbieter gelöscht');
      loadData();
    } catch (error) {
      console.error('Error deleting provider:', error);
      toast('Fehler beim Löschen des Anbieters');
    }
  };

  const handleDeleteBenchmark = async (id: string) => {
    try {
      const { error } = await supabase
        .from('benchmark')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast('Benchmark gelöscht');
      loadData();
    } catch (error) {
      console.error('Error deleting benchmark:', error);
      toast('Fehler beim Löschen des Benchmarks');
    }
  };

  const handleOpenTemplate = () => {
    if (selectedTemplate === "ma") {
      navigate("/ma-template");
    } else {
      toast(`Template ${selectedTemplate} wird geöffnet`);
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
                Verwaltung von Anbietern, Bewertungen, Benchmarks und Vorlagen
              </p>
            </div>

            <Tabs defaultValue="providers" className="space-y-6">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="providers">Anbieter ({providers.length})</TabsTrigger>
                <TabsTrigger value="ratings">Bewertungen ({ratings.length})</TabsTrigger>
                <TabsTrigger value="benchmarks">Benchmarks ({benchmarks.length})</TabsTrigger>
                <TabsTrigger value="templates">Vorlagen</TabsTrigger>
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
                        <Input
                          id="size_desc"
                          value={newProvider.size_desc}
                          onChange={(e) => setNewProvider({...newProvider, size_desc: e.target.value})}
                          placeholder="z.B. Boutique, Mittelständisch, Big Law"
                        />
                      </div>
                      <div>
                        <Label htmlFor="experience_count">Anzahl Erfahrungen</Label>
                        <Input
                          id="experience_count"
                          type="number"
                          value={newProvider.experience_count}
                          onChange={(e) => setNewProvider({...newProvider, experience_count: parseInt(e.target.value) || 0})}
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
                            <span>Erfahrungen: {provider.experience_count}</span>
                            <span>AFA Rate: {provider.afa_rate}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="ratings" className="space-y-6">
                <div className="grid gap-4">
                  {ratings.map((rating) => (
                    <Card key={rating.id}>
                      <CardContent className="pt-6">
                        <div className="flex justify-between items-start">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <Star className="h-4 w-4 fill-current text-yellow-500" />
                              <span className="font-medium">{rating.stars}/5 Sterne</span>
                              <Badge variant="outline">{rating.category}</Badge>
                            </div>
                            <p className="text-sm font-medium">{rating.anbieter?.name}</p>
                            {rating.comment && (
                              <p className="text-sm text-muted-foreground">{rating.comment}</p>
                            )}
                            <p className="text-xs text-muted-foreground">
                              {new Date(rating.created_at).toLocaleDateString('de-DE')}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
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

              <TabsContent value="templates" className="space-y-6">
                {/* Template Selection */}
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle className="text-legal-gray">Template auswählen</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4">
                      {[
                        {
                          id: "litigation",
                          title: "Litigation",
                          description: "Für Streitverfahren und gerichtliche Auseinandersetzungen",
                          icon: "Gavel",
                          badge: "Häufig verwendet",
                          badgeColor: "bg-accent text-accent-foreground",
                          sections: ["Case Summary", "Court Procedures", "Expert Witnesses", "Timeline"],
                          pricing: "Phasenbasiert mit Success Fee",
                        },
                        {
                          id: "ma",
                          title: "M&A Transaktion",
                          description: "Für Fusionen, Übernahmen und Unternehmenskäufe",
                          icon: "Building2",
                          badge: "Komplex",
                          badgeColor: "bg-warning text-warning-foreground",
                          sections: ["Deal Structure", "Due Diligence", "Regulatory", "Post-Closing"],
                          pricing: "Transaktionswert-basiert",
                        },
                        {
                          id: "panel",
                          title: "Panel Review",
                          description: "Für die Auswahl bevorzugter Kanzlei-Partner",
                          icon: "Users",
                          badge: "Strategisch",
                          badgeColor: "bg-primary text-primary-foreground",
                          sections: ["Firm Overview", "Practice Areas", "Diversity Metrics", "Rate Cards"],
                          pricing: "Jahres-Pauschale",
                        },
                        {
                          id: "secondment",
                          title: "Secondment",
                          description: "Für temporäre Anwaltsentsendu  ngen",
                          icon: "Calendar",
                          badge: "Flexibel",
                          badgeColor: "bg-accent text-accent-foreground",
                          sections: ["Role Description", "Duration", "Integration", "Handover"],
                          pricing: "Tages- oder Monatssatz",
                        },
                      ].map((template) => (
                        <Card
                          key={template.id}
                          className={`cursor-pointer transition-all hover:shadow-elevated border-2 ${
                            selectedTemplate === template.id
                              ? "border-primary shadow-professional"
                              : "border-border hover:border-primary/50"
                          }`}
                          onClick={() => setSelectedTemplate(template.id)}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start gap-4">
                              <div className="p-3 rounded-lg bg-primary-soft">
                                {template.icon === "Gavel" && <Gavel className="h-6 w-6 text-primary" />}
                                {template.icon === "Building2" && <Building2 className="h-6 w-6 text-primary" />}
                                {template.icon === "Users" && <Users className="h-6 w-6 text-primary" />}
                                {template.icon === "Calendar" && <Calendar className="h-6 w-6 text-primary" />}
                              </div>
                              
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <h3 className="font-semibold text-legal-gray">{template.title}</h3>
                                  <Badge className={`text-xs ${template.badgeColor}`}>
                                    {template.badge}
                                  </Badge>
                                </div>
                                
                                <p className="text-sm text-muted-foreground mb-3">
                                  {template.description}
                                </p>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                  <div>
                                    <span className="font-medium text-legal-gray">Enthaltene Abschnitte:</span>
                                    <ul className="mt-1 space-y-1">
                                      {template.sections.map((section) => (
                                        <li key={section} className="flex items-center gap-1">
                                          <Check className="h-3 w-3 text-accent" />
                                          <span className="text-muted-foreground">{section}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                  
                                  <div>
                                    <span className="font-medium text-legal-gray">Preismodell:</span>
                                    <p className="mt-1 text-muted-foreground">{template.pricing}</p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                    
                    {selectedTemplate && (
                      <div className="flex justify-center pt-4 border-t">
                        <Button 
                          variant="professional" 
                          onClick={handleOpenTemplate}
                          className="min-w-[120px]"
                        >
                          Öffnen
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <TemplateKanban
                  systemTemplates={systemTemplates}
                  companyTemplates={companyTemplates}
                  selectedOrganization={selectedOrganization}
                  isSystemAdmin={isSystemAdmin}
                  userId={user?.id}
                  onRefresh={loadTemplates}
                />
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}