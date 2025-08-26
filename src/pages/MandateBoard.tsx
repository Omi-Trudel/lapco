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
import { Plus, Download, Trash2, Copy } from "lucide-react";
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
  pricing_type: "aufwand" | "festpreis" | "cap";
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
  post_closing: "Post-Closing",
};

const defaultPhases = [
  { name: "preparation", position: 1 },
  { name: "due_diligence", position: 2 },
  { name: "negotiation", position: 3 },
  { name: "signing", position: 4 },
  { name: "closing", position: 5 },
  { name: "post_closing", position: 6 },
] as const;

export default function MandateBoard() {
  const { id } = useParams();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const sb: any = supabase;

  const [phases, setPhases] = useState<Phase[]>([]);
  const [packages, setPackages] = useState<WorkPackage[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [profiles, setProfiles] = useState<Record<string, string>>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState<WorkPackage | null>(null);
  const [newPhaseId, setNewPhaseId] = useState<string | null>(null);
  const [mandateOrgId, setMandateOrgId] = useState<string | null>(null);
  const [mandateTitle, setMandateTitle] = useState<string>("");

  useEffect(() => {
    document.title = "Kanban – Mandat";
  }, []);

  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [user, loading, navigate]);

  const loadData = async () => {
    if (!id) return;
    
    // Load profiles first
    const { data: profileData } = await sb
      .from("profiles")
      .select("user_id,display_name");
    if (profileData) {
      const profileMap: Record<string, string> = {};
      profileData.forEach((p: any) => {
        profileMap[p.user_id] = p.display_name || 'Unbekannter User';
      });
      setProfiles(profileMap);
    }
    
    // Load mandate meta (organization, title)
    const { data: mandate, error: mandateErr } = await sb
      .from("mandates")
      .select("organization_id,title")
      .eq("id", id)
      .maybeSingle();
    if (mandateErr) {
      toast({ title: "Fehler beim Laden des Mandats", description: mandateErr.message, variant: "destructive" });
      return;
    }
    setMandateOrgId(mandate?.organization_id ?? null);
    setMandateTitle(mandate?.title ?? "");
    
    // Load phases
    const { data: phaseData, error: phaseErr } = await sb
      .from("phases")
      .select("id,mandate_id,name,position")
      .eq("mandate_id", id)
      .order("position");
    if (phaseErr) {
      toast({ title: "Fehler beim Laden", description: phaseErr.message, variant: "destructive" });
      return;
    }

    let ensuredPhases = phaseData as Phase[] | null;
    if (!ensuredPhases || ensuredPhases.length === 0) {
      // create default phases
      const payload = defaultPhases.map(p => ({ mandate_id: id, name: p.name, position: p.position }));
      const { data: created, error: createErr } = await sb.from("phases").insert(payload).select();
      if (createErr) {
        toast({ title: "Phasen konnten nicht erstellt werden", description: createErr.message, variant: "destructive" });
        return;
      }
      ensuredPhases = created as Phase[];
    }
    setPhases(ensuredPhases);

    // Load work packages for these phases
    const phaseIds = ensuredPhases.map(p => p.id);
    const { data: pkgData, error: pkgErr } = await sb
      .from("work_packages")
      .select("id,phase_id,title,description,owner_id,pricing_type")
      .in("phase_id", phaseIds);
    if (pkgErr) {
      toast({ title: "Pakete konnten nicht geladen werden", description: pkgErr.message, variant: "destructive" });
      return;
    }
    setPackages(pkgData || []);

    const wpIds = (pkgData || []).map((p: any) => p.id);
    if (wpIds.length) {
      const { data: actData, error: actErr } = await sb
        .from("activities")
        .select("id,work_package_id,description,status")
        .in("work_package_id", wpIds);
      if (actErr) {
        toast({ title: "Aktivitäten konnten nicht geladen werden", description: actErr.message, variant: "destructive" });
      } else {
        setActivities(actData || []);
      }
    } else {
      setActivities([]);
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
    setPackages(prev => prev.map(p => (p.id === pkgId ? { ...p, phase_id: toPhaseId } : p)));
    const { error } = await sb.from("work_packages").update({ phase_id: toPhaseId }).eq("id", pkgId);
    if (error) {
      toast({ title: "Verschieben fehlgeschlagen", description: error.message, variant: "destructive" });
      // revert
      setPackages(prev => prev.map(p => (p.id === pkgId ? { ...p, phase_id: fromPhaseId } : p)));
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

  const exportCsv = () => {
    const header = ["Phase","Arbeitspaket","Preisgestaltung","Aktivitäten erledigt/gesamt"].join(",");
    const lines = packages.map(p => {
      const acts = activitiesByPackage[p.id] || [];
      const done = acts.filter(a => a.status === "done").length;
      const total = acts.length || 0;
      const phaseName = phaseLabels[phases.find(ph => ph.id === p.phase_id)?.name as Phase["name"]];
      const pricing = p.pricing_type === 'aufwand' ? 'Aufwand' : p.pricing_type === 'festpreis' ? 'Festpreis' : 'Cap';
      return [phaseName, p.title, pricing, `${done}/${total}`].map(v => `"${(v || "").toString().replace(/"/g, '""')}"`).join(",");
    });
    const csv = [header, ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mandat_export.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const deleteEmptyPhases = async () => {
    if (!id) return;
    try {
      const empty = phases.filter(ph => !packages.some(p => p.phase_id === ph.id));
      if (empty.length === 0) {
        toast({ title: "Keine leeren Phasen", description: "Es gibt keine Phasen ohne Arbeitspakete." });
        return;
      }
      const { error } = await sb
        .from("phases")
        .delete()
        .in("id", empty.map(p => p.id))
        .eq("mandate_id", id);
      if (error) {
        toast({ title: "Löschen fehlgeschlagen", description: error.message, variant: "destructive" });
        return;
      }
      toast({ title: "Gelöscht", description: `${empty.length} leere Phase(n) entfernt.` });
      await loadData();
    } catch (e: any) {
      toast({ title: "Unerwarteter Fehler", description: e.message || String(e), variant: "destructive" });
    }
  };

  if (loading || !user) return null;

  const saveAsTemplate = async () => {
    if (!mandateOrgId) {
      toast({ title: "Keine Organisation", description: "Dieses Mandat ist keiner Organisation zugeordnet.", variant: "destructive" });
      return;
    }

    try {
      const phasesJson = phases
        .slice()
        .sort((a, b) => a.position - b.position)
        .map((ph) => ({
          name: ph.name,
          position: ph.position,
          items: packages
            .filter((p) => p.phase_id === ph.id)
            .map((p) => ({
              title: p.title,
              description: p.description,
              pricing_type: p.pricing_type,
              owner_id: p.owner_id,
              activities: (activitiesByPackage[p.id] || []).map((a) => ({
                description: a.description,
                status: a.status,
              })),
            })),
        }));

      const { error } = await sb.from("company_templates").insert({
        name: "M&A",
        description: mandateTitle ? `Aus Mandat "${mandateTitle}" erzeugt` : "Automatisch aus Mandat erzeugt",
        phases: phasesJson,
        mandate_type: "corporate",
        status: "active",
        organization_id: mandateOrgId,
        created_by: user!.id,
      });

      if (error) {
        toast({ title: "Vorlage konnte nicht gespeichert werden", description: error.message, variant: "destructive" });
        return;
      }

      toast({ title: "Vorlage gespeichert", description: "Die M&A Vorlage wurde unter Unternehmensvorlagen abgelegt." });
    } catch (e: any) {
      toast({ title: "Unerwarteter Fehler", description: e.message || String(e), variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-legal-gray">Kanban Board</h1>
                <p className="text-muted-foreground">Arbeitspakete per Drag & Drop zwischen Phasen verschieben.</p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="destructive" onClick={deleteEmptyPhases}>
                  <Trash2 className="h-4 w-4 mr-2" /> Leere Phasen löschen
                </Button>
                <Button onClick={saveAsTemplate}>
                  <Copy className="h-4 w-4 mr-2" /> Als Vorlage speichern
                </Button>
                <Button variant="outline" onClick={exportCsv}>
                  <Download className="h-4 w-4 mr-2" /> CSV Export
                </Button>
              </div>
            </div>

            <DragDropContext onDragEnd={onDragEnd}>
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {phases.sort((a,b) => a.position - b.position).map((phase) => (
                  <Droppable droppableId={phase.id} key={phase.id}>
                    {(provided, snapshot) => (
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
                            const progress = total ? Math.round((done/total)*100) : 0;
                            return (
                              <Draggable draggableId={p.id} index={index} key={p.id}>
                                {(prov, snap) => (
                                   <Card ref={prov.innerRef} {...prov.draggableProps} {...prov.dragHandleProps} className={`cursor-pointer ${snap.isDragging ? 'shadow-professional' : ''}`} onClick={() => openEditDrawer(p)}>
                                     <CardContent className="p-3 space-y-2">
                                       <div className="flex items-center justify-between">
                                         <h4 className="font-medium text-sm text-legal-gray line-clamp-2">{p.title}</h4>
                                         <Badge variant="outline" className="text-xs">
                                           {p.pricing_type === 'aufwand' ? 'Aufwand' : p.pricing_type === 'festpreis' ? 'Festpreis' : 'Cap'}
                                         </Badge>
                                       </div>
                                       {p.description && <p className="text-xs text-muted-foreground line-clamp-2">{p.description}</p>}
                                       {p.owner_id && (
                                         <div className="flex items-center gap-1">
                                           <span className="text-xs text-muted-foreground">Owner:</span>
                                           <span className="text-xs font-medium">{profiles[p.owner_id] || 'Unbekannter User'}</span>
                                         </div>
                                       )}
                                       <Progress value={progress} />
                                     </CardContent>
                                   </Card>
                                )}
                              </Draggable>
                            );
                          })}
                          {provided.placeholder}
                        </div>
                      </div>
                    )}
                  </Droppable>
                ))}
              </div>
            </DragDropContext>

            <WorkPackageDrawer
              open={drawerOpen}
              onClose={() => setDrawerOpen(false)}
              phaseId={newPhaseId}
              workPackage={editingPackage}
              onSaved={() => { setDrawerOpen(false); loadData(); }}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
