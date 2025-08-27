import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { 
  Plus, 
  FileText, 
  Building2, 
  Users, 
  Settings,
  Edit,
  Trash2,
  Copy,
  User
} from "lucide-react";

interface MatterType {
  id: string;
  matter_type: string;
  matter_name: string;
  matter_description: string | null;
}

interface Template {
  id: string;
  name: string;
  description: string | null;
  mandate_type: string;
  phases: any[];
  status: string;
  created_at: string;
  organization_id: string | null;
  owner_name?: string | null;
}

const matterTypeIcons: Record<string, any> = {
  "M&A": Building2,
  "Contract": FileText,
  "Litigation": Users,
  "Compliance": Settings,
  "default": FileText
};

export default function Vorlagen() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const sb: any = supabase;

  const [matterTypes, setMatterTypes] = useState<MatterType[]>([]);
  const [systemTemplates, setSystemTemplates] = useState<Template[]>([]);
  const [companyTemplates, setCompanyTemplates] = useState<Template[]>([]);
  const [personalTemplates, setPersonalTemplates] = useState<Template[]>([]);
  const [selectedMatterType, setSelectedMatterType] = useState<string>("all");
  const [isCreating, setIsCreating] = useState(false);
  
  // Form state for new template
  const [newTemplate, setNewTemplate] = useState({
    name: "",
    description: "",
    mandate_type: "contract" as const,
    matter_type: ""
  });

  useEffect(() => {
    document.title = "Vorlagen – Legal Operations";
  }, []);

  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [user, loading, navigate]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    // Load matter types
    const { data: matterData, error: matterErr } = await sb
      .from("matter_types")
      .select("*")
      .order("matter_name");
    
    if (matterErr) {
      toast({ title: "Fehler beim Laden", description: matterErr.message, variant: "destructive" });
    } else {
      setMatterTypes(matterData || []);
    }

    // Load system templates
    const { data: systemData, error: systemErr } = await sb
      .from("system_templates")
      .select(`
        *,
        profiles!system_templates_owner_id_fkey(display_name)
      `)
      .order("name");
    
    if (systemErr) {
      console.error("Error loading system templates:", systemErr);
    } else {
      const templatesWithOwner = (systemData || []).map(template => ({
        ...template,
        owner_name: template.profiles?.display_name || null
      }));
      setSystemTemplates(templatesWithOwner);
    }

    // Load company templates
    const { data: companyData, error: companyErr } = await sb
      .from("company_templates")
      .select(`
        *,
        profiles!company_templates_created_by_fkey(display_name)
      `)
      .order("name");
    
    if (companyErr) {
      console.error("Error loading company templates:", companyErr);
    } else {
      const templatesWithOwner = (companyData || []).map(template => ({
        ...template,
        owner_name: template.profiles?.display_name || null
      }));
      setCompanyTemplates(templatesWithOwner);
    }

    // Load personal templates
    const { data: personalData, error: personalErr } = await sb
      .from("personal_templates")
      .select(`
        *,
        profiles!personal_templates_owner_id_fkey(display_name)
      `)
      .eq("owner_id", user?.id)
      .order("name");
    
    if (personalErr) {
      console.error("Error loading personal templates:", personalErr);
    } else {
      const templatesWithOwner = (personalData || []).map(template => ({
        ...template,
        owner_name: template.profiles?.display_name || null
      }));
      setPersonalTemplates(templatesWithOwner);
    }
  };

  const createTemplate = async () => {
    if (!newTemplate.name.trim()) {
      toast({ title: "Fehler", description: "Bitte geben Sie einen Namen ein", variant: "destructive" });
      return;
    }

    try {
      // Create default phases based on matter type
      const defaultPhases = getDefaultPhases(newTemplate.matter_type);
      
      const { error } = await sb
        .from("personal_templates")
        .insert({
          name: newTemplate.name,
          description: newTemplate.description || null,
          mandate_type: newTemplate.mandate_type,
          phases: defaultPhases,
          owner_id: user?.id,
          organization_id: null // Will be set based on user's org
        });

      if (error) throw error;

      toast({ title: "Erfolg", description: "Vorlage wurde erstellt" });
      setIsCreating(false);
      setNewTemplate({ name: "", description: "", mandate_type: "contract", matter_type: "" });
      loadData();
    } catch (error: any) {
      toast({ title: "Fehler", description: error.message, variant: "destructive" });
    }
  };

  const getDefaultPhases = (matterType: string) => {
    switch (matterType.toLowerCase()) {
      case "m&a":
        return [
          { name: "preparation", position: 1, description: "Vorbereitung und Projektsetup" },
          { name: "due_diligence", position: 2, description: "Due Diligence Prüfung" },
          { name: "negotiation", position: 3, description: "Vertragsverhandlung" },
          { name: "signing", position: 4, description: "Vertragsunterzeichnung" },
          { name: "closing", position: 5, description: "Vollzug" },
          { name: "post_closing", position: 6, description: "Nach-Vollzug" }
        ];
      case "contract":
        return [
          { name: "preparation", position: 1, description: "Vorbereitung" },
          { name: "drafting", position: 2, description: "Vertragserstellung" },
          { name: "review", position: 3, description: "Prüfung und Review" },
          { name: "negotiation", position: 4, description: "Verhandlung" },
          { name: "execution", position: 5, description: "Ausführung" }
        ];
      default:
        return [
          { name: "preparation", position: 1, description: "Vorbereitung" },
          { name: "execution", position: 2, description: "Ausführung" },
          { name: "completion", position: 3, description: "Abschluss" }
        ];
    }
  };

  const filteredSystemTemplates = selectedMatterType === "all" 
    ? systemTemplates 
    : systemTemplates.filter(t => t.mandate_type === selectedMatterType);

  const filteredCompanyTemplates = selectedMatterType === "all" 
    ? companyTemplates 
    : companyTemplates.filter(t => t.mandate_type === selectedMatterType);

  const filteredPersonalTemplates = selectedMatterType === "all" 
    ? personalTemplates 
    : personalTemplates.filter(t => t.mandate_type === selectedMatterType);

  if (loading || !user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-legal-gray">Vorlagen</h1>
                <p className="text-muted-foreground">Verwalten Sie Ihre Mandatsvorlagen nach Rechtsgebieten</p>
              </div>
              <Button onClick={() => setIsCreating(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Neue Vorlage
              </Button>
            </div>

            {/* Matter Type Filter */}
            <div className="flex items-center gap-4">
              <Label>Rechtsgebiet filtern:</Label>
              <Select value={selectedMatterType} onValueChange={setSelectedMatterType}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Alle Rechtsgebiete</SelectItem>
                  <SelectItem value="contract">Verträge</SelectItem>
                  <SelectItem value="litigation">Prozessführung</SelectItem>
                  <SelectItem value="compliance">Compliance</SelectItem>
                  <SelectItem value="ma">M&A</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Matter Types Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Verfügbare Rechtsgebiete
                </CardTitle>
                <CardDescription>
                  Übersicht der konfigurierten Rechtsgebiete für Vorlagen
                </CardDescription>
              </CardHeader>
              <CardContent>
                {matterTypes.length === 0 ? (
                  <p className="text-muted-foreground">Keine Rechtsgebiete konfiguriert</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {matterTypes.map((matter) => {
                      const IconComponent = matterTypeIcons[matter.matter_type] || matterTypeIcons.default;
                      return (
                        <Card key={matter.id} className="hover:shadow-md transition-shadow">
                          <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                              <IconComponent className="h-8 w-8 text-primary" />
                              <div>
                                <h3 className="font-semibold">{matter.matter_name}</h3>
                                <p className="text-sm text-muted-foreground">{matter.matter_type}</p>
                                {matter.matter_description && (
                                  <p className="text-xs text-muted-foreground mt-1">{matter.matter_description}</p>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Templates Tabs */}
            <Tabs defaultValue="system" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="system">System-Vorlagen</TabsTrigger>
                <TabsTrigger value="company">Unternehmens-Vorlagen</TabsTrigger>
                <TabsTrigger value="personal">Persönliche Vorlagen</TabsTrigger>
              </TabsList>

              <TabsContent value="system" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>System-Vorlagen</CardTitle>
                    <CardDescription>Standardvorlagen des Systems</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {filteredSystemTemplates.length === 0 ? (
                      <p className="text-muted-foreground">Keine System-Vorlagen verfügbar</p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredSystemTemplates.map((template) => (
                          <TemplateCard key={template.id} template={template} type="system" />
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="company" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Unternehmens-Vorlagen</CardTitle>
                    <CardDescription>Vorlagen für Ihr Unternehmen</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {filteredCompanyTemplates.length === 0 ? (
                      <p className="text-muted-foreground">Keine Unternehmens-Vorlagen verfügbar</p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredCompanyTemplates.map((template) => (
                          <TemplateCard key={template.id} template={template} type="company" />
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="personal" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Persönliche Vorlagen</CardTitle>
                    <CardDescription>Ihre persönlichen Vorlagen</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {filteredPersonalTemplates.length === 0 ? (
                      <p className="text-muted-foreground">Keine persönlichen Vorlagen vorhanden</p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredPersonalTemplates.map((template) => (
                          <TemplateCard key={template.id} template={template} type="personal" />
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {/* Create Template Dialog */}
            {isCreating && (
              <Card className="fixed inset-4 z-50 bg-background shadow-xl">
                <CardHeader>
                  <CardTitle>Neue Vorlage erstellen</CardTitle>
                  <CardDescription>Erstellen Sie eine neue Mandatsvorlage</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name der Vorlage</Label>
                    <Input
                      id="name"
                      value={newTemplate.name}
                      onChange={(e) => setNewTemplate(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="z.B. Standard M&A Vorlage"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="description">Beschreibung</Label>
                    <Textarea
                      id="description"
                      value={newTemplate.description}
                      onChange={(e) => setNewTemplate(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Kurze Beschreibung der Vorlage"
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="mandate_type">Mandatstyp</Label>
                      <Select 
                        value={newTemplate.mandate_type} 
                        onValueChange={(value: any) => setNewTemplate(prev => ({ ...prev, mandate_type: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="contract">Vertrag</SelectItem>
                          <SelectItem value="litigation">Prozessführung</SelectItem>
                          <SelectItem value="compliance">Compliance</SelectItem>
                          <SelectItem value="ma">M&A</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="matter_type">Rechtsgebiet</Label>
                      <Input
                        id="matter_type"
                        value={newTemplate.matter_type}
                        onChange={(e) => setNewTemplate(prev => ({ ...prev, matter_type: e.target.value }))}
                        placeholder="z.B. M&A, Verträge"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-4">
                    <Button variant="outline" onClick={() => setIsCreating(false)}>
                      Abbrechen
                    </Button>
                    <Button onClick={createTemplate}>
                      Vorlage erstellen
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

function TemplateCard({ template, type }: { template: Template; type: string }) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800";
      case "draft": return "bg-yellow-100 text-yellow-800";
      case "archived": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="space-y-3">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="font-semibold text-sm">{template.name}</h3>
              {template.description && (
                <p className="text-xs text-muted-foreground mt-1">{template.description}</p>
              )}
            </div>
            <Badge variant="outline" className={getStatusColor(template.status)}>
              {template.status}
            </Badge>
          </div>
          
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Typ: {template.mandate_type}</span>
              <span>{template.phases?.length || 0} Phasen</span>
            </div>
            {template.owner_name && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <User className="h-3 w-3" />
                <span>Owner: {template.owner_name}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 pt-2">
            <Button size="sm" variant="outline" className="flex-1">
              <Edit className="h-3 w-3 mr-1" />
              Bearbeiten
            </Button>
            <Button size="sm" variant="outline">
              <Copy className="h-3 w-3" />
            </Button>
            {type === "personal" && (
              <Button size="sm" variant="outline">
                <Trash2 className="h-3 w-3" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}