import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/components/ui/use-toast";
import { DeleteConfirmationDialog } from "@/components/ui/delete-confirmation-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Plus, FolderKanban, Archive, Trash2, ExternalLink, User, Briefcase, ChevronDown, Edit } from "lucide-react";

interface Mandate {
  id: string;
  title: string;
  description: string | null;
  matter_type?: string | null;
  status: "active" | "archived";
  owner_id: string;
  created_at: string;
  owner?: {
    display_name: string | null;
  } | null;
  rfp_status?: string | null;
}

const defaultPhases = [
  { name: "preparation", position: 1 },
  { name: "due_diligence", position: 2 },
  { name: "negotiation", position: 3 },
  { name: "signing", position: 4 },
  { name: "closing", position: 5 },
  { name: "post_closing", position: 6 },
] as const;

const allowedPhaseNames = ['preparation','due_diligence','negotiation','signing','closing','post_closing'] as const;
 type PhaseEnum = typeof allowedPhaseNames[number];
 
 const normalizePhaseName = (raw: any, index: number): PhaseEnum => {
   const s = String(raw ?? '').toLowerCase().replace(/[-_]/g, ' ').trim();
   if (s.includes('due') && s.includes('diligence')) return 'due_diligence';
   if (s.includes('verhand') || s.includes('negotiation')) return 'negotiation';
   if (s.includes('unterzeich') || s.includes('sign')) return 'signing';
   if (s.includes('abschluss') || s === 'closing') return 'closing';
   if (s.includes('post') || s.includes('nach') || s.includes('integration')) return 'post_closing';
   if (s.includes('ist') && s.includes('analyse')) return 'preparation';
   if (s.includes('analyse')) return 'preparation';
   if (s.includes('vorbereit') || s.includes('prep')) return 'preparation';
   return allowedPhaseNames[index] ?? 'preparation';
 };
 
 export default function Mandates() {
   const { user, loading } = useAuth();
   const navigate = useNavigate();
   const { toast } = useToast();
   const sb: any = supabase;

  const [mandates, setMandates] = useState<Mandate[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [mandateToDelete, setMandateToDelete] = useState<string | null>(null);
  const [matterTypes, setMatterTypes] = useState<any[]>([]);
  const [selectedMatterType, setSelectedMatterType] = useState<string>("");
  const [companyTemplates, setCompanyTemplates] = useState<any[]>([]);
  const [personalTemplates, setPersonalTemplates] = useState<any[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [organizationId, setOrganizationId] = useState<string | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [mandateToEdit, setMandateToEdit] = useState<Mandate | null>(null);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [selectedOwnerId, setSelectedOwnerId] = useState<string>("");

  useEffect(() => {
    document.title = "Mandate Übersicht – M&A Kanban";
  }, []);

  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [user, loading, navigate]);

  const loadMandates = async () => {
    if (!user) return;
    
    try {
      // Load mandates without join to avoid foreign key issues
      const { data: mandatesData, error } = await sb
        .from("mandates")
        .select("*")
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Load owner display names and RFP status separately to avoid join issues
      const mandatesWithOwners = await Promise.all(
        (mandatesData || []).map(async (mandate) => {
          const { data: profile } = await sb
            .from("profiles")
            .select("display_name")
            .eq("user_id", mandate.owner_id)
            .single();

          // Load RFP status for this mandate
          const { data: rfpData } = await sb
            .from("rfps")
            .select("status")
            .eq("mandate_id", mandate.id)
            .single();
          
          return {
            ...mandate,
            owner: { display_name: profile?.display_name || "Unknown" },
            rfp_status: rfpData?.status || null
          };
        })
      );

      setMandates(mandatesWithOwners);
    } catch (error: any) {
      console.error("Error loading mandates:", error);
      toast({ title: "Laden fehlgeschlagen", description: error.message, variant: "destructive" });
    }
  };

  // Helper function to determine matter type based on title
  const getMatterType = (title: string): string => {
    const titleLower = title.toLowerCase();
    if (titleLower.includes("m&a") || titleLower.includes("merger") || titleLower.includes("acquisition") || titleLower.includes("übernahme")) {
      return "M&A";
    } else if (titleLower.includes("litigation") || titleLower.includes("dispute") || titleLower.includes("streit") || titleLower.includes("prozess")) {
      return "Litigation";
    } else if (titleLower.includes("contract") || titleLower.includes("vertrag")) {
      return "Contract";
    } else if (titleLower.includes("compliance") || titleLower.includes("regulatory")) {
      return "Compliance";
    } else if (titleLower.includes("employment") || titleLower.includes("arbeitsrecht")) {
      return "Employment";
    } else if (titleLower.includes("corporate") || titleLower.includes("gesellschaftsrecht")) {
      return "Corporate";
    } else if (titleLower.includes("real estate") || titleLower.includes("immobilien")) {
      return "Real Estate";
    } else if (titleLower.includes("tax") || titleLower.includes("steuer")) {
      return "Tax";
    } else if (titleLower.includes("ip") || titleLower.includes("intellectual property") || titleLower.includes("patent")) {
      return "IP";
    }
    return "General";
  };

  const loadMatterTypes = async () => {
    try {
      const { data, error } = await sb.from("matter_types").select("*").order("matter_type");
      if (error) throw error;
      setMatterTypes(data || []);
    } catch (error: any) {
      console.error("Error loading matter types:", error);
    }
  };

  const loadOrganizationId = async () => {
    if (!user) return;
    try {
      const { data, error } = await sb
        .from("organization_users")
        .select("organization_id")
        .eq("user_id", user.id)
        .single();
      
      if (error) {
        console.error("No organization found for user");
        return;
      }
      
      setOrganizationId(data.organization_id);
    } catch (error: any) {
      console.error("Error loading organization:", error);
    }
  };

  const loadProfiles = async () => {
    try {
      const { data, error } = await sb.from("profiles").select("user_id,display_name");
      if (error) throw error;
      setProfiles(data || []);
    } catch (error: any) {
      console.error("Error loading profiles:", error);
    }
  };

  const loadTemplates = async () => {
    if (!user || !organizationId) return;
    try {
      // Load company templates from the user's organization
      const { data: companyData, error: companyError } = await sb
        .from("company_templates")
        .select("*")
        .eq("organization_id", organizationId)
        .eq("status_template", "active");
      if (companyError) throw companyError;

      // Load personal templates from the user's organization
      const { data: personalData, error: personalError } = await sb
        .from("personal_templates")
        .select("*")
        .eq("organization_id", organizationId)
        .eq("owner_id", user.id)
        .eq("status_template", "active");
      if (personalError) throw personalError;

      setCompanyTemplates(companyData || []);
      setPersonalTemplates(personalData || []);
    } catch (error: any) {
      console.error("Error loading templates:", error);
    }
  };

  useEffect(() => {
    loadMandates();
    loadMatterTypes();
    loadOrganizationId();
    loadProfiles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useEffect(() => {
    if (organizationId) {
      loadTemplates();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [organizationId]);

  const activeMandates = useMemo(() => mandates.filter(m => m.status === "active"), [mandates]);
  const archivedMandates = useMemo(() => mandates.filter(m => m.status === "archived"), [mandates]);

  const createMatterTemplate = async (mandateId: string, sourceTemplate: any, templateType: 'company' | 'personal') => {
    if (!organizationId) return null;
    
    try {
      const { data: matterTemplate, error } = await sb
        .from("matter_templates")
        .insert({
          mandate_id: mandateId,
          name: sourceTemplate.name,
          description: sourceTemplate.description,
          phases: sourceTemplate.phases,
          mandate_type: sourceTemplate.mandate_type,
          organization_id: organizationId,
          created_by: user!.id,
          source_template_id: sourceTemplate.id,
          source_template_type: templateType === 'company' ? 'company_template' : 'personal_template'
        })
        .select()
        .single();
      
      if (error) throw error;
      return matterTemplate;
    } catch (error: any) {
      console.error("Error creating matter template:", error);
      throw error;
    }
  };

  const createMandate = async () => {
    if (!user || !title.trim()) return;
    setSaving(true);
    try {
      // Create mandate with organization_id if available
      const mandateData: any = { 
        title: title.trim(), 
        description: description.trim() || null, 
        matter_type: selectedMatterType || getMatterType(title.trim()),
        owner_id: selectedOwnerId || user.id 
      };
      
      if (organizationId) {
        mandateData.organization_id = organizationId;
      }

      const { data: mandate, error } = await sb
        .from("mandates")
        .insert(mandateData)
        .select()
        .single();
      if (error) throw error;

      // If a template is selected, copy it to matter_templates
      let matterTemplate = null;
      if (selectedTemplate) {
        const isCompanyTemplate = companyTemplates.find(t => t.id === selectedTemplate.id);
        const templateType = isCompanyTemplate ? 'company' : 'personal';
        matterTemplate = await createMatterTemplate(mandate.id, selectedTemplate, templateType);
        
        // Update mandate with template reference
        const { error: updateError } = await sb
          .from("mandates")
          .update({ template_id: matterTemplate.id })
          .eq("id", mandate.id);
        if (updateError) throw updateError;
      }

      // Create phases from template or default phases
      let phasesToCreate = defaultPhases as any;
      if (selectedTemplate && selectedTemplate.phases && Array.isArray(selectedTemplate.phases)) {
        phasesToCreate = selectedTemplate.phases.map((phase: any, index: number) => ({
          name: normalizePhaseName(phase.name, index),
          position: index + 1
        }));
      }

      const phasesPayload = phasesToCreate.map(p => ({ mandate_id: mandate.id, name: p.name, position: p.position }));
      const { data: createdPhases, error: phaseErr } = await sb.from("phases").insert(phasesPayload).select();
      if (phaseErr) throw phaseErr;

      // Create work packages from template if available
      if (selectedTemplate && selectedTemplate.phases && Array.isArray(selectedTemplate.phases) && createdPhases) {
        for (let i = 0; i < selectedTemplate.phases.length; i++) {
          const templatePhase = selectedTemplate.phases[i];
          const createdPhase = createdPhases[i];
          
          if (templatePhase.work_packages && Array.isArray(templatePhase.work_packages) && templatePhase.work_packages.length > 0) {
            const workPackagesPayload = templatePhase.work_packages.map((wp: any) => ({
              phase_id: createdPhase.id,
              title: wp.title,
              description: wp.description,
              in_scope: wp.in_scope || [],
              out_of_scope: wp.out_of_scope || [],
              pricing_type: wp.pricing_type || 'aufwand',
              pricing: wp.pricing || 'Aufwand',
              deadline: wp.deadline,
              currency: wp.currency,
              cap_amount: wp.cap_amount,
              total_amount: wp.total_amount,
              pricing_details: wp.pricing_details
            }));
            
            const { error: wpError } = await sb.from("work_packages").insert(workPackagesPayload);
            if (wpError) throw wpError;
          }
        }
      } else {
        // Create default work packages for M&A mandates if no template is used
        const isMA = mandate.title.toLowerCase().includes("m&a") || 
                     mandate.title.toLowerCase().includes("ma") || 
                     mandate.title.toLowerCase().includes("merger") || 
                     mandate.title.toLowerCase().includes("acquisition");
        
        if (isMA && createdPhases) {
          await createDefaultWorkPackages(createdPhases, mandate.id);
        }
      }

      toast({ title: "Mandat erstellt", description: `${mandate.title} wurde angelegt.` });
      setTitle("");
      setDescription("");
      setSelectedTemplate(null);
      setSelectedMatterType("");
      setSelectedOwnerId("");
      setShowForm(false);
      await loadMandates();
    } catch (e: any) {
      toast({ title: "Fehler beim Erstellen", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const createDefaultWorkPackages = async (phases: any[], mandateId: string) => {
    console.log("Creating default M&A work packages");
    const defaultWorkPackages = [
      // Preparation phase
      {
        phase_name: "preparation",
        packages: [
          { title: "Mandatsschreiben erstellen", description: "Entwurf und Finalisierung des Mandatsschreibens" },
          { title: "Team zusammenstellen", description: "Interne und externe Berater identifizieren und beauftragen" },
          { title: "Projektplan erstellen", description: "Zeitplan und Meilensteine definieren" },
          { title: "Vertraulichkeitsvereinbarungen", description: "NDAs mit allen Beteiligten abschließen" }
        ]
      },
      // Due Diligence phase
      {
        phase_name: "due_diligence",
        packages: [
          { title: "Datenraum aufsetzen", description: "Virtuellen Datenraum strukturieren und einrichten" },
          { title: "Financial Due Diligence", description: "Finanzprüfung durch externe Berater" },
          { title: "Legal Due Diligence", description: "Rechtsprüfung wichtiger Verträge und Compliance" },
          { title: "Commercial Due Diligence", description: "Markt- und Wettbewerbsanalyse" },
          { title: "Tax Due Diligence", description: "Steuerliche Prüfung und Strukturierung" }
        ]
      },
      // Negotiation phase
      {
        phase_name: "negotiation",
        packages: [
          { title: "Letter of Intent", description: "LOI verhandeln und unterzeichnen" },
          { title: "Kaufvertragsverhandlung", description: "Share Purchase Agreement aushandeln" },
          { title: "Bewertung finalisieren", description: "Endgültige Unternehmensbewertung" }
        ]
      },
      // Signing phase
      {
        phase_name: "signing",
        packages: [
          { title: "Signing vorbereiten", description: "Alle Dokumente für Signing zusammenstellen" },
          { title: "Conditions Precedent", description: "Erfüllung der Vollzugsbedingungen überwachen" }
        ]
      },
      // Closing phase
      {
        phase_name: "closing",
        packages: [
          { title: "Closing durchführen", description: "Vollzug der Transaktion" },
          { title: "Kaufpreiszahlung", description: "Abwicklung der Zahlung" }
        ]
      },
      // Post-Closing phase
      {
        phase_name: "post_closing",
        packages: [
          { title: "Integration planen", description: "Post-Merger Integration vorbereiten" },
          { title: "Garantien überwachen", description: "Warranty-Claims verwalten" }
        ]
      }
    ];

    for (const phaseData of defaultWorkPackages) {
      const phase = phases.find(p => p.name === phaseData.phase_name);
      if (!phase) continue;
      
      for (const pkg of phaseData.packages) {
        const { data: wpData, error: wpError } = await sb
          .from("work_packages")
          .insert({
            phase_id: phase.id,
            title: pkg.title,
            description: pkg.description,
            status: "open"
          })
          .select()
          .single();
        
        if (wpError) {
          console.error("Failed to create work package:", wpError);
          continue;
        }

        // Create a default activity for each work package
        await sb.from("activities").insert({
          work_package_id: wpData.id,
          description: "Aufgabe starten",
          status: "open"
        });
      }
    }
  };

  const updateStatus = async (id: string, status: Mandate["status"]) => {
    const { error } = await sb.from("mandates").update({ status }).eq("id", id);
    if (error) return toast({ title: "Aktualisierung fehlgeschlagen", description: error.message, variant: "destructive" });
    loadMandates();
  };

  const handleDeleteClick = (id: string) => {
    setMandateToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleEditClick = (mandate: Mandate) => {
    setMandateToEdit(mandate);
    setEditDialogOpen(true);
  };

  const form = useForm({
    defaultValues: {
      title: "",
      description: "",
      matter_type: "",
      owner_id: "",
    },
  });

  const handleEditSave = async (values: any) => {
    if (!mandateToEdit) return;
    
    try {
      const { error } = await sb
        .from("mandates")
        .update({
          title: values.title,
          description: values.description,
          matter_type: values.matter_type,
          owner_id: values.owner_id,
        })
        .eq("id", mandateToEdit.id);
      
      if (error) throw error;
      
      toast({ 
        title: "Mandat aktualisiert", 
        description: "Die Metadaten wurden erfolgreich gespeichert." 
      });
      
      setEditDialogOpen(false);
      setMandateToEdit(null);
      form.reset();
      await loadMandates();
    } catch (error: any) {
      toast({ 
        title: "Fehler beim Speichern", 
        description: error.message, 
        variant: "destructive" 
      });
    }
  };

  // Update form values when mandate to edit changes
  useEffect(() => {
    if (mandateToEdit) {
      form.reset({
        title: mandateToEdit.title,
        description: mandateToEdit.description || "",
        matter_type: mandateToEdit.matter_type || "",
        owner_id: mandateToEdit.owner_id || "",
      });
    }
  }, [mandateToEdit, form]);

  const confirmDelete = async () => {
    if (!mandateToDelete) return;
    
    const { error } = await sb.from("mandates").delete().eq("id", mandateToDelete);
    if (error) {
      toast({ title: "Löschen fehlgeschlagen", description: error.message, variant: "destructive" });
      return;
    }
    
    toast({ title: "Mandat gelöscht", description: "Das Mandat wurde erfolgreich gelöscht." });
    loadMandates();
    setMandateToDelete(null);
  };

  if (loading || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-6xl mx-auto space-y-6">
            <header>
              <h1 className="text-3xl font-bold text-legal-gray">Mandate</h1>
              <p className="text-muted-foreground">Verwalten Sie Ihre aktuellen Mandate und öffnen Sie das Kanban-Board.</p>
            </header>

            <Card className="shadow-card">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-legal-gray">Neues Mandat</CardTitle>
                <Button variant="professional" onClick={() => setShowForm(v => !v)}>
                  <Plus className="h-4 w-4 mr-2" /> {showForm ? "Schließen" : "Anlegen"}
                </Button>
              </CardHeader>
              {showForm && (
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Titel</label>
                      <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="z. B. Übernahme Zielunternehmen X" />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Beschreibung</label>
                      <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Kurzbeschreibung" rows={3} />
                    </div>
                  </div>
                   <div className="flex gap-3 items-center flex-wrap">
                     <Select value={selectedMatterType} onValueChange={setSelectedMatterType}>
                       <SelectTrigger className="w-48">
                         <SelectValue placeholder="Mandatstyp" />
                       </SelectTrigger>
                       <SelectContent>
                         {matterTypes.map((type) => (
                           <SelectItem key={type.id} value={type.matter_name}>
                             {type.matter_name}
                           </SelectItem>
                         ))}
                       </SelectContent>
                     </Select>

                     <Select value={selectedOwnerId} onValueChange={setSelectedOwnerId}>
                       <SelectTrigger className="w-48">
                         <SelectValue placeholder="Owner" />
                       </SelectTrigger>
                       <SelectContent>
                         {profiles.map((profile) => (
                           <SelectItem key={profile.user_id} value={profile.user_id}>
                             {profile.display_name || "Unknown"}
                           </SelectItem>
                         ))}
                       </SelectContent>
                     </Select>

                     <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="w-48">
                          {selectedTemplate ? selectedTemplate.name : "Vorlage auswählen"}
                          <ChevronDown className="h-4 w-4 ml-2" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-64">
                        {selectedTemplate && (
                          <>
                            <DropdownMenuItem 
                              onClick={() => setSelectedTemplate(null)}
                              className="text-muted-foreground"
                            >
                              Keine Vorlage verwenden
                            </DropdownMenuItem>
                            <div className="border-t my-1" />
                          </>
                        )}
                        {companyTemplates.length > 0 && (
                          <>
                            <div className="px-2 py-1 text-xs font-medium text-muted-foreground">Unternehmensvorlagen</div>
                            {companyTemplates.map((template) => (
                              <DropdownMenuItem 
                                key={template.id} 
                                onClick={() => setSelectedTemplate(template)}
                                className={selectedTemplate?.id === template.id ? "bg-accent" : ""}
                              >
                                {template.name}
                                {selectedTemplate?.id === template.id && <span className="ml-auto">✓</span>}
                              </DropdownMenuItem>
                            ))}
                          </>
                        )}
                        {personalTemplates.length > 0 && (
                          <>
                            {companyTemplates.length > 0 && <div className="border-t my-1" />}
                            <div className="px-2 py-1 text-xs font-medium text-muted-foreground">Persönliche Vorlagen</div>
                            {personalTemplates.map((template) => (
                              <DropdownMenuItem 
                                key={template.id} 
                                onClick={() => setSelectedTemplate(template)}
                                className={selectedTemplate?.id === template.id ? "bg-accent" : ""}
                              >
                                {template.name}
                                {selectedTemplate?.id === template.id && <span className="ml-auto">✓</span>}
                              </DropdownMenuItem>
                            ))}
                          </>
                        )}
                        {companyTemplates.length === 0 && personalTemplates.length === 0 && (
                          <div className="px-2 py-2 text-sm text-muted-foreground">Keine Vorlagen verfügbar</div>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  
                  <div className="flex gap-3">
                    <Button onClick={createMandate} disabled={saving || !title.trim()}>
                      {saving ? "Speichern..." : "Erstellen"}
                    </Button>
                    <Button variant="outline" onClick={() => setShowForm(false)}>Abbrechen</Button>
                  </div>
                </CardContent>
              )}
            </Card>

            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-legal-gray">Aktiv</h2>
                <span className="text-sm text-muted-foreground">{activeMandates.length} Mandate</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeMandates.map((m) => (
                  <Card key={m.id} className="shadow-card">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium text-legal-gray">{m.title}</h3>
                        <Badge variant="outline">Aktiv</Badge>
                      </div>
                      {m.description && <p className="text-sm text-muted-foreground line-clamp-2">{m.description}</p>}
                      
                      {/* Owner, Matter Type, and RFP Status fields */}
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          <span>Owner: {m.owner?.display_name || 'Unknown'}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Briefcase className="h-3 w-3" />
                          <span>Type: {m.matter_type || getMatterType(m.title)}</span>
                        </div>
                      </div>
                      {m.rfp_status && (
                        <div className="text-sm text-muted-foreground">
                          <span>RfP Status: {m.rfp_status}</span>
                        </div>
                      )}
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => navigate(`/mandates/${m.id}`)}>
                          <ExternalLink className="h-4 w-4 mr-2" /> Öffnen
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleEditClick(m)}>
                          <Edit className="h-4 w-4 mr-2" /> Bearbeiten
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => updateStatus(m.id, "archived")}> 
                          <Archive className="h-4 w-4 mr-2" /> Archivieren
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDeleteClick(m.id)}>
                          <Trash2 className="h-4 w-4 mr-2" /> Löschen
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {activeMandates.length === 0 && (
                  <Card className="shadow-card">
                    <CardContent className="p-6 text-center text-muted-foreground">
                      <FolderKanban className="h-6 w-6 mx-auto mb-2" />
                      Noch keine Mandate – legen Sie oben eines an.
                    </CardContent>
                  </Card>
                )}
              </div>
            </section>

            <Separator />

            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-legal-gray">Archiv</h2>
                <span className="text-sm text-muted-foreground">{archivedMandates.length} Mandate</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {archivedMandates.map((m) => (
                  <Card key={m.id} className="shadow-card">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium text-legal-gray">{m.title}</h3>
                        <Badge variant="outline" className="text-xs">Archiviert</Badge>
                      </div>
                      {m.description && <p className="text-sm text-muted-foreground line-clamp-2">{m.description}</p>}
                      
                      {/* Owner and Matter Type fields */}
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          <span>Owner: {m.owner?.display_name || 'Unknown'}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Briefcase className="h-3 w-3" />
                          <span>Type: {m.matter_type || getMatterType(m.title)}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => navigate(`/mandates/${m.id}`)}>
                          <ExternalLink className="h-4 w-4 mr-2" /> Öffnen
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleEditClick(m)}>
                          <Edit className="h-4 w-4 mr-2" /> Bearbeiten
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => updateStatus(m.id, "active")}>
                          Wiederherstellen
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDeleteClick(m.id)}>
                          <Trash2 className="h-4 w-4 mr-2" /> Löschen
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {archivedMandates.length === 0 && (
                  <Card className="shadow-card">
                    <CardContent className="p-6 text-center text-muted-foreground">
                      Keine archivierten Mandate.
                    </CardContent>
                  </Card>
                )}
              </div>
            </section>
          </div>
        </main>
      </div>
      
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={confirmDelete}
        title="Do you really want to delete the matter?"
        description="This action cannot be undone. This will permanently delete the mandate and all associated data."
      />

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Mandat bearbeiten</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleEditSave)} className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Titel</FormLabel>
                    <FormControl>
                      <Input placeholder="Mandatstitel eingeben..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Beschreibung</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Mandatsbeschreibung eingeben..." 
                        className="resize-none" 
                        rows={3}
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="matter_type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mandatstyp</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Mandatstyp wählen..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {matterTypes.map((type) => (
                          <SelectItem key={type.id} value={type.matter_type}>
                            {type.matter_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="owner_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Eigentümer</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Eigentümer wählen..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {profiles.map((profile) => (
                          <SelectItem key={profile.user_id} value={profile.user_id}>
                            {profile.display_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="flex justify-end space-x-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => {
                    setEditDialogOpen(false);
                    setMandateToEdit(null);
                    form.reset();
                  }}
                >
                  Abbrechen
                </Button>
                <Button type="submit">
                  Speichern
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
