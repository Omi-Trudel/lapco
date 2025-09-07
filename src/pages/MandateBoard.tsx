import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { 
  DndContext, 
  DragOverlay, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
  Active,
  Over
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Plus, Download, ArrowLeft } from "lucide-react";
import WorkPackageDrawer from "@/components/mandates/WorkPackageDrawer";
import { DroppablePhase } from "@/components/mandates/DroppablePhase";
import { SortableWorkPackageCard } from "@/components/mandates/SortableWorkPackageCard";
interface Phase {
  id: string;
  mandate_id: string;
  name: "preparation" | "due_diligence" | "negotiation" | "signing" | "closing" | "post_closing";
  position: number;
}
interface WorkPackage {
  id: string;
  phase_id: string;
  title: string;
  description: string | null;
  owner_id: string | null;
  status: "open" | "in_progress" | "done";
  deadline: string | null;
  in_scope: string[];
  out_of_scope: string[];
  pricing?: string;
  currency?: string;
  total_amount?: number | null;
  cap_amount?: number | null;
  position?: number;
}
interface Activity {
  id: string;
  work_package_id: string;
  description: string;
  status: "open" | "done";
}
const phaseLabels: Record<Phase["name"], string> = {
  preparation: "Vorbereitung",
  due_diligence: "Due Diligence",
  negotiation: "Verhandlung",
  signing: "Signing",
  closing: "Closing",
  post_closing: "Post-Closing"
};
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
export default function MandateBoard() {
  const {
    id
  } = useParams();
  const {
    user,
    loading
  } = useAuth();
  const navigate = useNavigate();
  const {
    toast
  } = useToast();
  const sb: any = supabase;
  const [phases, setPhases] = useState<Phase[]>([]);
  const [packages, setPackages] = useState<WorkPackage[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState<WorkPackage | null>(null);
  const [newPhaseId, setNewPhaseId] = useState<string | null>(null);
  const [mandateData, setMandateData] = useState<any>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [matterTemplateId, setMatterTemplateId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );
  useEffect(() => {
    document.title = "Kanban – Mandat";
  }, []);
  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [user, loading]);
  const loadData = async () => {
    if (!id) return;
    console.log("Loading data for mandate:", id);

    // Load mandate data first
    const { data: mandate, error: mandateError } = await sb.from("mandates").select("*").eq("id", id).single();
    if (mandateError) {
      toast({
        title: "Fehler beim Laden",
        description: mandateError.message,
        variant: "destructive"
      });
      return;
    }
    setMandateData(mandate);

    // Try to load from template first (priority: template_id, then matter_templates)
    let templateData = null;
    let templateId = mandate.template_id;

    if (templateId) {
      // Try to load matter template directly
      const { data: matterTemplate } = await sb
        .from("matter_templates")
        .select("*")
        .eq("id", templateId)
        .maybeSingle();
      
      if (matterTemplate) {
        templateData = matterTemplate;
        setMatterTemplateId(matterTemplate.id);
        console.log("Found linked matter template:", matterTemplate.id);
      }
    } else {
      // Check for matter template by mandate_id if no direct template_id
      const { data: matterTemplate } = await sb
        .from("matter_templates")
        .select("*")
        .eq("mandate_id", id)
        .maybeSingle();
      
      if (matterTemplate) {
        templateData = matterTemplate;
        setMatterTemplateId(matterTemplate.id);
        console.log("Found matter template by mandate_id:", matterTemplate.id);
      }
    }

    // If we have template data, convert it to phases and work packages
    if (templateData && templateData.phases) {
      console.log("Loading from template structure:", templateData.phases);
      
      try {
        await loadFromTemplate(templateData.phases);
        return; // Exit early since we loaded from template
      } catch (error) {
        console.error("Failed to load from template, falling back to database:", error);
      }
    }

    // Fallback: Load from database (legacy approach)
    await loadFromDatabase();
  };

  const loadFromTemplate = async (templatePhases: any) => {
    console.log("Loading data from template structure:", templatePhases);
    
    // Handle different template structures
    let buckets = [];
    let workPackages = [];
    
    if (templatePhases.phases && templatePhases.workPackages) {
      // Company template structure
      buckets = templatePhases.phases || [];
      workPackages = templatePhases.workPackages || [];
    } else if (Array.isArray(templatePhases)) {
      // Direct phases array - need to extract work packages
      buckets = templatePhases.map((phase: any) => ({
        id: phase.id || `template-phase-${phase.name}`,
        name: phase.name,
        position: phase.position || 0
      }));
      
      // Extract work packages from phases
      workPackages = [];
      templatePhases.forEach((phase: any) => {
        if (phase.workPackages && Array.isArray(phase.workPackages)) {
          phase.workPackages.forEach((wp: any) => {
            workPackages.push({
              ...wp,
              phase_id: phase.id || `template-phase-${phase.name}`,
              id: wp.id || `template-wp-${Math.random()}`
            });
          });
        }
      });
    } else if (templatePhases.buckets && templatePhases.workPackages) {
      // Direct bucket/workPackages structure
      buckets = templatePhases.buckets || [];
      workPackages = templatePhases.workPackages || [];
    }

    console.log("Converted template data - buckets:", buckets, "workPackages:", workPackages);

    // Convert template buckets to Phase objects
    const templatePhases_converted = buckets.map((bucket: any) => ({
      id: bucket.id,
      mandate_id: id!,
      name: bucket.name,
      position: bucket.position || 0
    }));

    // Convert template work packages to WorkPackage objects
    const templateWorkPackages = workPackages.map((wp: any) => ({
      id: wp.id,
      phase_id: wp.phase_id,
      title: wp.title || wp.name,
      description: wp.description,
      status: wp.status || "open",
      in_scope: wp.in_scope || [],
      out_of_scope: wp.out_of_scope || [],
      pricing: wp.pricing,
      currency: wp.currency,
      total_amount: wp.total_amount,
      cap_amount: wp.cap_amount,
      owner_id: wp.owner_id,
      deadline: wp.deadline
    }));

    setPhases(templatePhases_converted);
    setPackages(templateWorkPackages);
    
    // Create empty activities for now (could load from template if needed)
    setActivities([]);
    
    console.log("Template data loaded successfully");
  };

  const loadFromDatabase = async () => {
    console.log("Loading data from database");
    
    // Load phases
    const {
      data: phaseData,
      error: phaseErr
    } = await sb.from("phases").select("id,mandate_id,name,position").eq("mandate_id", id).order("position");
    console.log("Phase data:", phaseData, "Error:", phaseErr);
    if (phaseErr) {
      toast({
        title: "Fehler beim Laden",
        description: phaseErr.message,
        variant: "destructive"
      });
      return;
    }
    let ensuredPhases = phaseData as Phase[] | null;
    if (!ensuredPhases || ensuredPhases.length === 0) {
      // create default phases
      const payload = defaultPhases.map(p => ({
        mandate_id: id,
        name: p.name,
        position: p.position
      }));
      const {
        data: created,
        error: createErr
      } = await sb.from("phases").insert(payload).select();
      if (createErr) {
        toast({
          title: "Phasen konnten nicht erstellt werden",
          description: createErr.message,
          variant: "destructive"
        });
        return;
      }
      ensuredPhases = created as Phase[];

      // For M&A mandates, create default work packages
      await createDefaultWorkPackages(ensuredPhases);
    }
    setPhases(ensuredPhases);

    // Load work packages for these phases
    const phaseIds = ensuredPhases.map(p => p.id);
    console.log("Looking for work packages in phases:", phaseIds);
    const {
      data: pkgData,
      error: pkgErr
    } = await sb.from("work_packages").select("id,phase_id,title,description,owner_id,status,deadline,in_scope,out_of_scope,pricing,currency,total_amount,cap_amount,pricing_details").in("phase_id", phaseIds);
    console.log("Work package data:", pkgData, "Error:", pkgErr);
    if (pkgErr) {
      toast({
        title: "Pakete konnten nicht geladen werden",
        description: pkgErr.message,
        variant: "destructive"
      });
      return;
    }
    let effectivePackages = pkgData || [];

    // If this is an M&A mandate and no packages exist yet, create defaults now (even if phases already existed)
    if (effectivePackages.length === 0) {
      await createDefaultWorkPackages(ensuredPhases);
      const {
        data: newPkgData,
        error: newPkgErr
      } = await sb.from("work_packages").select("id,phase_id,title,description,owner_id,status,deadline,in_scope,out_of_scope,pricing,currency,total_amount,cap_amount,pricing_details").in("phase_id", phaseIds);
      if (newPkgErr) {
        toast({
          title: "Pakete konnten nicht geladen werden",
          description: newPkgErr.message,
          variant: "destructive"
        });
        return;
      }
      effectivePackages = newPkgData || [];
    }
    setPackages(effectivePackages);
    const wpIds = (effectivePackages || []).map((p: any) => p.id);
    console.log("Loading activities for work packages:", wpIds);
    if (wpIds.length) {
      const {
        data: actData,
        error: actErr
      } = await sb.from("activities").select("id,work_package_id,description,status").in("work_package_id", wpIds);
      console.log("Activity data:", actData, "Error:", actErr);
      if (actErr) {
        toast({
          title: "Aktivitäten konnten nicht geladen werden",
          description: actErr.message,
          variant: "destructive"
        });
      } else {
        setActivities(actData || []);
      }
    } else {
      console.log("No work packages found, skipping activity load");
      setActivities([]);
    }
  };
  const createDefaultWorkPackages = async (phases: Phase[]) => {
    const mandateData = await sb.from("mandates").select("title").eq("id", id).single();
    const isMA = mandateData?.data?.title?.toLowerCase() === "ma" || mandateData?.data?.title?.toLowerCase().includes("m&a") || mandateData?.data?.title?.toLowerCase().includes("ma") || mandateData?.data?.title?.toLowerCase().includes("merger") || mandateData?.data?.title?.toLowerCase().includes("acquisition");
    if (!isMA) return;
    console.log("Creating default M&A work packages");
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
      const phase = phases.find(p => p.name === phaseData.phase_name);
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
  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  const activitiesByPackage = useMemo(() => {
    const map: Record<string, Activity[]> = {};
    for (const a of activities) {
      map[a.work_package_id] = map[a.work_package_id] || [];
      map[a.work_package_id].push(a);
    }
    return map;
  }, [activities]);
  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Find the active and over work packages
    const activePackage = packages.find(p => p.id === activeId);
    const overPackage = packages.find(p => p.id === overId);

    if (!activePackage) return;

    // If over a work package, get its phase
    const overPhaseId = overPackage ? overPackage.phase_id : overId;
    
    // If moving to a different phase
    if (activePackage.phase_id !== overPhaseId) {
      setPackages(packages => {
        const activeIndex = packages.findIndex(p => p.id === activeId);
        const overIndex = overPackage ? packages.findIndex(p => p.id === overId) : -1;

        let newIndex;
        if (overIndex >= 0) {
          newIndex = overIndex;
        } else {
          // Moving to empty phase or end of phase
          const phasePackages = packages.filter(p => p.phase_id === overPhaseId);
          newIndex = packages.length - (packages.length - phasePackages.length);
        }

        return arrayMove(
          packages.map(p => p.id === activeId ? { ...p, phase_id: overPhaseId } : p),
          activeIndex,
          newIndex
        );
      });
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activePackage = packages.find(p => p.id === activeId);
    const overPackage = packages.find(p => p.id === overId);

    if (!activePackage) return;

    const overPhaseId = overPackage ? overPackage.phase_id : overId;
    const originalPhaseId = activePackage.phase_id;

    try {
      // Update in database
      const { error } = await sb.from("work_packages").update({
        phase_id: overPhaseId
      }).eq("id", activeId);

      if (error) {
        throw error;
      }

      // If successful, update local state with final positions
      setPackages(prev => {
        const activeIndex = prev.findIndex(p => p.id === activeId);
        const overIndex = overPackage ? prev.findIndex(p => p.id === overId) : -1;

        if (activeIndex !== overIndex) {
          return arrayMove(prev, activeIndex, overIndex >= 0 ? overIndex : prev.length - 1);
        }
        return prev;
      });

    } catch (error: any) {
      toast({
        title: "Verschieben fehlgeschlagen",
        description: error.message,
        variant: "destructive"
      });
      
      // Revert the optimistic update
      setPackages(prev => prev.map(p => p.id === activeId ? {
        ...p,
        phase_id: originalPhaseId
      } : p));
    }
  };
  const openCreateDrawer = (phaseId: string) => {
    setEditingPackage(null);
    setNewPhaseId(phaseId);
    setDrawerOpen(true);
  };
  const openEditDrawer = (pkg: WorkPackage) => {
    setEditingPackage(pkg);
    setNewPhaseId(pkg.phase_id);
    setDrawerOpen(true);
  };

  const formatCurrency = (value: number | string | null | undefined): string => {
    if (!value) return "";
    
    if (typeof value === 'string') {
      if (value.match(/^\d{1,3}(\.\d{3})*,\d{2}$/)) {
        return value;
      }
      const parsed = parseFloat(value.replace(/\./g, '').replace(',', '.'));
      if (!isNaN(parsed)) {
        return new Intl.NumberFormat('de-DE', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
          useGrouping: true
        }).format(parsed);
      }
      return value;
    }
    
    if (typeof value === 'number') {
      return new Intl.NumberFormat('de-DE', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
        useGrouping: true
      }).format(value);
    }
    
    return "";
  };

  const getHourlyRatesForPackage = async (packageId: string): Promise<string[]> => {
    const seniorityLevels = [
      { key: 'equity_partner', label: 'Equity Partner' },
      { key: 'partner', label: 'Partner' },
      { key: 'associate_8', label: 'Associate 8' },
      { key: 'associate_7', label: 'Associate 7' },
      { key: 'associate_6', label: 'Associate 6' },
      { key: 'associate_5', label: 'Associate 5' },
      { key: 'associate_4', label: 'Associate 4' },
      { key: 'associate_3', label: 'Associate 3' },
      { key: 'associate_2', label: 'Associate 2' },
      { key: 'associate_1', label: 'Associate 1' },
    ] as const;
    
    const { data, error } = await sb.from("work_package_hourly_rates").select("role,rate").eq("work_package_id", packageId);
    if (error || !data) return seniorityLevels.map(() => "");
    
    const rateMap = data.reduce((acc, { role, rate }) => {
      acc[role] = formatCurrency(rate);
      return acc;
    }, {} as Record<string, string>);
    
    return seniorityLevels.map(level => rateMap[level.key] || "");
  };
  
  const exportCsv = async () => {
    const parseGerman = (val: string) => {
      if (!val) return null;
      let cleaned = val.replace(/[^\d.,]/g, '');
      if (cleaned.includes(',')) {
        const parts = cleaned.split(',');
        if (parts.length === 2) {
          const integerPart = parts[0].replace(/\./g, '');
          const decimalPart = parts[1];
          cleaned = integerPart + '.' + decimalPart;
        }
      } else {
        cleaned = cleaned.replace(/\./g, '');
      }
      const num = parseFloat(cleaned);
      return isNaN(num) ? null : num;
    };
    const formatCurrency = (value: number | string | null) => {
      if (value === null || value === undefined) return "";
      const num = typeof value === 'string' ? parseGerman(value) : value;
      if (num === null || isNaN(num as number)) return "";
      return new Intl.NumberFormat('de-DE', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(num as number);
    };
    const header = ["Phase", "Arbeitspaket", "Status", "Deadline", "Aktivitäten erledigt/gesamt", "Preisart", "Festpreis", "Cap", ...['Equity Partner', 'Partner', 'Associate 8', 'Associate 7', 'Associate 6', 'Associate 5', 'Associate 4', 'Associate 3', 'Associate 2', 'Associate 1']].join(",");
    
    const lines = await Promise.all(packages.map(async (p) => {
      const acts = activitiesByPackage[p.id] || [];
      const done = acts.filter(a => a.status === "done").length;
      const total = acts.length || 0;
      const phaseName = phaseLabels[phases.find(ph => ph.id === p.phase_id)?.name as Phase["name"]];
      const pricing = (p as any).pricing || "";
      const currency = (p as any).currency || "EUR";
      const totalAmount = (p as any).total_amount || (p as any).pricing_details?.total_amount;
      const capAmount = (p as any).cap_amount || (p as any).pricing_details?.cap_amount;
      
      const formattedTotal = pricing === "Festpreis" ? formatCurrency(totalAmount) : "";
      const formattedCap = pricing === "Cap" ? formatCurrency(capAmount) : "";
      
      // Load hourly rates from normalized table
      const hourlyRates = await getHourlyRatesForPackage((p as any).id);
      return [phaseName, p.title, p.status, p.deadline || "", `${done}/${total}`, pricing, formattedTotal, formattedCap, ...hourlyRates].map(v => `"${(v || "").toString().replace(/"/g, '""')}"`).join(",");
    }));
    const csv = [header, ...lines].join("\n");
    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mandat_export.csv";
    a.click();
    URL.revokeObjectURL(url);
  };
  if (loading || !user) return null;
  return <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button variant="outline" onClick={() => {
                  const urlParams = new URLSearchParams(window.location.search);
                  const referrer = urlParams.get('referrer');
                  if (referrer === 'rfps') {
                    navigate('/rfps');
                  } else {
                    navigate('/mandates');
                  }
                }} className="flex items-center gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Zurück
                </Button>
                <div>
                  <h1 className="text-3xl font-bold text-legal-gray">
                    {mandateData?.title || "Kanban Board"}
                  </h1>
                  <p className="text-muted-foreground">
                    {mandateData?.description || "Arbeitspakete per Drag & Drop zwischen Phasen verschieben."}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {(mandateData?.template_id || matterTemplateId) && (
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      const templateId = mandateData?.template_id || matterTemplateId;
                      navigate(`/template-workflow/${templateId}?templateType=matter&mandate=${id}`);
                    }}
                    className="flex items-center gap-2"
                  >
                    Template bearbeiten
                  </Button>
                )}
                <Button variant="outline" onClick={exportCsv}>
                  <Download className="h-4 w-4 mr-2" /> CSV Export
                </Button>
              </div>
            </div>

            <DndContext 
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDragEnd={handleDragEnd}
            >
              {mandateData?.title?.toLowerCase() === "ma" || mandateData?.title?.toLowerCase().includes("m&a") ? (
                // M&A Template Workflow Board Design
                <div className="flex gap-6 overflow-x-auto min-h-[600px] pb-4">
                  {phases.sort((a, b) => a.position - b.position).map((phase) => (
                    <DroppablePhase
                      key={phase.id}
                      phase={phase}
                      phaseLabel={phaseLabels[phase.name]}
                      packages={packages}
                      activitiesByPackage={activitiesByPackage}
                      onCreatePackage={() => openCreateDrawer(phase.id)}
                      onEditPackage={openEditDrawer}
                      isMATemplate={true}
                    />
                  ))}
                </div>
              ) : (
                // Original Grid Design for non-M&A mandates
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                  {phases.sort((a, b) => a.position - b.position).map(phase => (
                    <DroppablePhase
                      key={phase.id}
                      phase={phase}
                      phaseLabel={phaseLabels[phase.name]}
                      packages={packages}
                      activitiesByPackage={activitiesByPackage}
                      onCreatePackage={() => openCreateDrawer(phase.id)}
                      onEditPackage={openEditDrawer}
                      isMATemplate={false}
                    />
                  ))}
                </div>
              )}

              <DragOverlay>
                {activeId ? (
                  <div className="opacity-80">
                    <SortableWorkPackageCard
                      workPackage={packages.find(p => p.id === activeId)!}
                      activities={activitiesByPackage[activeId] || []}
                      onClick={() => {}}
                      isMATemplate={mandateData?.title?.toLowerCase() === "ma" || mandateData?.title?.toLowerCase().includes("m&a")}
                    />
                  </div>
                ) : null}
              </DragOverlay>
            </DndContext>

            <WorkPackageDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} phaseId={newPhaseId} workPackage={editingPackage} onSaved={() => {
            setDrawerOpen(false);
            loadData();
          }} />
          </div>
        </main>
      </div>
    </div>;
}