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
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import { Plus, Download, ArrowLeft } from "lucide-react";
import WorkPackageDrawer from "@/components/mandates/WorkPackageDrawer";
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
  useEffect(() => {
    document.title = "Kanban – Mandat";
  }, []);
  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [user, loading, navigate]);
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
  const onDragEnd = async (result: any) => {
    if (!result.destination) return;
    const pkgId = result.draggableId;
    const toPhaseId = result.destination.droppableId;
    const fromPhaseId = result.source.droppableId;
    if (toPhaseId === fromPhaseId) return;

    // optimistic update
    setPackages(prev => prev.map(p => p.id === pkgId ? {
      ...p,
      phase_id: toPhaseId
    } : p));
    const {
      error
    } = await sb.from("work_packages").update({
      phase_id: toPhaseId
    }).eq("id", pkgId);
    if (error) {
      toast({
        title: "Verschieben fehlgeschlagen",
        description: error.message,
        variant: "destructive"
      });
      // revert
      setPackages(prev => prev.map(p => p.id === pkgId ? {
        ...p,
        phase_id: fromPhaseId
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
                <Button variant="outline" onClick={() => navigate('/mandates')} className="flex items-center gap-2">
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
                {mandateData?.template_id && (
                  <Button 
                    variant="outline" 
                    onClick={() => navigate(`/template-workflow/${mandateData.template_id}?type=matter&mandate=${id}`)}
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

            <DragDropContext onDragEnd={onDragEnd}>
              {mandateData?.title?.toLowerCase() === "ma" || mandateData?.title?.toLowerCase().includes("m&a") ? (
                // M&A Template Workflow Board Design
                <div className="flex gap-6 overflow-x-auto min-h-[600px] pb-4">
                  {phases.sort((a, b) => a.position - b.position).map((phase) => (
                    <div key={phase.id} className="flex-shrink-0 w-80">
                      <Card className={`h-full bg-blue-50 border-blue-200 border-2`}>
                        <CardHeader className="pb-4">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-lg text-legal-gray">
                              {phaseLabels[phase.name]}
                            </CardTitle>
                            <div className="flex items-center gap-1">
                              <Badge variant="outline">
                                {packages.filter(p => p.phase_id === phase.id).length}
                              </Badge>
                            </div>
                          </div>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => openCreateDrawer(phase.id)}
                            className="w-full"
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Arbeitspaket hinzufügen
                          </Button>
                        </CardHeader>
                        
                        <CardContent className="pt-0">
                          <Droppable droppableId={phase.id}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.droppableProps}
                                className={`min-h-[400px] space-y-3 transition-colors rounded-lg p-2 ${
                                  snapshot.isDraggingOver ? 'bg-primary/5 border-2 border-primary/20 border-dashed' : ''
                                }`}
                              >
                                {packages
                                  .filter(p => p.phase_id === phase.id)
                                  .map((workPackage, index) => {
                                    const acts = activitiesByPackage[workPackage.id] || [];
                                    const done = acts.filter(a => a.status === 'done').length;
                                    const total = acts.length;
                                    return (
                                      <Draggable 
                                        key={workPackage.id} 
                                        draggableId={workPackage.id} 
                                        index={index}
                                      >
                                        {(provided, snapshot) => (
                                          <Card
                                            ref={provided.innerRef}
                                            {...provided.draggableProps}
                                            {...provided.dragHandleProps}
                                            className={`cursor-pointer transition-all hover:shadow-lg ${
                                              snapshot.isDragging ? 'shadow-xl rotate-2 scale-105' : ''
                                            }`}
                                            onClick={() => openEditDrawer(workPackage)}
                                          >
                                            <CardContent className="p-4">
                                              <div className="space-y-3">
                                                <div className="flex items-start justify-between">
                                                  <h5 className="font-medium text-sm text-legal-gray line-clamp-2">
                                                    {workPackage.title}
                                                  </h5>
                                                </div>
                                                
                                                {workPackage.description && (
                                                  <p className="text-xs text-muted-foreground line-clamp-2">
                                                    {workPackage.description}
                                                  </p>
                                                )}
                                                
                                                <div className="flex items-center gap-2">
                                                  <Badge 
                                                    variant="outline" 
                                                    className="text-xs bg-primary/10 text-primary border-primary/20"
                                                  >
                                                    {workPackage.status}
                                                  </Badge>
                                                </div>
                                                
                                                <div className="flex items-center justify-between text-xs text-muted-foreground">
                                                  <span>Aktivitäten: {done}/{total}</span>
                                                  {workPackage.deadline && (
                                                    <span>{new Date(workPackage.deadline).toLocaleDateString('de-DE')}</span>
                                                  )}
                                                </div>
                                              </div>
                                            </CardContent>
                                          </Card>
                                        )}
                                      </Draggable>
                                    );
                                  })}
                                {provided.placeholder}
                              </div>
                            )}
                          </Droppable>
                        </CardContent>
                      </Card>
                    </div>
                  ))}
                </div>
              ) : (
                // Original Grid Design for non-M&A mandates
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                  {phases.sort((a, b) => a.position - b.position).map(phase => 
                    <Droppable droppableId={phase.id} key={phase.id}>
                      {(provided, snapshot) => 
                        <div ref={provided.innerRef} {...provided.droppableProps} className={`rounded-lg border bg-card shadow-card p-3 ${snapshot.isDraggingOver ? 'bg-primary/5' : ''}`}>
                          <div className="flex items-center justify-between mb-3">
                            <CardTitle className="text-base text-legal-gray">{phaseLabels[phase.name]}</CardTitle>
                            <Button size="sm" variant="secondary" onClick={() => openCreateDrawer(phase.id)}>
                              <Plus className="h-4 w-4 mr-1" /> Neu
                            </Button>
                          </div>
                          <div className="space-y-2 min-h-[200px]">
                            {packages.filter(p => p.phase_id === phase.id).map((p, index) => {
                              const acts = activitiesByPackage[p.id] || [];
                              const done = acts.filter(a => a.status === 'done').length;
                              const total = acts.length;
                              const progress = total ? Math.round(done / total * 100) : 0;
                              return (
                                <Draggable draggableId={p.id} index={index} key={p.id}>
                                  {(prov, snap) => 
                                    <Card ref={prov.innerRef} {...prov.draggableProps} {...prov.dragHandleProps} className={`cursor-pointer ${snap.isDragging ? 'shadow-professional' : ''}`} onClick={() => openEditDrawer(p)}>
                                      <CardContent className="p-3 space-y-2">
                                        <div className="flex items-center justify-between">
                                          <h4 className="font-medium text-sm text-legal-gray line-clamp-2">{p.title}</h4>
                                        </div>
                                        {p.description && <p className="text-xs text-muted-foreground line-clamp-2">{p.description}</p>}
                                      </CardContent>
                                    </Card>
                                  }
                                </Draggable>
                              );
                            })}
                            {provided.placeholder}
                          </div>
                        </div>
                      }
                    </Droppable>
                  )}
                </div>
              )}
            </DragDropContext>

            <WorkPackageDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} phaseId={newPhaseId} workPackage={editingPackage} onSaved={() => {
            setDrawerOpen(false);
            loadData();
          }} />
          </div>
        </main>
      </div>
    </div>;
}