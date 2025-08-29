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
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Plus, FolderKanban, Archive, Trash2, ExternalLink, User, Briefcase, Edit2, Check, X } from "lucide-react";

interface Mandate {
  id: string;
  title: string;
  description: string | null;
  status: "active" | "archived";
  owner_id: string;
  created_at: string;
  owner?: {
    display_name: string | null;
  } | null;
}

const defaultPhases = [
  { name: "preparation", position: 1 },
  { name: "due_diligence", position: 2 },
  { name: "negotiation", position: 3 },
  { name: "signing", position: 4 },
  { name: "closing", position: 5 },
  { name: "post_closing", position: 6 },
] as const;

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
  const [editingMandate, setEditingMandate] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [editingDescription, setEditingDescription] = useState("");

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

      // Load owner display names separately to avoid join issues
      const mandatesWithOwners = await Promise.all(
        (mandatesData || []).map(async (mandate) => {
          const { data: profile } = await sb
            .from("profiles")
            .select("display_name")
            .eq("user_id", mandate.owner_id)
            .single();
          
          return {
            ...mandate,
            owner: { display_name: profile?.display_name || "Unknown" }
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

  useEffect(() => {
    loadMandates();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const activeMandates = useMemo(() => mandates.filter(m => m.status === "active"), [mandates]);
  const archivedMandates = useMemo(() => mandates.filter(m => m.status === "archived"), [mandates]);

  const createMandate = async () => {
    if (!user || !title.trim()) return;
    setSaving(true);
    try {
      const { data: mandate, error } = await sb
        .from("mandates")
        .insert({ title: title.trim(), description: description.trim() || null, owner_id: user.id })
        .select()
        .single();
      if (error) throw error;

      // create default phases
      const phasesPayload = defaultPhases.map(p => ({ mandate_id: mandate.id, name: p.name, position: p.position }));
      const { data: createdPhases, error: phaseErr } = await sb.from("phases").insert(phasesPayload).select();
      if (phaseErr) throw phaseErr;

      // Create default work packages for M&A mandates
      const isMA = mandate.title.toLowerCase().includes("m&a") || 
                   mandate.title.toLowerCase().includes("ma") || 
                   mandate.title.toLowerCase().includes("merger") || 
                   mandate.title.toLowerCase().includes("acquisition");
      
      if (isMA && createdPhases) {
        await createDefaultWorkPackages(createdPhases, mandate.id);
      }

      toast({ title: "Mandat erstellt", description: `${mandate.title} wurde angelegt.` });
      setTitle("");
      setDescription("");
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

  const startEditingMandate = (mandate: Mandate) => {
    setEditingMandate(mandate.id);
    setEditingTitle(mandate.title);
    setEditingDescription(mandate.description || "");
  };

  const saveEditingMandate = async () => {
    if (!editingMandate || !editingTitle.trim()) return;
    
    const { error } = await sb
      .from("mandates")
      .update({ 
        title: editingTitle.trim(), 
        description: editingDescription.trim() || null 
      })
      .eq("id", editingMandate);
    
    if (error) {
      toast({ title: "Speichern fehlgeschlagen", description: error.message, variant: "destructive" });
      return;
    }
    
    toast({ title: "Mandat aktualisiert" });
    setEditingMandate(null);
    setEditingTitle("");
    setEditingDescription("");
    loadMandates();
  };

  const cancelEditingMandate = () => {
    setEditingMandate(null);
    setEditingTitle("");
    setEditingDescription("");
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
                   <Card key={m.id} className="shadow-card group">
                     <CardContent className="p-4 space-y-3">
                       {editingMandate === m.id ? (
                         /* Edit Mode */
                         <div className="space-y-3">
                           <div className="flex items-center justify-between">
                             <Input 
                               value={editingTitle} 
                               onChange={(e) => setEditingTitle(e.target.value)}
                               className="font-medium"
                               placeholder="Titel eingeben..."
                             />
                             <div className="flex gap-1 ml-2">
                               <Button size="sm" onClick={saveEditingMandate} disabled={!editingTitle.trim()}>
                                 <Check className="h-4 w-4" />
                               </Button>
                               <Button size="sm" variant="outline" onClick={cancelEditingMandate}>
                                 <X className="h-4 w-4" />
                               </Button>
                             </div>
                           </div>
                           <Textarea 
                             value={editingDescription} 
                             onChange={(e) => setEditingDescription(e.target.value)}
                             placeholder="Beschreibung eingeben..."
                             rows={3}
                             className="text-sm"
                           />
                         </div>
                       ) : (
                         /* Display Mode */
                         <>
                           <div className="flex items-center justify-between">
                             <div className="flex items-center gap-2 flex-1">
                               <h3 className="font-medium text-legal-gray">{m.title}</h3>
                               <Button 
                                 size="sm" 
                                 variant="ghost" 
                                 onClick={() => startEditingMandate(m)}
                                 className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                               >
                                 <Edit2 className="h-3 w-3" />
                               </Button>
                             </div>
                             <Badge variant="outline">Aktiv</Badge>
                           </div>
                           {m.description && <p className="text-sm text-muted-foreground line-clamp-2">{m.description}</p>}
                         </>
                       )}
                       
                       {/* Owner and Matter Type fields - always shown */}
                       <div className="flex items-center gap-4 text-sm text-muted-foreground">
                         <div className="flex items-center gap-1">
                           <User className="h-3 w-3" />
                           <span>Owner: {m.owner?.display_name || 'Unknown'}</span>
                         </div>
                         <div className="flex items-center gap-1">
                           <Briefcase className="h-3 w-3" />
                           <span>Type: {getMatterType(m.title)}</span>
                         </div>
                       </div>
                       
                       {/* Action buttons - hidden in edit mode */}
                       {editingMandate !== m.id && (
                         <div className="flex gap-2">
                           <Button size="sm" onClick={() => navigate(`/mandates/${m.id}`)}>
                             <ExternalLink className="h-4 w-4 mr-2" /> Öffnen
                           </Button>
                           <Button size="sm" variant="secondary" onClick={() => updateStatus(m.id, "archived")}> 
                             <Archive className="h-4 w-4 mr-2" /> Archivieren
                           </Button>
                           <Button size="sm" variant="destructive" onClick={() => handleDeleteClick(m.id)}>
                             <Trash2 className="h-4 w-4 mr-2" /> Löschen
                           </Button>
                         </div>
                       )}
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
                          <span>Type: {getMatterType(m.title)}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => navigate(`/mandates/${m.id}`)}>
                          <ExternalLink className="h-4 w-4 mr-2" /> Öffnen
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
    </div>
  );
}
