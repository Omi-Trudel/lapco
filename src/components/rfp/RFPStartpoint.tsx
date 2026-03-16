import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { StandardBucket, StandardWorkPackage } from '@/types/workpackage';
import { Template, Mandate } from "@/types/interfaces";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { FileText, Building2, Calendar, Gavel, Users, FileCheck, PlusCircle, Plus, ChevronDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { TemplateKanbanBoard } from "@/components/templates/TemplateKanbanBoard";
import { toast } from "sonner";
import { useToast } from "@/hooks/use-toast";
import { useProviderContext } from "@/providers/ProviderContextProvider";
import { getMatterTypeDisplayName } from "@/utils/matterTypeMapper";
import { useTranslation } from "react-i18next";

const templates = [
  {
    id: "litigation",
    title: "Litigation",
    description: "Für Streitverfahren und gerichtliche Auseinandersetzungen",
    icon: Gavel,
    badge: "Häufig verwendet",
    badgeColor: "bg-accent text-accent-foreground",
    sections: ["Case Summary", "Court Procedures", "Expert Witnesses", "Timeline"],
    pricing: "Phasenbasiert mit Success Fee",
  },
  {
    id: "ma",
    title: "M&A Transaktion",
    description: "Für Fusionen, Übernahmen und Unternehmenskäufe",
    icon: Building2,
    badge: "Komplex",
    badgeColor: "bg-warning text-warning-foreground",
    sections: ["Deal Structure", "Due Diligence", "Regulatory", "Post-Closing"],
    pricing: "Transaktionswert-basiert",
  },
  {
    id: "panel",
    title: "Panel Review",
    description: "Für die Auswahl bevorzugter Kanzlei-Partner",
    icon: Users,
    badge: "Strategisch",
    badgeColor: "bg-primary text-primary-foreground",
    sections: ["Firm Overview", "Practice Areas", "Diversity Metrics", "Rate Cards"],
    pricing: "Jahres-Pauschale",
  },
  {
    id: "secondment",
    title: "Secondment",
    description: "Für temporäre Anwaltsentsendu  ngen",
    icon: Calendar,
    badge: "Flexibel",
    badgeColor: "bg-accent text-accent-foreground",
    sections: ["Role Description", "Duration", "Integration", "Handover"],
    pricing: "Tages- oder Monatssatz",
  },
];

interface RFPStartpointProps {
  data: any;
  onNext: (data: any) => void;
  onPrev: () => void;
  onSave?: () => void;
  isFirstStep: boolean;
  isLastStep: boolean;
}

export function RFPStartpoint({ data, onNext, onSave }: RFPStartpointProps) {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation(['rfp', 'common']);
  const { toast: toastHook } = useToast();
  const { activeInhouseOrgId, loading: orgLoading } = useProviderContext();
  const [selectedOption, setSelectedOption] = useState<string>("");
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [mandateType, setMandateType] = useState("contract");
  const [leadCounsel, setLeadCounsel] = useState("");
  const [profiles, setProfiles] = useState<Array<{ user_id: string; display_name: string | null }>>([]);
  const [matterTypes, setMatterTypes] = useState<Array<{ id: string; matter_name: string }>>([]);
  const [companyTemplates, setCompanyTemplates] = useState<Template[]>([]);
  const [personalTemplates, setPersonalTemplates] = useState<Template[]>([]);
  const [selectedRfpTemplate, setSelectedRfpTemplate] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [currentMandateId, setCurrentMandateId] = useState<string | null>(null);
  const [selectedKanbanTemplate, setSelectedKanbanTemplate] = useState<any>(null);
  const [selectedKanbanTemplateId, setSelectedKanbanTemplateId] = useState<string | null>(null);
  const [activeMandates, setActiveMandates] = useState<Mandate[]>([]);
  const [selectedMandate, setSelectedMandate] = useState<any>(null);

  // Reusable function to load active mandates
  const loadActiveMandates = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      
      console.log("🔍 Loading mandates for user:", user.id);
      console.log("🏢 Organization ID:", activeInhouseOrgId);
      
      // Get mandates where user is owner
      // Only exclude mandates with rfp_status = 'active' (RFP has been sent)
      // Allow selection of mandates with rfp_status = 'pending' or NULL
      let ownerQuery = supabase
        .from("mandates")
        .select("id, title, description, matter_type, created_at, updated_at, status, organization_id, confidential, rfp_status")
        .eq("status", "active")
        .eq("owner_id", user.id)
        .or("rfp_status.is.null,rfp_status.neq.active"); // Include NULL and non-active RFPs

      const { data: ownerMandates, error: ownerError } = await ownerQuery;
      
      console.log("👤 Owner mandates:", ownerMandates);
      console.log("👤 Owner mandates count:", ownerMandates?.length || 0);
      console.log("❌ Owner error:", ownerError);
      
      if (ownerError) {
        console.error("Error loading owner mandates:", ownerError);
        toast.error(t('rfp:startpoint.errorLoadingMandates'));
        return;
      }

      // Get mandates where user is a member
      const { data: memberMandates, error: memberError } = await supabase
        .from("mandates")
        .select(`
          id, title, description, matter_type, created_at, updated_at, status, organization_id, confidential, rfp_status,
          mandate_members!inner(user_id)
        `)
        .eq("status", "active")
        .eq("mandate_members.user_id", user.id)
        .or("rfp_status.is.null,rfp_status.neq.active"); // Include NULL and non-active RFPs

      console.log("👥 Member mandates:", memberMandates);
      console.log("👥 Member mandates count:", memberMandates?.length || 0);
      console.log("❌ Member error:", memberError);

      if (memberError) {
        console.error("Error loading member mandates:", memberError);
      }

      // Get org mandates (non-confidential) if user has organization
      let orgMandates: any[] = [];
      if (activeInhouseOrgId) {
        const { data: orgMandatesData, error: orgError } = await supabase
          .from("mandates")
          .select("id, title, description, matter_type, created_at, updated_at, status, organization_id, confidential, rfp_status")
          .eq("status", "active")
          .eq("organization_id", activeInhouseOrgId)
          .eq("confidential", false)
          .neq("owner_id", user.id) // Exclude ones where user is already owner
          .or("rfp_status.is.null,rfp_status.neq.active"); // Include NULL and non-active RFPs

        console.log("🏢 Org mandates:", orgMandatesData);
        console.log("🏢 Org mandates count:", orgMandatesData?.length || 0);
        console.log("❌ Org error:", orgError);

        if (orgError) {
          console.error("Error loading org mandates:", orgError);
        } else {
          orgMandates = orgMandatesData || [];
        }
      }
      
      // Combine and deduplicate mandates
      const allMandates = [
        ...(ownerMandates || []),
        ...(memberMandates || []).map(m => {
          const { mandate_members, ...mandate } = m;
          return mandate;
        }), // Remove nested data properly
        ...orgMandates
      ];
      
      console.log("📋 All mandates before deduplication:", allMandates);
      
      const uniqueMandates = Array.from(
        new Map(allMandates.map(mandate => [mandate.id, mandate])).values()
      );
      
      console.log("✅ Final unique mandates:", uniqueMandates);
      
      // Successfully loaded mandates
      setActiveMandates(uniqueMandates);
    } catch (error) {
      console.error("Error in loadActiveMandates:", error);
      toast.error(t('rfp:startpoint.errorLoadingMandates'));
    }
  };

  // Load existing data when component mounts or data changes
  useEffect(() => {
    if (data) {
      // Load RFP data into form
      if (data.selectedMandate) {
        setSelectedMandate(data.selectedMandate);
      }
      if (data.selectedOption) {
        setSelectedOption(data.selectedOption);
      }
      if (data.selectedTemplate) {
        setSelectedTemplate(data.selectedTemplate);
      }
      if (data.selectedKanbanTemplate) {
        setSelectedKanbanTemplate(data.selectedKanbanTemplate);
        setSelectedKanbanTemplateId(data.selectedKanbanTemplate.id);
      }
    }
  }, [data]);

  useEffect(() => {
    const loadData = async () => {
      // Load profiles
      const { data: profilesData } = await supabase.from("profiles").select("user_id,display_name");
      setProfiles(profilesData || []);
      
      // Load matter types
      const { data: matterTypesData } = await supabase.from("matter_types").select("id,matter_name");
      setMatterTypes(matterTypesData || []);
    };
    loadData();
  }, []);

  useEffect(() => {
    const loadTemplates = async () => {
      if (!activeInhouseOrgId) return;
      
      // Load company templates
      const { data: companyData } = await supabase
        .from("company_templates")
        .select("*")
        .eq("organization_id", activeInhouseOrgId);
      setCompanyTemplates((companyData || []).map(t => ({ 
        ...t, 
        template_type: 'company' as const,
        status_template: (t.status_template as 'active' | 'closed') || 'active',
        phases: (t.phases as any) || { buckets: [], workPackages: [] }
      })));
      
      // Load personal templates
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: personalData } = await supabase
          .from("personal_templates")
          .select("*")
          .eq("organization_id", activeInhouseOrgId)
          .eq("owner_id", user.id);
        setPersonalTemplates((personalData || []).map(t => ({ 
          ...t, 
          template_type: 'personal' as const,
          status_template: (t.status_template as 'active' | 'closed') || 'active',
          phases: (t.phases as any) || { buckets: [], workPackages: [] }
        })));
      }
    };
    
    if (activeInhouseOrgId && !orgLoading) {
      loadTemplates();
    }
  }, [activeInhouseOrgId, orgLoading]);

  // Fetch active mandates
  useEffect(() => {
    if (activeInhouseOrgId && !orgLoading) {
      loadActiveMandates();
    }
  }, [activeInhouseOrgId, orgLoading]);

  // Track when form fields change to show "Aktualisieren"
  useEffect(() => {
    const hasContent = !!(title.trim() || description.trim() || leadCounsel || mandateType !== "contract");
    setHasUnsavedChanges(hasContent);
    // Track form state changes
  }, [title, description, leadCounsel, mandateType]);

  const handleCreateOrUpdateMandate = async () => {
    const currentIsFormValid = title.trim() && description.trim() && leadCounsel && mandateType;
    // Validate form before proceeding
    if (!title.trim() || !description.trim() || !leadCounsel || !mandateType) {
      toast.error(t('rfp:startpoint.fillAllFields'));
      return;
    }

    setIsSaving(true);
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error(t('rfp:startpoint.mustBeLoggedIn'));
        return;
      }

      let data, error;

      if (currentMandateId) {
        // Update existing mandate
        const result = await supabase
          .from("mandates")
          .update({
            title: title.trim(),
            description: description.trim(),
            // Note: We don't update owner_id when updating
          })
          .eq('id', currentMandateId)
          .select()
          .single();
        
        data = result.data;
        error = result.error;
      } else {
        // Create new mandate
        const result = await supabase
          .from("mandates")
          .insert({
            title: title.trim(),
            description: description.trim(),
            owner_id: user.id, // Use authenticated user's ID as owner
            organization_id: activeInhouseOrgId || null,
            status: "active"
          })
          .select()
          .single();
        
        data = result.data;
        error = result.error;
      }

      if (error) throw error;

      if (currentMandateId) {
        toast.success(t('rfp:startpoint.mandateUpdated', { id: data.id }));
      } else {
        toast.success(t('rfp:startpoint.mandateCreated', { id: data.id }));
        // Set the current mandate ID for future updates
        setCurrentMandateId(data.id);
      }
      
      // Refresh the active mandates list to include the new mandate
      await loadActiveMandates();
      
      // Keep form data - do not reset
      // Mandate saved successfully, keeping form data
      
    } catch (error) {
      console.error("Error saving mandate:", error);
      toast.error(t('rfp:startpoint.errorSavingMandate'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleNewMandate = () => {
    // Reset form for creating a new mandate
    setTitle("");
    setDescription("");
    setLeadCounsel("");
    setMandateType("contract");
    setCurrentMandateId(null);
    setHasUnsavedChanges(false);
    // Form reset for new mandate
  };

  const handleTemplateSelect = async (template: any) => {
    setSelectedKanbanTemplate(template);
    setSelectedKanbanTemplateId(template.id);
    toast.success(t('rfp:startpoint.templateSelected', { name: template.name }));
  };

  const createMatterTemplate = async (selectedTemplate: any, mandateId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      // Create matter template by copying selected template
      const { data: matterTemplate, error } = await supabase
        .from("matter_templates")
        .insert({
          mandate_id: mandateId,
          name: selectedTemplate.name,
          description: selectedTemplate.description,
          matter_type: selectedTemplate.matter_type,
          phases: selectedTemplate.phases || [],
          source_template_id: selectedTemplate.id,
          source_template_type: selectedTemplate.template_type || 'company',
          organization_id: activeInhouseOrgId,
          created_by: user.id
        })
        .select()
        .single();

      if (error) throw error;

      // Link matter template to mandate
      const { error: mandateError } = await supabase
        .from("mandates")
        .update({ template_id: matterTemplate.id })
        .eq("id", mandateId);

      if (mandateError) throw mandateError;

      return matterTemplate;
    } catch (error) {
      console.error("Error creating matter template:", error);
      throw error;
    }
  };

  const handleNext = async () => {
    if (!selectedMandate) {
      toast.error(t('rfp:startpoint.selectMandateBefore'));
      return;
    }

    // Set rfp_status to "pending" when starting RFP creation
    try {
      const { error } = await supabase
        .from("mandates")
        .update({ rfp_status: "pending" })
        .eq("id", selectedMandate.id);

      if (error) throw error;
    } catch (error) {
      console.error("Error setting mandate rfp_status:", error);
      toast.error(t('rfp:startpoint.errorStartingRfp'));
      return;
    }
    
    if (selectedOption === "template" && selectedKanbanTemplate && currentMandateId) {
      try {
        // Create matter template from selected template
        const matterTemplate = await createMatterTemplate(selectedKanbanTemplate, currentMandateId);
        
        // Navigate to template workflow with matter context
        window.location.href = `/template-workflow/${matterTemplate.id}?type=matter&mandate=${currentMandateId}`;
        return;
      } catch (error) {
        toast.error(t('rfp:startpoint.errorCreatingTemplate'));
        return;
      }
    } else if (selectedOption === "template" && selectedTemplate) {
      if (selectedTemplate === "ma") {
        window.location.href = "/ma-template";
        return;
      }
      onNext({ 
        startOption: selectedOption, 
        template: selectedTemplate,
        selectedMandate: selectedMandate,
        mandateId: selectedMandate.id
      });
    } else if (selectedOption === "template" && selectedKanbanTemplate) {
      onNext({ 
        startOption: selectedOption, 
        kanbanTemplate: selectedKanbanTemplate,
        selectedMandate: selectedMandate,
        mandateId: selectedMandate.id
      });
    } else if (selectedOption === "scratch") {
      onNext({ 
        startOption: selectedOption,
        selectedMandate: selectedMandate,
        mandateId: selectedMandate.id
      });
    }
  };

  const isFormValid = title.trim() && description.trim() && leadCounsel && mandateType;

  return (
    <div className="space-y-6">
      {/* Mandat auswählen */}
      <Card className="shadow-card">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-legal-gray">{t('rfp:startpoint.selectMandate')}</CardTitle>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="professional">
                {selectedMandate ? selectedMandate.title : t('rfp:startpoint.selectMandate')}
                <ChevronDown className="h-4 w-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-80">
              {activeMandates.length > 0 ? (
                activeMandates.map((mandate) => (
                  <DropdownMenuItem 
                    key={mandate.id} 
                    onClick={() => setSelectedMandate(mandate)}
                    className={selectedMandate?.id === mandate.id ? "bg-accent" : ""}
                  >
                    <div className="flex flex-col w-full">
                      <div className="font-semibold">{mandate.title}</div>
                      <div className="text-xs text-muted-foreground truncate">
                        {mandate.description || t('common:noDescription')}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {t('common:type')}: {mandate.matter_type_id || t('rfp:startpoint.notDefined')}
                      </div>
                    </div>
                    {selectedMandate?.id === mandate.id && <span className="ml-auto">✓</span>}
                  </DropdownMenuItem>
                ))
              ) : (
                <div className="px-2 py-2 text-sm text-muted-foreground">
                  {t('rfp:startpoint.noActiveMandates')}
                </div>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </CardHeader>
        
        {/* Mandate Metadata Display */}
        {selectedMandate && (
          <CardContent className="space-y-4">
            <div className="bg-muted/50 p-4 rounded-lg">
              <h3 className="font-semibold text-legal-gray mb-3">{t('rfp:startpoint.mandateDetails')}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-medium text-muted-foreground">{t('rfp:startpoint.title')}</Label>
                  <p className="text-sm">{selectedMandate.title}</p>
                </div>
                <div>
                  <Label className="text-xs font-medium text-muted-foreground">Matter Type</Label>
                  <p className="text-sm">{getMatterTypeDisplayName(selectedMandate.matter_type)}</p>
                </div>
                <div>
                  <Label className="text-xs font-medium text-muted-foreground">{t('common:status')}</Label>
                  <Badge variant="outline" className="text-xs">
                    {selectedMandate.status}
                  </Badge>
                </div>
                <div>
                  <Label className="text-xs font-medium text-muted-foreground">{t('rfp:startpoint.createdAt')}</Label>
                  <p className="text-sm">
                    {new Date(selectedMandate.created_at).toLocaleDateString(i18n.language === 'de' ? 'de-DE' : 'en-GB')}
                  </p>
                </div>
                <div className="md:col-span-2">
                  <Label className="text-xs font-medium text-muted-foreground">{t('rfp:startpoint.description')}</Label>
                  <p className="text-sm">{selectedMandate.description || t('rfp:startpoint.noDescriptionAvailable')}</p>
                </div>
                <div>
                  <Label className="text-xs font-medium text-muted-foreground">{t('rfp:startpoint.lastUpdated')}</Label>
                  <p className="text-sm">
                    {new Date(selectedMandate.updated_at).toLocaleDateString(i18n.language === 'de' ? 'de-DE' : 'en-GB')}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex gap-3">
              <Button 
                variant="professional"
                onClick={() => {
                  // Save mandate selection and navigate to step 2
                  onNext({ 
                    mandateId: selectedMandate.id,
                    selectedMandate: selectedMandate,
                    startpunktGewaehlt: true,
                    startWithStep: 2 
                  });
                }}
              >
                {t('rfp:startpoint.createRfpForMandate')}
              </Button>
              <Button variant="outline" onClick={() => setSelectedMandate(null)}>
                {t('rfp:startpoint.clearSelection')}
              </Button>
            </div>
          </CardContent>
        )}
        
        {/* Show option to create new mandate if no mandate selected */}
        {!selectedMandate && (
          <CardContent>
            <div className="text-center py-6">
              <p className="text-muted-foreground mb-4">
                {t('rfp:startpoint.selectOrCreate')}
              </p>
              <Button variant="outline" onClick={() => setShowForm(true)}>
                <Plus className="h-4 w-4 mr-2" /> {t('rfp:startpoint.createNewMandate')}
              </Button>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Neues Mandat Form (collapsed by default) */}
      {showForm && (
        <Card className="shadow-card">
          <CardHeader>
          <CardTitle className="text-legal-gray">{t('rfp:startpoint.newMandateTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="title">{t('rfp:startpoint.mandateTitle')}</Label>
                <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="z. B. Übernahme Zielunternehmen X" />
              </div>
              <div>
                <Label htmlFor="mandate_type">{t('rfp:startpoint.mandateType')}</Label>
                <Select value={mandateType} onValueChange={setMandateType}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('rfp:startpoint.selectMandateType')} />
                  </SelectTrigger>
                  <SelectContent>
                    {matterTypes.map((matterType) => (
                      <SelectItem key={matterType.id} value={matterType.id}>
                        {matterType.matter_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="lead_counsel">{t('rfp:startpoint.leadCounsel')}</Label>
                <Select value={leadCounsel} onValueChange={setLeadCounsel}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('rfp:startpoint.selectLeadCounsel')} />
                  </SelectTrigger>
                  <SelectContent>
                    {profiles.map((profile) => (
                      <SelectItem key={profile.user_id} value={profile.user_id}>
                        {profile.display_name || t('rfp:startpoint.unnamedUser')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="template_selection">{t('rfp:startpoint.selectTemplate')}</Label>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="w-full justify-between">
                      {selectedRfpTemplate ? selectedRfpTemplate.name : t('rfp:startpoint.selectTemplate')}
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-64">
                    {selectedRfpTemplate && (
                      <>
                        <DropdownMenuItem 
                          onClick={() => setSelectedRfpTemplate(null)}
                          className="text-muted-foreground"
                        >
                          {t('rfp:startpoint.noTemplateUsed')}
                        </DropdownMenuItem>
                        <div className="border-t my-1" />
                      </>
                    )}
                    {companyTemplates.length > 0 && (
                      <>
                        <div className="px-2 py-1 text-xs font-medium text-muted-foreground">{t('rfp:startpoint.companyTemplates')}</div>
                        {companyTemplates.map((template) => (
                          <DropdownMenuItem 
                            key={template.id} 
                            onClick={() => setSelectedRfpTemplate(template)}
                            className={selectedRfpTemplate?.id === template.id ? "bg-accent" : ""}
                          >
                            {template.name}
                            {selectedRfpTemplate?.id === template.id && <span className="ml-auto">✓</span>}
                          </DropdownMenuItem>
                        ))}
                      </>
                    )}
                    {personalTemplates.length > 0 && (
                      <>
                        {companyTemplates.length > 0 && <div className="border-t my-1" />}
                        <div className="px-2 py-1 text-xs font-medium text-muted-foreground">{t('rfp:startpoint.personalTemplates')}</div>
                        {personalTemplates.map((template) => (
                          <DropdownMenuItem 
                            key={template.id} 
                            onClick={() => setSelectedRfpTemplate(template)}
                            className={selectedRfpTemplate?.id === template.id ? "bg-accent" : ""}
                          >
                            {template.name}
                            {selectedRfpTemplate?.id === template.id && <span className="ml-auto">✓</span>}
                          </DropdownMenuItem>
                        ))}
                      </>
                    )}
                    {companyTemplates.length === 0 && personalTemplates.length === 0 && (
                      <div className="px-2 py-2 text-sm text-muted-foreground">{t('rfp:startpoint.noTemplatesAvailable')}</div>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div>
                <Label htmlFor="description">{t('rfp:startpoint.description')}</Label>
                <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder={t('rfp:startpoint.shortDescription')} rows={3} />
              </div>
            </div>
            <div className="flex gap-3">
              <Button 
                disabled={!isFormValid || isSaving}
                onClick={handleCreateOrUpdateMandate}
              >
                {isSaving ? t('rfp:startpoint.saving') : (currentMandateId ? t('rfp:startpoint.updating') : t('common:save'))}
              </Button>
              {currentMandateId && (
                <Button variant="secondary" onClick={handleNewMandate}>
                  {t('rfp:startpoint.newMandate')}
                </Button>
              )}
              <Button variant="outline" onClick={() => setShowForm(false)}>{t('common:cancel')}</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Option Selection */}
      <Card className="shadow-card hidden">
        <CardHeader>
          <CardTitle className="text-legal-gray">Wie möchten Sie beginnen?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button
              variant={selectedOption === "scratch" ? "professional" : "outline"}
              className="h-24 flex flex-col gap-2 text-left"
              onClick={() => setSelectedOption("scratch")}
            >
              <PlusCircle className="h-6 w-6" />
              <div>
                <div className="font-semibold">Start from Scratch</div>
                <div className="text-xs opacity-75">Beginnen Sie ohne Vorlage</div>
              </div>
            </Button>
            
            <Button
              variant={selectedOption === "template" ? "professional" : "outline"}
              className="h-24 flex flex-col gap-2 text-left"
              onClick={() => setSelectedOption("template")}
            >
              <FileText className="h-6 w-6" />
              <div>
                <div className="font-semibold">Use Template</div>
                <div className="text-xs opacity-75">Wählen Sie eine Vorlage</div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Template Kanban Board - appears after Use Template is selected */}
      {selectedOption === "template" && (
        <TemplateKanbanBoard 
          showHeader={false} 
          hideSystemTemplates={true}
          mode="rfp-creation"
          onTemplateSelect={handleTemplateSelect}
          selectedTemplateId={selectedKanbanTemplateId}
        />
      )}

      {/* Template Selection */}
      {selectedOption === "template" && (
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-legal-gray">Template auswählen</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4">
              {templates.map((template) => (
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
                        <template.icon className="h-6 w-6 text-primary" />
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
                                  <FileCheck className="h-3 w-3 text-accent" />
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
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <div></div>
        {onSave && (
          <Button variant="outline" onClick={onSave}>
            Save as Draft
          </Button>
        )}
        <Button
          variant="professional"
          onClick={handleNext}
          disabled={!selectedOption || !selectedMandate || (selectedOption === "template" && !selectedTemplate && !selectedKanbanTemplate) || (selectedOption === "template" && selectedKanbanTemplate && !currentMandateId)}
        >
          {t('common:next')}
        </Button>
      </div>
    </div>
  );
}