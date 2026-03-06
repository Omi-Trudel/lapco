import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { StandardBucket, StandardWorkPackage, TemplateData } from "@/types/workpackage";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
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
  AlertCircle
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { getMatterTypeDisplayName } from "@/utils/matterTypeMapper";
import { seedPanelRfpTemplate } from "@/utils/seedPanelRfpTemplate";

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
  matter_type: string;
  phases: { buckets: StandardBucket[]; workPackages: StandardWorkPackage[]; };
  status: string;
  created_at: string;
  organization_id: string | null;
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
  const { t } = useTranslation(['templates', 'common']);
  const sb: any = supabase;

  const [matterTypes, setMatterTypes] = useState<MatterType[]>([]);
  const [systemTemplates, setSystemTemplates] = useState<Template[]>([]);
  const [companyTemplates, setCompanyTemplates] = useState<Template[]>([]);
  const [personalTemplates, setPersonalTemplates] = useState<Template[]>([]);
  const [selectedMatterType, setSelectedMatterType] = useState<string>("all");
  const [isCreating, setIsCreating] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

  const handleSeedPanelRfp = async () => {
    if (!user) return;
    setIsSeeding(true);
    try {
      // Get user's organization
      const { data: orgData } = await sb
        .from('organization_users')
        .select('organization_id')
        .eq('user_id', user.id)
        .limit(1)
        .single();

      if (!orgData?.organization_id) {
        toast({ title: "Fehler", description: "Keine Organisation gefunden", variant: "destructive" });
        return;
      }

      const result = await seedPanelRfpTemplate(orgData.organization_id, user.id);
      if (result.success) {
        toast({
          title: result.alreadyExists ? "Vorlage existiert bereits" : "Vorlage erstellt",
          description: result.alreadyExists
            ? "Die Panel RFP Vorlage ist bereits vorhanden."
            : "Law Firm Panel RFP Vorlage wurde als Unternehmensvorlage erstellt."
        });
        loadData();
      } else {
        toast({ title: "Fehler", description: (result as any).error?.message || "Unbekannter Fehler", variant: "destructive" });
      }
    } catch (err: any) {
      toast({ title: "Fehler", description: err.message, variant: "destructive" });
    } finally {
      setIsSeeding(false);
    }
  };
  // Form state for new template
  const [newTemplate, setNewTemplate] = useState({
    name: "",
    description: "",
    matter_type: ""
  });

  useEffect(() => {
    document.title = "Vorlagen – Legal Operations";
  }, []);

  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [user, loading]);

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
      toast({ title: t('common:error'), description: matterErr.message, variant: "destructive" });
    } else {
      setMatterTypes(matterData || []);
    }

    // Load system templates
    const { data: systemData, error: systemErr } = await sb
      .from("system_templates")
      .select("*")
      .order("name");
    
    if (systemErr) {
      console.error("Error loading system templates:", systemErr);
    } else {
      setSystemTemplates(systemData || []);
    }

    // Load company templates
    const { data: companyData, error: companyErr } = await sb
      .from("company_templates")
      .select("*")
      .order("name");
    
    if (companyErr) {
      console.error("Error loading company templates:", companyErr);
    } else {
      setCompanyTemplates(companyData || []);
    }

    // Load personal templates
    const { data: personalData, error: personalErr } = await sb
      .from("personal_templates")
      .select("*")
      .eq("owner_id", user?.id)
      .order("name");
    
    if (personalErr) {
      console.error("Error loading personal templates:", personalErr);
    } else {
      setPersonalTemplates(personalData || []);
    }
  };

  const createTemplate = async () => {
    if (!newTemplate.name.trim()) {
      toast({ title: t('validation.error'), description: t('validation.nameRequired'), variant: "destructive" });
      return;
    }

    if (!newTemplate.matter_type.trim()) {
      toast({ 
        title: t('validation.error'), 
        description: t('validation.practiceAreaRequired'), 
        variant: "destructive" 
      });
      return;
    }

    try {
      // Create default phases based on matter type
      const defaultPhases = getDefaultTemplateStructure(newTemplate.matter_type);
      
      const { error } = await sb
        .from("personal_templates")
        .insert({
          name: newTemplate.name,
          description: newTemplate.description || null,
          matter_type: newTemplate.matter_type,
          phases: defaultPhases,
          owner_id: user?.id
        });

      if (error) throw error;

      toast({ title: t('validation.success'), description: t('validation.templateCreated') });
      setIsCreating(false);
      setNewTemplate({ name: "", description: "", matter_type: "" });
      loadData();
    } catch (error: any) {
      toast({ title: t('validation.error'), description: error.message, variant: "destructive" });
    }
  };

  const getDefaultTemplateStructure = (matterType: string): TemplateData => {
    // Generate unique IDs with timestamp
    const timestamp = Date.now();
    const bucketId = `bucket-${timestamp}`;
    const workPackageId = `wp-${timestamp}`;

    // Create single default bucket (Phase)
    const defaultBucket: StandardBucket = {
      id: bucketId,
      title: "Phase 1",
      position: 0,
      color: "bg-blue-100 border-blue-200"
    };

    // Create single default work package
    const defaultWorkPackage: StandardWorkPackage = {
      id: workPackageId,
      title: "Work Package 1",
      description: "Bitte beschreiben Sie das Arbeitspaket",
      phase_id: bucketId,
      bucket_id: bucketId,
      position: 0,
      status: "open",
      owner_id: null,
      owner: null,
      deadline: null,
      in_scope: [],
      out_of_scope: [],
      questions: [],
      assumptions: "",
      pricing_type: "aufwand",
      currency: "EUR",
      pricing_details: {
        currency: "EUR",
        hourly_rates: {
          equity_partner: null,
          partner: null,
          counsel: null,
          senior_associate: null,
          associate: null,
          junior_associate: null
        },
        total_amount: null,
        cap_amount: null,
        indicative_amount: null
      }
    };

    return {
      buckets: [defaultBucket],
      workPackages: [defaultWorkPackage]
    };
  };

  const filteredSystemTemplates = selectedMatterType === "all" 
    ? systemTemplates 
    : systemTemplates.filter(t => t.matter_type === selectedMatterType);

  const filteredCompanyTemplates = selectedMatterType === "all" 
    ? companyTemplates 
    : companyTemplates.filter(t => t.matter_type === selectedMatterType);

  const filteredPersonalTemplates = selectedMatterType === "all" 
    ? personalTemplates 
    : personalTemplates.filter(t => t.matter_type === selectedMatterType);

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
                <h1 className="text-3xl font-bold text-legal-gray">{t('title')}</h1>
                <p className="text-muted-foreground">
                  {t('subtitle')}
                </p>
              </div>
              <Button onClick={() => setIsCreating(true)}>
                <Plus className="h-4 w-4 mr-2" />
                {t('newTemplate')}
              </Button>
            </div>

            {/* Matter Type Filter */}
            <div className="flex items-center gap-4">
              <Label>{t('filterByPracticeArea')}:</Label>
              <Select value={selectedMatterType} onValueChange={setSelectedMatterType}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('allPracticeAreas')}</SelectItem>
                  <SelectItem value="contract">{t('contracts')}</SelectItem>
                  <SelectItem value="litigation">{t('litigation')}</SelectItem>
                  <SelectItem value="compliance">{t('compliance')}</SelectItem>
                  <SelectItem value="ma">{t('ma')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Matter Types Overview (hidden) */}
            {false && (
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
                                  <p className="text-sm text-muted-foreground">{getMatterTypeDisplayName(matter.matter_type)}</p>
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
            )}

            {/* Templates Tabs */}
            <Tabs defaultValue="system" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="system">{t('tabs.system')}</TabsTrigger>
                <TabsTrigger value="company">{t('tabs.company')}</TabsTrigger>
                <TabsTrigger value="personal">{t('tabs.personal')}</TabsTrigger>
              </TabsList>

              <TabsContent value="system" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>{t('systemTemplates.title')}</CardTitle>
                    <CardDescription>{t('systemTemplates.description')}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {filteredSystemTemplates.length === 0 ? (
                      <p className="text-muted-foreground">{t('systemTemplates.noTemplates')}</p>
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
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>{t('companyTemplates.title')}</CardTitle>
                      <CardDescription>{t('companyTemplates.description')}</CardDescription>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleSeedPanelRfp}
                      disabled={isSeeding}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      {isSeeding ? "Wird erstellt..." : "Panel RFP Vorlage erstellen"}
                    </Button>
                  </CardHeader>
                  <CardContent>
                    {filteredCompanyTemplates.length === 0 ? (
                      <p className="text-muted-foreground">{t('companyTemplates.noTemplates')}</p>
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
                    <CardTitle>{t('personalTemplates.title')}</CardTitle>
                    <CardDescription>{t('personalTemplates.description')}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {filteredPersonalTemplates.length === 0 ? (
                      <p className="text-muted-foreground">{t('personalTemplates.noTemplates')}</p>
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
                  <CardTitle>{t('createDialog.title')}</CardTitle>
                  <CardDescription>{t('createDialog.description')}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">{t('createDialog.nameLabel')}</Label>
                    <Input
                      id="name"
                      value={newTemplate.name}
                      onChange={(e) => setNewTemplate(prev => ({ ...prev, name: e.target.value }))}
                      placeholder={t('createDialog.namePlaceholder')}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="description">{t('createDialog.descriptionLabel')}</Label>
                    <Textarea
                      id="description"
                      value={newTemplate.description}
                      onChange={(e) => setNewTemplate(prev => ({ ...prev, description: e.target.value }))}
                      placeholder={t('createDialog.descriptionPlaceholder')}
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="matter_type">{t('createDialog.practiceAreaLabel')}</Label>
                    <Select 
                      value={newTemplate.matter_type} 
                      onValueChange={(value) => setNewTemplate(prev => ({ ...prev, matter_type: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={t('createDialog.practiceAreaPlaceholder')} />
                      </SelectTrigger>
                      <SelectContent>
                        {matterTypes.map((matterType) => (
                          <SelectItem key={matterType.id} value={matterType.matter_type}>
                            {matterType.matter_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex justify-end gap-2 pt-4">
                    <Button variant="outline" onClick={() => setIsCreating(false)}>
                      {t('createDialog.cancel')}
                    </Button>
                    <Button onClick={createTemplate}>
                      {t('createDialog.create')}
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
          
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Typ: {getMatterTypeDisplayName(template.matter_type)}</span>
            <span>{template.phases?.buckets?.length || 0} Phasen</span>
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