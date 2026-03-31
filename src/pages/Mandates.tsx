import { useEffect, useMemo, useState, useRef, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
// Button component import
import { Button } from "@/components/ui/button";
import { StandardBucket } from "@/types/workpackage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { DeleteConfirmationDialog } from "@/components/ui/delete-confirmation-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { format } from "date-fns";
import { useOrganizationContext } from "@/providers/OrganizationProvider";
import { useOrganizationUsers } from "@/hooks/useOrganizationUsers";
import { useMandatesQuery } from "@/hooks/queries/useMandatesQuery";
import { useMandateMembers } from "@/hooks/useMandateMembers";
import { useIsMobile } from "@/hooks/use-mobile";
import { Plus, FolderKanban, Trash2, ExternalLink, User, Briefcase, ChevronDown, ChevronUp, Edit, Lock, AlertCircle, RefreshCw, Archive, ArchiveRestore, Rocket } from "lucide-react";
import { LPMActivationButton } from "@/components/lpm/LPMActivationButton";
import { Checkbox } from "@/components/ui/checkbox";
import { CountryCombobox } from "@/components/ui/country-combobox";
import { MandateSkeletonLoader } from "@/components/shared/MandateSkeletonLoader";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { Mandate } from '@/types';
import type { AccessManagementFormData } from '@/types/mandate';
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { cn } from "@/lib/utils";
import { getMatterTypeDisplayName } from "@/utils/matterTypeMapper";
const defaultPhases = [{
  name: "preparation",
  position: 1
}, {
  name: "due_diligence",
  position: 2
}, {
  name: "negotiation",
  position: 3
}, {
  name: "signing",
  position: 4
}, {
  name: "closing",
  position: 5
}, {
  name: "post_closing",
  position: 6
}] as const;
const allowedPhaseNames = ['preparation', 'due_diligence', 'negotiation', 'signing', 'closing', 'post_closing'] as const;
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
  const { t } = useTranslation(['mandates', 'common']);
  const {
    user,
    loading
  } = useAuth();
  const {
    activeOrgId,
    loading: orgLoading,
    activeOrg
  } = useOrganizationContext();
  const navigate = useNavigate();
  const hasRedirected = useRef(false);
  const {
    toast
  } = useToast();
  const sb: any = supabase;
  const isMobile = useIsMobile();

  // Use the organization-aware mandates query
  const {
    mandates,
    activeMandates,
    instructedMandates,
    rfpdMandates,
    archivedMandates,
    isLoading: mandatesLoading,
    isError: mandatesError,
    isRefetching: mandatesRefetching,
    error: mandatesErrorDetails,
    createMandate: createMandateFromService,
    deleteMandate: deleteMandateFromService,
    archiveMandate,
    unarchiveMandate,
    updateMandate,
    refetch: refetchMandates
  } = useMandatesQuery();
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
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [mandateToEdit, setMandateToEdit] = useState<Mandate | null>(null);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [selectedOwnerId, setSelectedOwnerId] = useState<string>("");
  const [isConfidential, setIsConfidential] = useState<boolean>(false);
  const [jurisdiction, setJurisdiction] = useState<string>("");
  const [matterCategory, setMatterCategory] = useState<string>("");
  const [workTypes, setWorkTypes] = useState<any[]>([]);
  const [selectedWorkType, setSelectedWorkType] = useState<string>("");
  
  const [activeExpanded, setActiveExpanded] = useState(true);
  const [instructedExpanded, setInstructedExpanded] = useState(true);
  const [rfpdExpanded, setRfpdExpanded] = useState(false);
  const [archivedExpanded, setArchivedExpanded] = useState(false);

  // Organization users and mandate members hooks
  const {
    users: organizationUsers
  } = useOrganizationUsers();
  const {
    members: mandateMembers,
    addMember,
    removeMember
  } = useMandateMembers(mandateToEdit?.id);

  // Form schema for edit dialog
  const editFormSchema = z.object({
    title: z.string().min(1, "Titel ist erforderlich"),
    description: z.string(),
    matter_type: z.string(),
    owner_id: z.string(),
    status: z.enum(['active', 'rfpd', 'archived', 'instructed']),
    confidential: z.boolean().default(false),
    access_users: z.array(z.string()).default([])
  });

  // Edit form
  const form = useForm<AccessManagementFormData>({
    resolver: zodResolver(editFormSchema),
    defaultValues: {
      title: "",
      description: "",
      matter_type: "",
      owner_id: "",
      status: "active" as const,
      confidential: false,
      access_users: []
    }
  });
  useEffect(() => {
    document.title = t('mandates:pageTitle');
  }, []);
  useEffect(() => {
    if (!loading && !user && !hasRedirected.current) {
      hasRedirected.current = true;
      navigate("/auth");
    }
  }, [user, loading, navigate]);
  const loadMatterTypes = useCallback(async () => {
    try {
      const {
        data,
        error
      } = await sb.from("matter_types").select("*").order("matter_type");
      if (error) throw error;
      setMatterTypes(data || []);
    } catch (error: any) {
      console.error("Error loading matter types:", error);
    }
  }, [sb]);
  const loadProfiles = useCallback(async () => {
    try {
      const {
        data,
        error
      } = await sb.from("profiles").select("user_id,display_name");
      if (error) throw error;
      setProfiles(data || []);
    } catch (error: any) {
      console.error("Error loading profiles:", error);
    }
  }, [sb]);
  const loadTemplates = useCallback(async (matterType?: string) => {
    if (!user || !activeOrgId) return;
    try {
      // Build base queries
      let companyQuery = sb.from("company_templates").select("*").eq("organization_id", activeOrgId).eq("status_template", "active");
      let personalQuery = sb.from("personal_templates").select("*").eq("owner_id", user.id).eq("status_template", "active").or(`organization_id.eq.${activeOrgId},organization_id.is.null`);

      // Add matter type filter if provided
      if (matterType) {
        companyQuery = companyQuery.eq("matter_type", matterType);
        personalQuery = personalQuery.eq("matter_type", matterType);
      }

      // Execute queries
      const {
        data: companyData,
        error: companyError
      } = await companyQuery;
      if (companyError) throw companyError;
      const {
        data: personalData,
        error: personalError
      } = await personalQuery;
      if (personalError) throw personalError;
      setCompanyTemplates(companyData || []);
      setPersonalTemplates(personalData || []);
    } catch (error: any) {
      console.error("Error loading templates:", error);
    }
  }, [user, activeOrgId, sb]);
  useEffect(() => {
    if (user?.id) {
      loadMatterTypes();
      loadProfiles();
    }
  }, [user?.id, loadMatterTypes, loadProfiles]);
  useEffect(() => {
    if (activeOrgId && user?.id) {
      loadTemplates(selectedMatterType);
    }
  }, [activeOrgId, user?.id, selectedMatterType, loadTemplates]);

  // Load all templates initially
  useEffect(() => {
    if (activeOrgId && user?.id) {
      loadTemplates(); // Load all templates without filter
    }
  }, [activeOrgId, user?.id, loadTemplates]);

  // Load work types when matter type changes
  useEffect(() => {
    setSelectedTemplate(null);
    setSelectedWorkType("");
    if (selectedMatterType) {
      const mt = matterTypes.find((m: any) => m.matter_type === selectedMatterType);
      if (mt) {
        (async () => {
          const { data } = await sb.from("work_types").select("*").eq("matter_type_id", mt.id).eq("is_active", true).order("display_order");
          setWorkTypes(data || []);
        })();
      } else {
        setWorkTypes([]);
      }
    } else {
      setWorkTypes([]);
    }
  }, [selectedMatterType, matterTypes, sb]);

  // Remove the old loadMandates function since we now use the query hook

  // Permission checking functions
  const canDeleteMandate = (mandate: Mandate): boolean => {
    if (!user) return false;

    // System admin can delete any mandate
    if (activeOrg?.user_role === 'systemadmin') return true;

    // Owner can delete their own mandate
    if (mandate.owner_id === user.id) return true;

    // Organization admin can delete mandates in their organization
    if (activeOrg?.user_role === 'admin' && mandate.organization_id === activeOrg.org_id) return true;
    return false;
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

  // Remove the old loadMandates function since we now use the query hook

  // Remove the old useMemo filters since we now get them from the query hook

  const createMatterTemplate = async (mandateId: string, sourceTemplate: any, templateType: 'company' | 'personal') => {
    if (!activeOrgId) {
      console.error("No active organization ID found");
      return null;
    }
    try {
      // Create matter template from source
      const {
        data: matterTemplate,
        error
      } = await sb.from("matter_templates").insert({
        mandate_id: mandateId,
        name: sourceTemplate.name,
        description: sourceTemplate.description,
        phases: sourceTemplate.phases,
        matter_type: sourceTemplate.matter_type,
        organization_id: activeOrgId,
        created_by: user!.id,
        source_template_id: sourceTemplate.id,
        source_template_type: templateType === 'company' ? 'company_template' : 'personal_template'
      }).select().single();
      if (error) {
        console.error("Database error creating matter template:", error);
        throw error;
      }

      // Matter template created successfully
      return matterTemplate;
    } catch (error: any) {
      console.error("Error creating matter template:", error);
      throw error;
    }
  };
  const createMandate = async () => {
    if (!user || !title.trim()) {
      toast({
        title: t('mandates:validationError'),
        description: t('mandates:fillRequiredFields'),
        variant: "destructive"
      });
      return;
    }
    if (!activeOrgId) {
      toast({
        title: t('mandates:organizationError'),
        description: t('mandates:noActiveOrganization'),
        variant: "destructive"
      });
      return;
    }

    // Check permissions for selected owner
    const targetOwnerId = selectedOwnerId || user.id;
    if (selectedOwnerId && selectedOwnerId !== user.id) {
      // In future: Add delegation check here
      // Creating mandate for different owner
    }
    setSaving(true);
    try {
      // Use transaction-like approach for mandate creation
      const mandateData = {
        title: title.trim(),
        description: description.trim() || undefined,
        matter_type: selectedMatterType || getMatterType(title.trim()),
        owner_id: targetOwnerId,
        organization_id: activeOrgId,
        confidential: isConfidential,
        jurisdiction: jurisdiction || undefined,
        matter_category: matterCategory || undefined,
        work_type_id: selectedWorkType || undefined
      };

      // Create mandate with validated data

      // Create mandate
      const newMandate = await createMandateFromService(mandateData);
      // Mandate created successfully

      // Create and link matter template if template was selected
      if (selectedTemplate) {
        try {
          // Create matter template from selected template
          const templateType = companyTemplates.find(t => t.id === selectedTemplate.id) ? 'company' : 'personal';
          const matterTemplate = await createMatterTemplate(newMandate.id, selectedTemplate, templateType);
          if (matterTemplate) {
            // Matter template created successfully

            // Link the matter template back to the mandate in a transaction-like manner
            const {
              error: updateError
            } = await sb.from("mandates").update({
              template_id: matterTemplate.id
            }).eq("id", newMandate.id);
            if (updateError) {
              console.error("Failed to link template to mandate:", updateError);
              // Don't fail the whole process, just warn
              toast({
                title: t('mandates:templateWarning'),
                description: t('mandates:templateLinkFailed'),
                variant: "default"
              });
            } else {
              // Template successfully linked to mandate
              toast({
                title: t('mandates:mandateCreatedWithTemplate'),
                description: t('mandates:mandateCreatedWithTemplateDesc', { title: title.trim() }),
                variant: "default"
              });
            }
          } else {
            throw new Error("Matter template creation returned null");
          }
        } catch (templateError: any) {
          console.error("Failed to create or link matter template:", templateError);
          toast({
            title: t('mandates:templateWarning'),
            description: t('mandates:templateCopyFailed'),
            variant: "default"
          });
        }
      } else {
        // Success feedback for mandate without template
        toast({
          title: t('mandates:mandateCreated'),
          description: t('mandates:mandateCreatedDesc', { title: title.trim() }),
          variant: "default"
        });
      }

      // Reset form
      setTitle("");
      setDescription("");
      setSelectedTemplate(null);
      setSelectedMatterType("");
      setSelectedOwnerId("");
      setIsConfidential(false);
      setJurisdiction("");
      setMatterCategory("");
      setSelectedWorkType("");
      setShowForm(false);
    } catch (error: any) {
      console.error("Failed to create mandate:", error);
      toast({
        title: t('mandates:createError'),
        description: error.message || t('mandates:unexpectedError'),
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };
  const createDefaultWorkPackages = async (phases: StandardBucket[], mandateId: string) => {
    // Create default M&A work packages
    const defaultWorkPackages = [
    // Preparation phase
    {
      phase_name: "preparation",
      packages: [{
        title: "Mandatsschreiben erstellen",
        description: "Entwurf und Finalisierung des Mandatsschreibens"
      }, {
        title: "Team zusammenstellen",
        description: "Interne und externe Berater identifizieren und beauftragen"
      }, {
        title: "Projektplan erstellen",
        description: "Zeitplan und Meilensteine definieren"
      }, {
        title: "Vertraulichkeitsvereinbarungen",
        description: "NDAs mit allen Beteiligten abschließen"
      }]
    },
    // Due Diligence phase
    {
      phase_name: "due_diligence",
      packages: [{
        title: "Datenraum aufsetzen",
        description: "Virtuellen Datenraum strukturieren und einrichten"
      }, {
        title: "Financial Due Diligence",
        description: "Finanzprüfung durch externe Berater"
      }, {
        title: "Legal Due Diligence",
        description: "Rechtsprüfung wichtiger Verträge und Compliance"
      }, {
        title: "Commercial Due Diligence",
        description: "Markt- und Wettbewerbsanalyse"
      }, {
        title: "Tax Due Diligence",
        description: "Steuerliche Prüfung und Strukturierung"
      }]
    },
    // Negotiation phase
    {
      phase_name: "negotiation",
      packages: [{
        title: "Letter of Intent",
        description: "LOI verhandeln und unterzeichnen"
      }, {
        title: "Kaufvertragsverhandlung",
        description: "Share Purchase Agreement aushandeln"
      }, {
        title: "Bewertung finalisieren",
        description: "Endgültige Unternehmensbewertung"
      }]
    },
    // Signing phase
    {
      phase_name: "signing",
      packages: [{
        title: "Signing vorbereiten",
        description: "Alle Dokumente für Signing zusammenstellen"
      }, {
        title: "Conditions Precedent",
        description: "Erfüllung der Vollzugsbedingungen überwachen"
      }]
    },
    // Closing phase
    {
      phase_name: "closing",
      packages: [{
        title: "Closing durchführen",
        description: "Vollzug der Transaktion"
      }, {
        title: "Kaufpreiszahlung",
        description: "Abwicklung der Zahlung"
      }]
    },
    // Post-Closing phase
    {
      phase_name: "post_closing",
      packages: [{
        title: "Integration planen",
        description: "Post-Merger Integration vorbereiten"
      }, {
        title: "Garantien überwachen",
        description: "Warranty-Claims verwalten"
      }]
    }];
    for (const phaseData of defaultWorkPackages) {
      const phase = phases.find(p => p.title === phaseData.phase_name);
      if (!phase) continue;
      for (const pkg of phaseData.packages) {
        const {
          data: wpData,
          error: wpError
        } = await sb.from("work_packages").insert({
          phase_id: phase.id,
          title: pkg.title,
          description: pkg.description,
          status: "open"
        }).select().single();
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
    try {
      if (status === 'archived') {
        archiveMandate(id);
      } else {
        unarchiveMandate(id);
      }
    } catch (error: any) {
      toast({
        title: t('mandates:updateFailed'),
        description: error.message,
        variant: "destructive"
      });
    }
  };
  const handleDeleteClick = (id: string) => {
    setMandateToDelete(id);
    setDeleteDialogOpen(true);
  };
  const handleEditClick = (mandate: Mandate) => {
    setMandateToEdit(mandate);
    setEditDialogOpen(true);
  };
  const handleEditSave = async (values: AccessManagementFormData) => {
    if (!mandateToEdit) return;
    console.log('Saving mandate with values:', values);
    try {
      // Update mandate basic info
      const updatedMandate = await updateMandate({
        id: mandateToEdit.id,
        data: {
          title: values.title,
          description: values.description,
          matter_type: values.matter_type,
          owner_id: values.owner_id,
          status: values.status,
          confidential: values.confidential
        }
      });
      console.log('Mandate updated successfully:', updatedMandate);

      // Handle access management for confidential mandates
      if (values.confidential && mandateMembers) {
        const currentMemberIds = mandateMembers.map(m => m.user_id);
        const newMemberIds = values.access_users;

        // Add new members
        const toAdd = newMemberIds.filter(id => !currentMemberIds.includes(id));
        for (const userId of toAdd) {
          await addMember.mutateAsync({
            userId,
            role: 'viewer'
          });
        }

        // Remove members no longer in the list
        const toRemove = currentMemberIds.filter(id => !newMemberIds.includes(id));
        for (const userId of toRemove) {
          await removeMember.mutateAsync(userId);
        }
      }
      setEditDialogOpen(false);
      setMandateToEdit(null);
      form.reset();
      console.log('Mandate save completed successfully');
      toast({
        title: t('mandates:mandateUpdated'),
        description: t('mandates:mandateUpdatedDesc'),
        variant: "default"
      });
    } catch (error: any) {
      console.error('Error saving mandate:', error);
      toast({
        title: t('mandates:updateFailed'),
        description: error.message,
        variant: "destructive"
      });
    }
  };

  // Update form values when mandate to edit changes
  useEffect(() => {
    if (mandateToEdit && editDialogOpen) {
      const currentMembers = mandateMembers?.map(m => m.user_id) || [];
      form.reset({
        title: mandateToEdit.title,
        description: mandateToEdit.description || "",
        matter_type: mandateToEdit.matter_type || "",
        owner_id: mandateToEdit.owner_id || "",
        status: ((mandateToEdit.status as string) === 'open' ? 'active' : mandateToEdit.status) || "active",
        confidential: mandateToEdit.confidential || false,
        access_users: currentMembers
      });
    }
  }, [mandateToEdit, editDialogOpen, form, mandateMembers]);
  const confirmDelete = async () => {
    if (!mandateToDelete) return;
    try {
      await deleteMandateFromService(mandateToDelete);
      setMandateToDelete(null);
      toast({
        title: t('mandates:mandateDeleted'),
        description: t('mandates:mandateDeletedDesc')
      });
    } catch (error: any) {
      console.error('Delete error:', error);

      // Provide user-friendly German error messages
      let errorMessage = t('mandates:deleteError');
      if (error.message?.includes('foreign key')) {
        errorMessage = t('mandates:deleteErrorForeignKey');
      } else if (error.message?.includes('permission') || error.message?.includes('Berechtigung') || error.message?.includes('policy')) {
        errorMessage = t('mandates:deleteErrorPermission');
      } else if (error.message?.includes('not found') || error.message?.includes('nicht gefunden')) {
        errorMessage = t('mandates:deleteErrorNotFound');
      } else if (error.message) {
        errorMessage = error.message;
      }
      toast({
        title: t('mandates:deleteFailed'),
        description: errorMessage,
        variant: "destructive"
      });
    }
  };
  if (loading || !user) {
    return null;
  }

  // Show loading state while mandates are loading
  if (mandatesLoading) {
    return <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="flex-1 p-6">
            <div className="text-center">{t('mandates:loadingMandates')}</div>
          </main>
        </div>
      </div>;
  }
  return <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-6xl mx-auto space-y-6">
            <header>
              <h1 className="text-3xl font-bold text-legal-gray">{t('mandates:title')}</h1>
              <p className="text-muted-foreground">{t('mandates:subtitle')}</p>
            </header>

            <Card className="shadow-card">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-legal-gray">{t('mandates:sections.newMandate')}</CardTitle>
                <Button variant="professional" onClick={() => setShowForm(v => !v)}>
                  <Plus className="h-4 w-4 mr-2" /> {showForm ? t('mandates:form.close') : t('mandates:form.create')}
                </Button>
              </CardHeader>
              {showForm && <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">{t('mandates:form.title')}</label>
                      <Input value={title} onChange={e => setTitle(e.target.value)} placeholder={t('mandates:form.titlePlaceholder')} />
                    </div>
                    <div>
                      <label className="text-sm font-medium">{t('mandates:form.description')}</label>
                      <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder={t('mandates:form.descriptionPlaceholder')} rows={3} />
                    </div>
                  </div>
                   <div className="flex gap-3 items-center flex-wrap">
                     <Select value={selectedMatterType} onValueChange={setSelectedMatterType}>
                       <SelectTrigger className="w-48">
                         <SelectValue placeholder={t('mandates:mandateType')} />
                       </SelectTrigger>
                        <SelectContent>
                           {matterTypes.map(type => <SelectItem key={type.id} value={type.matter_type}>
                               {String(t(`common:matterTypes.${type.matter_type}`, type.matter_name))}
                             </SelectItem>)}
                       </SelectContent>
                     </Select>

                     {workTypes.length > 0 && (
                       <Select value={selectedWorkType} onValueChange={setSelectedWorkType}>
                         <SelectTrigger className="w-48">
                           <SelectValue placeholder={t('mandates:workType')} />
                         </SelectTrigger>
                         <SelectContent>
                           {workTypes.map((wt: any) => (
                             <SelectItem key={wt.id} value={wt.id}>
                               {wt.work_type_name}
                             </SelectItem>
                           ))}
                         </SelectContent>
                       </Select>
                     )}

                     <Select value={selectedOwnerId} onValueChange={setSelectedOwnerId}>
                       <SelectTrigger className="w-48">
                         <SelectValue placeholder={t('mandates:ownerLabel')} />
                       </SelectTrigger>
                       <SelectContent>
                         {profiles.map(profile => <SelectItem key={profile.user_id} value={profile.user_id}>
                             {profile.display_name || "Unknown"}
                           </SelectItem>)}
                       </SelectContent>
                     </Select>

                      <DropdownMenu>
                       <DropdownMenuTrigger asChild>
                         <Button variant="outline" className="w-48">
                           {selectedTemplate ? selectedTemplate.name : `${t('mandates:selectTemplate')} ${companyTemplates.length + personalTemplates.length > 0 ? `(${companyTemplates.length + personalTemplates.length})` : ''}`}
                           <ChevronDown className="h-4 w-4 ml-2" />
                         </Button>
                       </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-64">
                        {selectedTemplate && <>
                            <DropdownMenuItem onClick={() => setSelectedTemplate(null)} className="text-muted-foreground">
                              {t('mandates:useNoTemplate')}
                            </DropdownMenuItem>
                            <div className="border-t my-1" />
                          </>}
                        {companyTemplates.length > 0 && <>
                            <div className="px-2 py-1 text-xs font-medium text-muted-foreground">{t('mandates:companyTemplates')}</div>
                            {companyTemplates.map(template => <DropdownMenuItem key={template.id} onClick={() => setSelectedTemplate(template)} className={selectedTemplate?.id === template.id ? "bg-accent" : ""}>
                                {template.name}
                                {selectedTemplate?.id === template.id && <span className="ml-auto">✓</span>}
                              </DropdownMenuItem>)}
                          </>}
                        {personalTemplates.length > 0 && <>
                            {companyTemplates.length > 0 && <div className="border-t my-1" />}
                            <div className="px-2 py-1 text-xs font-medium text-muted-foreground">{t('mandates:personalTemplates')}</div>
                            {personalTemplates.map(template => <DropdownMenuItem key={template.id} onClick={() => setSelectedTemplate(template)} className={selectedTemplate?.id === template.id ? "bg-accent" : ""}>
                                {template.name}
                                {selectedTemplate?.id === template.id && <span className="ml-auto">✓</span>}
                              </DropdownMenuItem>)}
                          </>}
                         {companyTemplates.length === 0 && personalTemplates.length === 0 && <div className="px-2 py-2 text-sm text-muted-foreground">
                             {selectedMatterType ? `${t('common:noResults')} - ${t(`common:matterTypes.${selectedMatterType}`, matterTypes.find(mt => mt.matter_type === selectedMatterType)?.matter_name || selectedMatterType)}` : t('common:noResults')}
                           </div>}
                       </DropdownMenuContent>
                   </DropdownMenu>
                     <CountryCombobox
                       value={jurisdiction}
                       onValueChange={setJurisdiction}
                       placeholder={t('mandates:selectJurisdiction')}
                     />
                     <Select value={matterCategory} onValueChange={setMatterCategory}>
                       <SelectTrigger className="w-48">
                         <SelectValue placeholder={t('mandates:selectMatterCategory')} />
                       </SelectTrigger>
                       <SelectContent>
                         <SelectItem value="advisory">{t('mandates:advisory')}</SelectItem>
                         <SelectItem value="contentious">{t('mandates:contentious')}</SelectItem>
                       </SelectContent>
                     </Select>
                   </div>
                   
                   <div className="flex items-center space-x-2">
                     <Checkbox id="confidential" checked={isConfidential} onCheckedChange={checked => setIsConfidential(!!checked)} />
                      <label htmlFor="confidential" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                        {t('mandates:confidentialDesc')}
                      </label>
                   </div>
                   
                   <div className="flex gap-3">
                     <Button onClick={createMandate} disabled={saving || !title.trim()}>
                        {saving ? t('mandates:form.saving') : t('mandates:form.create')}
                      </Button>
                      <Button variant="outline" onClick={() => setShowForm(false)}>{t('mandates:form.cancel')}</Button>
                   </div>
                </CardContent>}
            </Card>

            {/* Enhanced Error Handling */}
            {mandatesError && <Alert variant="destructive" className="mb-6">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="flex items-center justify-between">
                   <span>{mandatesErrorDetails?.message || t('mandates:loadError')}</span>
                   <Button variant="outline" size="sm" onClick={() => refetchMandates()} disabled={mandatesRefetching} className="ml-4">
                     <RefreshCw className={cn("h-4 w-4 mr-2", mandatesRefetching && "animate-spin")} />
                     {mandatesRefetching ? t('mandates:retrying') : t('mandates:retry')}
                  </Button>
                </AlertDescription>
              </Alert>}

            {/* Loading State */}
            {mandatesLoading && <div className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="h-6 w-32 bg-muted animate-pulse rounded"></div>
                    <div className="h-4 w-20 bg-muted animate-pulse rounded"></div>
                  </div>
                  <MandateSkeletonLoader count={6} />
                </div>
              </div>}



            {!mandatesLoading && !mandatesError && <Collapsible open={activeExpanded} onOpenChange={setActiveExpanded}>
              <section className="space-y-4">
                <CollapsibleTrigger asChild>
                  <div className="flex items-center justify-between cursor-pointer hover:bg-muted/50 p-2 rounded-md transition-colors">
                    <div className="flex items-center gap-2">
                       <h2 className="text-xl font-semibold text-legal-gray">{t('mandates:sections.activeMatters')}</h2>
                       <span className="text-sm text-muted-foreground">{activeMandates.length} {t('mandates:title')}</span>
                    </div>
                    {activeExpanded ? (
                      <ChevronUp className="h-5 w-5 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>
                </CollapsibleTrigger>
                
                <CollapsibleContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    {activeMandates.map(m => <Card key={m.id} className="shadow-card">
                        <CardContent className="p-4 space-y-3">
                           <div className="flex items-center justify-between">
                             <div className="flex items-center gap-2">
                               <h3 className="font-medium text-legal-gray">{m.title}</h3>
                               {m.confidential && <Badge variant="secondary" className="text-xs">
                                    <Lock className="h-3 w-3 mr-1" />
                                    {t('mandates:confidential')}
                                  </Badge>}
                             </div>
                             <Badge variant="outline">{t('mandates:statusActive')}</Badge>
                           </div>
                          {m.description && <p className="text-sm text-muted-foreground line-clamp-2">{m.description}</p>}
                          
                          {/* Owner, Matter Type, and RFP Status fields */}
                           <div className="flex items-center gap-4 text-sm text-muted-foreground">
                             <div className="flex items-center gap-1">
                               <User className="h-3 w-3" />
                                <span>{t('mandates:ownerLabel')}: {m.owner?.display_name || 'Unknown'}</span>
                             </div>
                              <div className="flex items-center gap-1">
                                <Briefcase className="h-3 w-3" />
                                 <span>{t('mandates:fields.type')}: {getMatterTypeDisplayName(m.matter_type, t as any) || getMatterType(m.title)}</span>
                              </div>
                             <div className="flex items-center gap-1">
                                <span>{t('mandates:fields.created')}: {format(new Date(m.created_at), 'dd.MM.yyyy')}</span>
                             </div>
                            </div>
                           <div className="text-sm text-muted-foreground">
                               <span>{t('mandates:fields.lawFirm')}: {m.awarded_law_firm || '-'}</span>
                             </div>
                              <div className="flex flex-wrap gap-1.5">
                               <Button size="sm" className="h-7 px-2 text-xs" onClick={() => navigate(`/mandates/${m.id}`)}>
                                  <ExternalLink className="h-3 w-3 mr-1" /> {t('mandates:buttons.kanban')}
                               </Button>
                               <Button size="sm" variant="outline" className="h-7 px-2 text-xs" onClick={() => handleEditClick(m)}>
                                  <Edit className="h-3 w-3 mr-1" /> {t('mandates:buttons.edit')}
                               </Button>
                                 <Button size="sm" variant="professional" className="h-7 px-2 text-xs" onClick={() => navigate(`/rfp?mandateId=${m.id}&step=1`)}>
                                    {t('mandates:buttons.createRfp')}
                                 </Button>
                                <Button size="sm" variant="outline" className="h-7 px-2 text-xs" onClick={() => updateStatus(m.id, "archived")}>
                                   <Archive className="h-3 w-3 mr-1" /> {t('mandates:buttons.archive')}
                                </Button>
                                {canDeleteMandate(m) && <Button size="sm" variant="destructive" className="h-7 px-2 text-xs" onClick={() => handleDeleteClick(m.id)}>
                                     <Trash2 className="h-3 w-3 mr-1" /> {t('mandates:buttons.delete')}
                                  </Button>}
                             </div>
                        </CardContent>
                      </Card>)}
                    {activeMandates.length === 0 && <Card className="shadow-card">
                        <CardContent className="p-6 text-center text-muted-foreground">
                          <FolderKanban className="h-6 w-6 mx-auto mb-2" />
                          {mandates.length === 0 ? t('mandates:noMandatesYet') : t('mandates:noActiveMandates')}
                        </CardContent>
                      </Card>}
                  </div>
                </CollapsibleContent>
              </section>
            </Collapsible>}

            <Separator />

            {/* Instructed / Beauftragt Section */}
            <Collapsible open={instructedExpanded} onOpenChange={setInstructedExpanded}>
              <section className="space-y-4">
                <CollapsibleTrigger asChild>
                  <div className="flex items-center justify-between cursor-pointer hover:bg-muted/50 p-2 rounded-md transition-colors">
                    <div className="flex items-center gap-2">
                       <h2 className="text-xl font-semibold text-legal-gray">{t('mandates:sections.instructed', 'Beauftragt')}</h2>
                       <span className="text-sm text-muted-foreground">{instructedMandates.length} {t('mandates:title')}</span>
                    </div>
                    {instructedExpanded ? (
                      <ChevronUp className="h-5 w-5 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>
                </CollapsibleTrigger>
                
                <CollapsibleContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    {instructedMandates.map(m => <Card key={m.id} className="shadow-card border-l-4 border-l-accent">
                        <CardContent className="p-4 space-y-3">
                           <div className="flex items-center justify-between">
                             <div className="flex items-center gap-2">
                               <h3 className="font-medium text-legal-gray">{m.title}</h3>
                               {m.confidential && <Badge variant="secondary" className="text-xs">
                                    <Lock className="h-3 w-3 mr-1" />
                                    {t('mandates:confidential')}
                                  </Badge>}
                             </div>
                             <Badge className="text-xs bg-accent/15 text-accent-foreground border-accent/30" variant="outline">
                               <Rocket className="h-3 w-3 mr-1" />
                               {t('mandates:statusInstructed', 'Beauftragt')}
                             </Badge>
                           </div>
                          {m.description && <p className="text-sm text-muted-foreground line-clamp-2">{m.description}</p>}
                          
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                             <div className="flex items-center gap-1">
                               <User className="h-3 w-3" />
                                <span>{t('mandates:ownerLabel')}: {m.owner?.display_name || 'Unknown'}</span>
                             </div>
                              <div className="flex items-center gap-1">
                                <Briefcase className="h-3 w-3" />
                                 <span>{t('mandates:fields.type')}: {getMatterTypeDisplayName(m.matter_type, t as any) || getMatterType(m.title)}</span>
                              </div>
                             <div className="flex items-center gap-1">
                                <span>{t('mandates:fields.created')}: {format(new Date(m.created_at), 'dd.MM.yyyy')}</span>
                             </div>
                            </div>
                           <div className="text-sm text-muted-foreground">
                               <span>{t('mandates:fields.lawFirm')}: {m.awarded_law_firm || '-'}</span>
                             </div>
                              <div className="flex flex-wrap gap-1.5">
                               <Button size="sm" className="h-7 px-2 text-xs" onClick={() => navigate(`/mandates/${m.id}`)}>
                                  <ExternalLink className="h-3 w-3 mr-1" /> {t('mandates:buttons.kanban')}
                               </Button>
                               <LPMActivationButton
                                 mandateId={m.id}
                                 mandateStatus={m.status}
                                 isOwner={m.owner_id === user?.id}
                               />
                               <Button size="sm" variant="outline" className="h-7 px-2 text-xs" onClick={() => handleEditClick(m)}>
                                  <Edit className="h-3 w-3 mr-1" /> {t('mandates:buttons.edit')}
                               </Button>
                                <Button size="sm" variant="outline" className="h-7 px-2 text-xs" onClick={() => updateStatus(m.id, "archived")}>
                                   <Archive className="h-3 w-3 mr-1" /> {t('mandates:buttons.archive')}
                                </Button>
                                {canDeleteMandate(m) && <Button size="sm" variant="destructive" className="h-7 px-2 text-xs" onClick={() => handleDeleteClick(m.id)}>
                                     <Trash2 className="h-3 w-3 mr-1" /> {t('mandates:buttons.delete')}
                                  </Button>}
                             </div>
                        </CardContent>
                      </Card>)}
                    {instructedMandates.length === 0 && <Card className="shadow-card">
                        <CardContent className="p-6 text-center text-muted-foreground">
                          <Rocket className="h-6 w-6 mx-auto mb-2" />
                          {t('mandates:noInstructedMandates', 'Keine beauftragten Mandate vorhanden')}
                        </CardContent>
                      </Card>}
                  </div>
                </CollapsibleContent>
              </section>
            </Collapsible>

            <Separator />

            <Collapsible open={rfpdExpanded} onOpenChange={setRfpdExpanded}>
              <section className="space-y-4">
                <CollapsibleTrigger asChild>
                  <div className="flex items-center justify-between cursor-pointer hover:bg-muted/50 p-2 rounded-md transition-colors">
                    <div className="flex items-center gap-2">
                       <h2 className="text-xl font-semibold text-legal-gray">{t('mandates:sections.rfxInProgress')}</h2>
                       <span className="text-sm text-muted-foreground">{rfpdMandates.length} {t('mandates:title')}</span>
                    </div>
                    {rfpdExpanded ? (
                      <ChevronUp className="h-5 w-5 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>
                </CollapsibleTrigger>
                
                <CollapsibleContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    {rfpdMandates.map(m => <Card key={m.id} className="shadow-card">
                        <CardContent className="p-4 space-y-3">
                           <div className="flex items-center justify-between">
                             <div className="flex items-center gap-2">
                               <h3 className="font-medium text-legal-gray">{m.title}</h3>
                               {m.confidential && <Badge variant="secondary" className="text-xs">
                                    <Lock className="h-3 w-3 mr-1" />
                                    {t('mandates:confidential')}
                                  </Badge>}
                             </div>
                             <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">{t('mandates:sections.rfxInProgress')}</Badge>
                           </div>
                          {m.description && <p className="text-sm text-muted-foreground line-clamp-2">{m.description}</p>}
                          
                          {/* Owner and Matter Type fields */}
                           <div className="flex items-center gap-4 text-sm text-muted-foreground">
                             <div className="flex items-center gap-1">
                               <User className="h-3 w-3" />
                                <span>{t('mandates:ownerLabel')}: {m.owner?.display_name || 'Unknown'}</span>
                             </div>
                              <div className="flex items-center gap-1">
                                <Briefcase className="h-3 w-3" />
                                 <span>{t('mandates:fields.type')}: {getMatterTypeDisplayName(m.matter_type, t as any) || getMatterType(m.title)}</span>
                              </div>
                             <div className="flex items-center gap-1">
                               <span>{t('mandates:fields.created')}: {format(new Date(m.created_at), 'dd.MM.yyyy')}</span>
                             </div>
                           </div>
                             <div className="flex flex-wrap gap-1.5">
                               <Button size="sm" className="h-7 px-2 text-xs" onClick={() => navigate(`/mandates/${m.id}`)}>
                                  <ExternalLink className="h-3 w-3 mr-1" /> {t('mandates:buttons.kanban')}
                               </Button>
                                 <Button size="sm" variant="outline" className="h-7 px-2 text-xs" onClick={() => handleEditClick(m)}>
                                    <Edit className="h-3 w-3 mr-1" /> {t('mandates:buttons.edit')}
                                 </Button>
                                <Button size="sm" variant="outline" className="h-7 px-2 text-xs" onClick={() => updateStatus(m.id, "archived")}>
                                  <Archive className="h-3 w-3 mr-1" /> {t('mandates:buttons.archive')}
                                </Button>
                                {canDeleteMandate(m) && <Button size="sm" variant="destructive" className="h-7 px-2 text-xs" onClick={() => handleDeleteClick(m.id)}>
                                     <Trash2 className="h-3 w-3 mr-1" /> {t('mandates:buttons.delete')}
                                  </Button>}
                             </div>
                        </CardContent>
                      </Card>)}
                    {rfpdMandates.length === 0 && <Card className="shadow-card">
                        <CardContent className="p-6 text-center text-muted-foreground">
                          <FolderKanban className="h-6 w-6 mx-auto mb-2" />
                          {t('mandates:noRfpdMandates')}
                        </CardContent>
                      </Card>}
                  </div>
                </CollapsibleContent>
              </section>
            </Collapsible>

            <Separator />

            <Collapsible open={archivedExpanded} onOpenChange={setArchivedExpanded}>
              <section className="space-y-4">
                <CollapsibleTrigger asChild>
                  <div className="flex items-center justify-between cursor-pointer hover:bg-muted/50 p-2 rounded-md transition-colors">
                    <div className="flex items-center gap-2">
                       <h2 className="text-xl font-semibold text-legal-gray">{t('mandates:sections.archive')}</h2>
                       <span className="text-sm text-muted-foreground">{archivedMandates.length} {t('mandates:title')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {archivedExpanded ? (
                        <ChevronUp className="h-5 w-5 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                  </div>
                </CollapsibleTrigger>
                
                <CollapsibleContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    {archivedMandates.map(m => <Card key={m.id} className="shadow-card">
                        <CardContent className="p-4 space-y-3">
                           <div className="flex items-center justify-between">
                             <div className="flex items-center gap-2">
                               <h3 className="font-medium text-legal-gray">{m.title}</h3>
                               {m.confidential && <Badge variant="secondary" className="text-xs">
                                    <Lock className="h-3 w-3 mr-1" />
                                    {t('mandates:confidential')}
                                  </Badge>}
                             </div>
                             <Badge variant="outline" className="text-xs">{t('mandates:statusArchived')}</Badge>
                           </div>
                          {m.description && <p className="text-sm text-muted-foreground line-clamp-2">{m.description}</p>}
                          
                          {/* Owner and Matter Type fields */}
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              <span>{t('mandates:ownerLabel')}: {m.owner?.display_name || 'Unknown'}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Briefcase className="h-3 w-3" />
                              <span>{t('mandates:fields.type')}: {getMatterTypeDisplayName(m.matter_type, t as any) || getMatterType(m.title)}</span>
                            </div>
                          </div>
                             <div className="flex flex-wrap gap-1.5">
                               <Button size="sm" className="h-7 px-2 text-xs" onClick={() => navigate(`/mandates/${m.id}`)}>
                                 <ExternalLink className="h-3 w-3 mr-1" /> {t('mandates:buttons.kanban')}
                               </Button>
                               <Button size="sm" variant="outline" className="h-7 px-2 text-xs" onClick={() => handleEditClick(m)}>
                                 <Edit className="h-3 w-3 mr-1" /> {t('mandates:buttons.edit')}
                               </Button>
                               <Button size="sm" variant="professional" className="h-7 px-2 text-xs" onClick={() => navigate(`/rfp?mandateId=${m.id}&step=1`)}>
                                 {t('mandates:buttons.createRfp')}
                               </Button>
                               <Button size="sm" variant="secondary" className="h-7 px-2 text-xs" onClick={() => updateStatus(m.id, "active")}>
                                 {t('mandates:buttons.restore')}
                               </Button>
                               {canDeleteMandate(m) && <Button size="sm" variant="destructive" className="h-7 px-2 text-xs" onClick={() => handleDeleteClick(m.id)}>
                                   <Trash2 className="h-3 w-3 mr-1" /> {t('mandates:buttons.delete')}
                                 </Button>}
                             </div>
                        </CardContent>
                      </Card>)}
                    {archivedMandates.length === 0 && <Card className="shadow-card col-span-2">
                        <CardContent className="p-6 text-center text-muted-foreground">
                          {t('mandates:noArchivedMandates')}
                        </CardContent>
                      </Card>}
                  </div>
                </CollapsibleContent>
              </section>
            </Collapsible>
          </div>
        </main>
      </div>
      
      <DeleteConfirmationDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen} onConfirm={confirmDelete} title={t('mandates:deleteDialog.title')} description={t('mandates:deleteDialog.description')} />

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{t('mandates:editMandate')}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleEditSave)} className="space-y-4">
              <FormField control={form.control} name="title" render={({
              field
            }) => <FormItem>
                    <FormLabel>{t('mandates:form.title')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('mandates:form.mandateTitlePlaceholder')} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>} />
              
              <FormField control={form.control} name="description" render={({
              field
            }) => <FormItem>
                    <FormLabel>{t('mandates:form.description')}</FormLabel>
                    <FormControl>
                      <Textarea placeholder={t('mandates:form.mandateDescPlaceholder')} className="resize-none" rows={3} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>} />

              <FormField control={form.control} name="matter_type" render={({
              field
            }) => <FormItem>
                    <FormLabel>{t('mandates:mandateType')}</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={t('mandates:form.selectMatterType')} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                         {matterTypes.map(type => <SelectItem key={type.id} value={type.matter_type}>
                             {String(t(`common:matterTypes.${type.matter_type}`, type.matter_name))}
                           </SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>} />

               <FormField control={form.control} name="owner_id" render={({
              field
            }) => <FormItem>
                      <FormLabel>{t('mandates:ownerLabel')}</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t('mandates:form.selectOwner')} />
                         </SelectTrigger>
                       </FormControl>
                       <SelectContent>
                         {profiles.map(profile => <SelectItem key={profile.user_id} value={profile.user_id}>
                             {profile.display_name}
                           </SelectItem>)}
                       </SelectContent>
                     </Select>
                     <FormMessage />
                   </FormItem>} />

               <FormField control={form.control} name="status" render={({
              field
            }) => <FormItem>
                      <FormLabel>{t('mandates:drawer.status')}</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t('mandates:form.selectStatus')} />
                         </SelectTrigger>
                       </FormControl>
                       <SelectContent>
                           <SelectItem value="active">{t('mandates:statusActive')}</SelectItem>
                          <SelectItem value="rfpd">{t('mandates:statusRfpd')}</SelectItem>
                          <SelectItem value="archived">{t('mandates:statusArchived')}</SelectItem>
                       </SelectContent>
                     </Select>
                     <FormMessage />
                   </FormItem>} />

               <FormField control={form.control} name="confidential" render={({
              field
            }) => <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                     <FormControl>
                       <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                     </FormControl>
                     <div className="space-y-1 leading-none">
                        <FormLabel>
                          {t('mandates:confidential')}
                        </FormLabel>
                        <div className="text-xs text-muted-foreground">
                          {t('mandates:confidentialDesc')}
                        </div>
                     </div>
                   </FormItem>} />

                <FormField control={form.control} name="access_users" render={({
               field
             }) => <FormItem>
                         <FormLabel>{t('mandates:accessManagement.selectUsers')}</FormLabel>
                         <FormControl>
                           <div className="space-y-2">
                             <div className="text-xs text-muted-foreground mb-2">
                               {t('mandates:accessManagement.description')}
                            </div>
                             {organizationUsers.map(user => <div key={user.user_id} className="flex items-center space-x-2">
                                 <Checkbox checked={Array.isArray(field.value) && field.value.includes(user.user_id)} onCheckedChange={checked => {
                       const currentValues = Array.isArray(field.value) ? field.value : [];
                       if (checked) {
                         field.onChange([...currentValues, user.user_id]);
                       } else {
                         field.onChange(currentValues.filter(id => id !== user.user_id));
                       }
                     }} />
                                 <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                   {user.display_name} ({user.email})
                                 </label>
                               </div>)}
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>} />
               
               <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => {
                setEditDialogOpen(false);
                setMandateToEdit(null);
                form.reset();
              }}>
                   {t('mandates:form.cancel')}
                 </Button>
                 <Button type="submit">
                   {t('mandates:form.save')}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>;
}