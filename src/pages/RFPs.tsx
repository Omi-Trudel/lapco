import { useState, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FileText, 
  Calendar, 
  Building2, 
  Eye, 
  Download,
  Search,
  Filter,
  Mail,
  MailOpen,
  Clock,
  CheckCircle,
  Send,
  DollarSign,
  Users,
  Target,
  X,
  Trash2,
  Kanban
} from "lucide-react";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { KanbanBoard } from "@/components/ma-template/KanbanBoard";
import WorkPackageDrawer from "@/components/mandates/WorkPackageDrawer";

interface RFP {
  id: string;
  status: "open" | "sent" | "pending" | "closed";
  step_data: any;
  current_step: number;
  created_at: string;
  updated_at: string;
  mandate: {
    id: string;
    title: string;
    description: string;
    matter_type: string;
    rfp_status?: "pending" | "active" | null;
  } | null;
  invitation_stats?: {
    invited_count: number;
    submitted_count: number;
  };
}

export default function RFPs() {
  const [rfps, setRfps] = useState<RFP[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedRfp, setSelectedRfp] = useState<RFP | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [kanbanData, setKanbanData] = useState<any>(null);
  const [loadingKanban, setLoadingKanban] = useState(false);
  const [selectedWorkPackage, setSelectedWorkPackage] = useState<any>(null);
  const [workPackageDrawerOpen, setWorkPackageDrawerOpen] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      loadRFPs();
    }
  }, [user]);

  const loadRFPs = async () => {
    try {
      setLoading(true);
      
      const { data: rfpsData, error } = await supabase
        .from("rfps")
        .select(`
          id,
          status,
          step_data,
          current_step,
          created_at,
          updated_at,
          mandates!inner (
            id,
            title,
            description,
            matter_type,
            rfp_status
          )
        `)
        .eq("user_id", user?.id)
        .order("updated_at", { ascending: false });

      if (error) throw error;

      // Fetch invitation statistics for each RFP
      const rfpIds = (rfpsData || []).map(rfp => rfp.id);
      const { data: invitationStats, error: invitationError } = await supabase
        .from("rfp_invitations")
        .select("rfp_id, status")
        .in("rfp_id", rfpIds);

      if (invitationError) {
        console.error("Error loading invitation stats:", invitationError);
      }

      // Calculate invitation statistics
      const statsMap = new Map();
      (invitationStats || []).forEach(invitation => {
        const rfpId = invitation.rfp_id;
        if (!statsMap.has(rfpId)) {
          statsMap.set(rfpId, { invited_count: 0, submitted_count: 0 });
        }
        const stats = statsMap.get(rfpId);
        stats.invited_count++;
        if (invitation.status === 'submitted') {
          stats.submitted_count++;
        }
      });

      const formattedRfps = (rfpsData || []).map(rfp => ({
        ...rfp,
        mandate: rfp.mandates ? {
          ...rfp.mandates,
          rfp_status: rfp.mandates.rfp_status as "pending" | "active" | null
        } : null,
        invitation_stats: statsMap.get(rfp.id) || { invited_count: 0, submitted_count: 0 }
      }));

      setRfps(formattedRfps);
    } catch (error) {
      console.error("Error loading RFPs:", error);
      toast({
        title: "Fehler",
        description: "Fehler beim Laden der RFPs",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      open: { label: "Offen", variant: "outline" as const, color: "text-orange-600" },
      sent: { label: "Versendet", variant: "default" as const, color: "text-green-600" },
      pending: { label: "Ausstehend", variant: "secondary" as const, color: "text-blue-600" },
      closed: { label: "Geschlossen", variant: "outline" as const, color: "text-gray-600" }
    };
    
    return statusConfig[status as keyof typeof statusConfig] || statusConfig.open;
  };

  const getCompletionPercentage = (stepData: any, currentStep: number) => {
    const totalSteps = 6;
    return Math.round((currentStep / totalSteps) * 100);
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "dd.MM.yyyy", { locale: de });
  };

  const handleViewRFP = async (rfp: RFP) => {
    setSelectedRfp(rfp);
    setDialogOpen(true);
    loadKanbanData(rfp.mandate?.id);
  };

  const loadKanbanData = async (mandateId: string | undefined) => {
    if (!mandateId) return;
    
    try {
      setLoadingKanban(true);
      
      // Check for matter template associated with this mandate
      const { data: matterTemplate, error } = await supabase
        .from("matter_templates")
        .select("*")
        .eq("mandate_id", mandateId)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (matterTemplate) {
        setKanbanData(matterTemplate);
      } else {
        setKanbanData(null);
      }
    } catch (error) {
      console.error("Error loading kanban data:", error);
      setKanbanData(null);
    } finally {
      setLoadingKanban(false);
    }
  };

  const handleStatusChange = async (rfpId: string, newStatus: "open" | "sent" | "pending" | "closed") => {
    try {
      const { error } = await supabase
        .from("rfps")
        .update({ status: newStatus })
        .eq("id", rfpId);

      if (error) throw error;

      // Update local state to reflect changes immediately without page reload
      setRfps(prev => prev.map(rfp => 
        rfp.id === rfpId ? { ...rfp, status: newStatus } : rfp
      ));

      // Update selected RFP if it's the one being changed
      if (selectedRfp?.id === rfpId) {
        setSelectedRfp(prev => prev ? { ...prev, status: newStatus } : null);
      }

      // Show success notification - user stays on RFPs page
      toast({
        title: "Status erfolgreich aktualisiert",
        description: `RFP Status wurde zu "${getStatusBadge(newStatus).label}" geändert.`,
      });
      
      // Reload RFPs to ensure data consistency
      await loadRFPs();
      
    } catch (error) {
      console.error("Error updating status:", error);
      toast({
        title: "Fehler",
        description: "Fehler beim Aktualisieren des Status",
        variant: "destructive",
      });
    }
  };

  const handleSaveRFP = async () => {
    if (!selectedRfp) return;
    
    try {
      // Save any pending changes to the database
      const { error } = await supabase
        .from("rfps")
        .update({ 
          status: selectedRfp.status,
          updated_at: new Date().toISOString()
        })
        .eq("id", selectedRfp.id);

      if (error) throw error;

      // Reload RFPs to ensure data consistency
      await loadRFPs();

      toast({
        title: "RFP gespeichert",
        description: "Alle Änderungen wurden erfolgreich gespeichert.",
      });
    } catch (error) {
      console.error("Error saving RFP:", error);
      toast({
        title: "Fehler",
        description: "Fehler beim Speichern der Änderungen",
        variant: "destructive",
      });
    }
  };

  const handleDeleteRFP = async () => {
    if (!selectedRfp) return;
    
    try {
      const { error } = await supabase
        .from("rfps")
        .delete()
        .eq("id", selectedRfp.id);

      if (error) throw error;

      // Reset mandate rfp_status to null when RFP is deleted
      if (selectedRfp.mandate?.id) {
        try {
          await supabase
            .from("mandates")
            .update({ rfp_status: null })
            .eq("id", selectedRfp.mandate.id);
        } catch (updateError) {
          console.error("Error resetting mandate rfp_status:", updateError);
        }
      }

      // Remove from local state
      setRfps(prev => prev.filter(rfp => rfp.id !== selectedRfp.id));
      
      // Close the dialog
      setDialogOpen(false);
      setSelectedRfp(null);

      toast({
        title: "RFP gelöscht",
        description: "Der RFP wurde erfolgreich gelöscht.",
      });
    } catch (error) {
      console.error("Error deleting RFP:", error);
      toast({
        title: "Fehler",
        description: "Fehler beim Löschen des RFPs",
        variant: "destructive",
      });
    }
  };

  const handleExportRFP = (rfp: RFP) => {
    toast({
      title: "Export wird vorbereitet",
      description: "RFP wird als PDF exportiert...",
    });
    // TODO: Implement PDF export functionality
  };

  const handleWorkPackageClick = (workPackage: any) => {
    setSelectedWorkPackage(workPackage);
    setWorkPackageDrawerOpen(true);
  };

  const handleWorkPackageSave = () => {
    // Handle saving the work package
    setWorkPackageDrawerOpen(false);
    setSelectedWorkPackage(null);
    toast({
      title: "Arbeitspaket gespeichert",
      description: "Die Änderungen wurden erfolgreich gespeichert.",
    });
  };

  const handleWorkPackageTemplateSave = (updatedWorkPackage: any) => {
    // Handle saving the work package template
    setWorkPackageDrawerOpen(false);
    setSelectedWorkPackage(null);
    toast({
      title: "Arbeitspaket Template gespeichert",
      description: "Die Änderungen wurden erfolgreich gespeichert.",
    });
  };

  const handleOpenKanban = (mandateId: string | undefined) => {
    if (!mandateId) return;
    // Add referrer parameter to indicate we came from RFPs page
    window.location.href = `/mandates/${mandateId}?referrer=rfps`;
  };

  const handleCreateRFP = (mandateId: string | undefined) => {
    if (!mandateId) return;
    window.location.href = `/rfp?mandateId=${mandateId}&step=2`;
  };

  const filteredRfps = rfps.filter(rfp => {
    const matchesSearch = rfp.mandate?.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         rfp.step_data?.summary?.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || rfp.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Categorize RFPs based on mandate rfp_status and RFP status
  const activeRfps = filteredRfps.filter(rfp => 
    rfp.mandate?.rfp_status === "active" || rfp.status === "sent"
  );
  const pendingRfps = filteredRfps.filter(rfp => 
    rfp.mandate?.rfp_status === "pending" && rfp.status !== "sent"
  );
  const archivedRfps = filteredRfps.filter(rfp => rfp.status === "closed");

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground">RfPs</h1>
                <p className="text-muted-foreground">
                  Übersicht aller Request for Proposals
                </p>
              </div>
              <div className="flex items-center gap-4">
                <Badge variant="outline" className="bg-accent text-accent-foreground">
                  {activeRfps.length} aktiv
                </Badge>
                <Badge variant="outline" className="bg-yellow-100 text-yellow-800">
                  {pendingRfps.length} pending
                </Badge>
                <Badge variant="outline">
                  {rfps.length} gesamt
                </Badge>
              </div>
            </div>

            {/* Filters */}
            <Card className="shadow-card">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="RFPs durchsuchen..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="border rounded-md px-3 py-2 text-sm bg-background"
                    >
                      <option value="all">Alle Status</option>
                      <option value="open">Offen</option>
                      <option value="sent">Versendet</option>
                      <option value="pending">Ausstehend</option>
                      <option value="closed">Geschlossen</option>
                    </select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* RFPs Grid */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i} className="shadow-card animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-4 bg-muted rounded w-3/4 mb-4"></div>
                      <div className="h-3 bg-muted rounded w-1/2 mb-2"></div>
                      <div className="h-3 bg-muted rounded w-2/3"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : activeRfps.length === 0 && pendingRfps.length === 0 && archivedRfps.length === 0 ? (
              <Card className="shadow-card">
                <CardContent className="text-center py-12">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-foreground mb-2">
                    Keine RFPs gefunden
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    {searchTerm || statusFilter !== "all" 
                      ? "Keine RFPs entsprechen den aktuellen Filterkriterien."
                      : "Sie haben noch keine RFPs erstellt."}
                  </p>
                  <Button onClick={() => window.location.href = "/rfp"}>
                    <FileText className="h-4 w-4 mr-2" />
                    Neuen RFP erstellen
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Active RFPs */}
                {activeRfps.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="text-lg font-semibold text-foreground">Aktive RFPs</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {activeRfps.map((rfp) => {
                  const statusConfig = getStatusBadge(rfp.status);
                  const completion = getCompletionPercentage(rfp.step_data, rfp.current_step);
                  const stepData = rfp.step_data || {};
                  
                  return (
                    <Card key={rfp.id} className="shadow-card hover:shadow-lg transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <CardTitle className="text-lg text-foreground line-clamp-2">
                              {stepData.summary?.title || rfp.mandate?.title || "Unbenannter RFP"}
                            </CardTitle>
                            <p className="text-sm text-muted-foreground">
                              {rfp.mandate?.title}
                            </p>
                          </div>
                          <Select 
                            value={rfp.status} 
                            onValueChange={(value: "open" | "pending" | "closed") => handleStatusChange(rfp.id, value)}
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="open">Open</SelectItem>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="closed">Closed</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </CardHeader>
                      
                      <CardContent className="space-y-4">
                        {/* Progress */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Fortschritt</span>
                            <span className="font-medium">{completion}%</span>
                          </div>
                          <div className="w-full bg-secondary rounded-full h-2">
                            <div 
                              className="bg-primary h-2 rounded-full transition-all"
                              style={{ width: `${completion}%` }}
                            />
                          </div>
                        </div>

                        {/* Details */}
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Building2 className="h-4 w-4" />
                            <span>Typ: {rfp.mandate?.matter_type || "Nicht festgelegt"}</span>
                          </div>
                          
                          {stepData.deadline && (
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Calendar className="h-4 w-4" />
                              <span>Deadline: {format(new Date(stepData.deadline), "dd.MM.yyyy", { locale: de })}</span>
                            </div>
                          )}

                          {(rfp.invitation_stats?.invited_count > 0 || stepData.selectedFirms?.length > 0) && (
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <MailOpen className="h-4 w-4" />
                                <span>{rfp.invitation_stats?.invited_count || stepData.selectedFirms?.length || 0} Kanzlei(en) ausgewählt</span>
                              </div>
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <Mail className="h-4 w-4" />
                                <span>{rfp.invitation_stats?.submitted_count || 0} Anbieter eingereicht</span>
                              </div>
                            </div>
                          )}

                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Clock className="h-4 w-4" />
                            <span>Aktualisiert: {formatDate(rfp.updated_at)}</span>
                          </div>
                        </div>

                         {/* Actions */}
                        <div className="flex gap-2 pt-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="flex-1"
                            onClick={() => handleOpenKanban(rfp.mandate?.id)}
                          >
                            <Kanban className="h-4 w-4 mr-1" />
                            Kanban
                          </Button>
                          
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="flex-1"
                            onClick={() => handleCreateRFP(rfp.mandate?.id)}
                          >
                            <FileText className="h-4 w-4 mr-1" />
                            RFP
                          </Button>
                          
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button 
                                variant="destructive" 
                                size="sm"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>RFP löschen</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Sind Sie sicher, dass Sie diesen RFP löschen möchten? 
                                  Diese Aktion kann nicht rückgängig gemacht werden.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Abbrechen</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={async () => {
                                    try {
                                      const { error } = await supabase
                                        .from("rfps")
                                        .delete()
                                        .eq("id", rfp.id);
                                      
                                      if (error) throw error;
                                      
                                      setRfps(prev => prev.filter(r => r.id !== rfp.id));
                                      toast({
                                        title: "RFP gelöscht",
                                        description: "Der RFP wurde erfolgreich gelöscht.",
                                      });
                                    } catch (error) {
                                      console.error("Error deleting RFP:", error);
                                      toast({
                                        title: "Fehler",
                                        description: "Fehler beim Löschen des RFPs",
                                        variant: "destructive",
                                      });
                                    }
                                  }}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Löschen
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                          
                          {rfp.status === "sent" && (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleExportRFP(rfp)}
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                          )}
                        </div>

                        {rfp.status === "sent" && (
                          <div className="flex items-center gap-2 text-xs text-accent">
                            <CheckCircle className="h-3 w-3" />
                            <span>RFP erfolgreich versendet</span>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                      );
                    })}
                    </div>
                  </div>
                )}

                {/* Pending RFPs */}
                {pendingRfps.length > 0 && (
                  <div className="space-y-4">
                    <Separator />
                    <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
                      <Clock className="h-5 w-5 text-yellow-600" />
                      Pending ({pendingRfps.length})
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {pendingRfps.map((rfp) => {
                        const statusConfig = getStatusBadge(rfp.status);
                        const completion = getCompletionPercentage(rfp.step_data, rfp.current_step);
                        const stepData = rfp.step_data || {};
                        
                        return (
                          <Card key={rfp.id} className="shadow-card hover:shadow-lg transition-shadow border-yellow-200">
                            <CardHeader className="pb-3">
                              <div className="flex items-start justify-between">
                                <div className="space-y-1">
                                  <CardTitle className="text-lg text-foreground line-clamp-2">
                                    {stepData.summary?.title || rfp.mandate?.title || "Unbenannter RFP"}
                                  </CardTitle>
                                  <p className="text-sm text-muted-foreground">
                                    {rfp.mandate?.title}
                                  </p>
                                </div>
                                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                                  Pending
                                </Badge>
                              </div>
                            </CardHeader>
                            
                            <CardContent className="space-y-4">
                              {/* Progress */}
                              <div className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-muted-foreground">Fortschritt</span>
                                  <span className="font-medium">{completion}%</span>
                                </div>
                                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-yellow-500 transition-all duration-300 ease-out"
                                    style={{ width: `${completion}%` }}
                                  />
                                </div>
                              </div>

                              {/* Metadata */}
                              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                <div className="flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  <span>{formatDate(rfp.created_at)}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Building2 className="h-3 w-3" />
                                  <span>{rfp.mandate?.matter_type || "Unbekannt"}</span>
                                </div>
                              </div>

                              {/* Actions */}
                              <div className="flex items-center justify-between pt-2">
                                <div className="flex items-center gap-2">
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => window.location.href = `/rfp?rfpId=${rfp.id}&step=${rfp.current_step}`}
                                  >
                                    <FileText className="h-4 w-4 mr-1" />
                                    RFP
                                  </Button>
                                  <Button 
                                    variant="ghost" 
                                    size="sm"
                                    onClick={() => handleViewRFP(rfp)}
                                  >
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Archived RFPs */}
                {archivedRfps.length > 0 && (
                  <div className="space-y-4">
                    <Separator />
                    <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
                      <X className="h-5 w-5 text-muted-foreground" />
                      Archived ({archivedRfps.length})
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {archivedRfps.map((rfp) => {
                        const statusConfig = getStatusBadge(rfp.status);
                        const completion = getCompletionPercentage(rfp.step_data, rfp.current_step);
                        const stepData = rfp.step_data || {};
                        
                        return (
                          <Card key={rfp.id} className="shadow-card hover:shadow-lg transition-shadow opacity-75">
                            <CardHeader className="pb-3">
                              <div className="flex items-start justify-between">
                                <div className="space-y-1">
                                  <CardTitle className="text-lg text-foreground line-clamp-2">
                                    {stepData.summary?.title || rfp.mandate?.title || "Unbenannter RFP"}
                                  </CardTitle>
                                  <p className="text-sm text-muted-foreground">
                                    {rfp.mandate?.title}
                                  </p>
                                </div>
                                <Badge variant={statusConfig.variant} className={statusConfig.color}>
                                  {statusConfig.label}
                                </Badge>
                              </div>
                            </CardHeader>
                            
                            <CardContent className="space-y-4">
                              {/* Progress */}
                              <div className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-muted-foreground">Fortschritt</span>
                                  <span className="font-medium">{completion}%</span>
                                </div>
                                <div className="w-full bg-secondary rounded-full h-2">
                                  <div 
                                    className="bg-muted h-2 rounded-full transition-all"
                                    style={{ width: `${completion}%` }}
                                  />
                                </div>
                              </div>

                              {/* Details */}
                              <div className="space-y-2 text-sm">
                                <div className="flex items-center gap-2 text-muted-foreground">
                                  <Building2 className="h-4 w-4" />
                                  <span>Typ: {rfp.mandate?.matter_type || "Nicht festgelegt"}</span>
                                </div>
                                
                                <div className="flex items-center gap-2 text-muted-foreground">
                                  <Clock className="h-4 w-4" />
                                  <span>Geschlossen: {formatDate(rfp.updated_at)}</span>
                                </div>
                              </div>

                              {/* Actions */}
                              <div className="flex gap-2 pt-2">
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  className="flex-1"
                                  onClick={() => handleViewRFP(rfp)}
                                >
                                  <Eye className="h-4 w-4 mr-1" />
                                  Anzeigen
                                </Button>
                                {rfp.status === 'sent' && (
                                  <Button
                                    variant="default"
                                    size="sm"
                                    className="flex-1"
                                    onClick={() => window.location.href = `/proposals?rfpId=${rfp.id}`}
                                  >
                                    Angebote vergleichen
                                  </Button>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* RFP Detail Dialog */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                {selectedRfp && (
                  <>
                    <DialogHeader>
                      <DialogTitle className="text-xl">
                        {selectedRfp.step_data?.summary?.title || selectedRfp.mandate?.title || "RFP Details"}
                      </DialogTitle>
                    </DialogHeader>
                    
                    <div className="space-y-6">
                      {/* Status and Basic Info */}
                      <div className="flex items-center justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-4">
                            <span className="font-medium">Status:</span>
                            <Select 
                              value={selectedRfp.status} 
                              onValueChange={(value) => handleStatusChange(selectedRfp.id, value as "open" | "sent" | "pending" | "closed")}
                            >
                              <SelectTrigger className="w-40">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="open">Offen</SelectItem>
                                <SelectItem value="sent">Versendet</SelectItem>
                                <SelectItem value="pending">Ausstehend</SelectItem>
                                <SelectItem value="closed">Geschlossen</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Erstellt: {formatDate(selectedRfp.created_at)} | 
                            Aktualisiert: {formatDate(selectedRfp.updated_at)}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-muted-foreground">Fortschritt</div>
                          <div className="text-lg font-semibold">
                            {getCompletionPercentage(selectedRfp.step_data, selectedRfp.current_step)}%
                          </div>
                        </div>
                      </div>

                      <Separator />

                      {/* Tabs with detailed information */}
                      <Tabs defaultValue="overview" className="w-full">
                        <TabsList className={`grid w-full ${kanbanData ? 'grid-cols-4' : 'grid-cols-3'}`}>
                          <TabsTrigger value="overview">Übersicht</TabsTrigger>
                          <TabsTrigger value="recipients">Empfänger</TabsTrigger>
                          <TabsTrigger value="settings">Einstellungen</TabsTrigger>
                          {kanbanData && (
                            <TabsTrigger value="kanban">
                              <Kanban className="h-4 w-4 mr-1" />
                              Kanban
                            </TabsTrigger>
                          )}
                        </TabsList>

                        <TabsContent value="overview" className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Card>
                              <CardHeader>
                                <CardTitle className="text-base">Mandat Information</CardTitle>
                              </CardHeader>
                              <CardContent className="space-y-3">
                                <div>
                                  <span className="font-medium">Titel:</span>
                                  <div className="text-sm text-muted-foreground">{selectedRfp.mandate?.title}</div>
                                </div>
                                <div>
                                  <span className="font-medium">Beschreibung:</span>
                                  <div className="text-sm text-muted-foreground">{selectedRfp.mandate?.description}</div>
                                </div>
                                <div>
                                  <span className="font-medium">Typ:</span>
                                  <div className="text-sm text-muted-foreground">{selectedRfp.mandate?.matter_type}</div>
                                </div>
                              </CardContent>
                            </Card>

                            <Card>
                              <CardHeader>
                                <CardTitle className="text-base">RFP Details</CardTitle>
                              </CardHeader>
                              <CardContent className="space-y-3">
                                {selectedRfp.step_data?.summary && (
                                  <>
                                    <div>
                                      <span className="font-medium">RFP Titel:</span>
                                      <div className="text-sm text-muted-foreground">{selectedRfp.step_data.summary.title}</div>
                                    </div>
                                    <div>
                                      <span className="font-medium">Beschreibung:</span>
                                      <div className="text-sm text-muted-foreground">{selectedRfp.step_data.summary.description}</div>
                                    </div>
                                  </>
                                )}
                                <div>
                                  <span className="font-medium">Preismodell:</span>
                                  <div className="text-sm text-muted-foreground">{selectedRfp.step_data?.pricingModel || "Nicht festgelegt"}</div>
                                </div>
                                {selectedRfp.step_data?.deadline && (
                                  <div>
                                    <span className="font-medium">Deadline:</span>
                                    <div className="text-sm text-muted-foreground">
                                      {format(new Date(selectedRfp.step_data.deadline), "dd.MM.yyyy", { locale: de })}
                                    </div>
                                  </div>
                                )}
                              </CardContent>
                            </Card>
                          </div>
                        </TabsContent>


                        <TabsContent value="recipients" className="space-y-4">
                          <Card>
                            <CardHeader>
                              <CardTitle className="text-base flex items-center gap-2">
                                <Mail className="h-4 w-4" />
                                Empfänger
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                              {selectedRfp.step_data?.selectedFirms && selectedRfp.step_data.selectedFirms.length > 0 && (
                                <div>
                                  <div className="font-medium mb-2">Ausgewählte Kanzleien:</div>
                                  <div className="flex flex-wrap gap-2">
                                    {selectedRfp.step_data.selectedFirms.map((firmId: string) => (
                                      <Badge key={firmId} variant="outline">Kanzlei #{firmId}</Badge>
                                    ))}
                                  </div>
                                </div>
                              )}
                              
                              {selectedRfp.step_data?.manualEmails && selectedRfp.step_data.manualEmails.filter((e: string) => e.trim()).length > 0 && (
                                <div>
                                  <div className="font-medium mb-2">Manuelle E-Mails:</div>
                                  <div className="space-y-1">
                                    {selectedRfp.step_data.manualEmails.filter((e: string) => e.trim()).map((email: string, index: number) => (
                                      <div key={index} className="text-sm p-2 bg-secondary rounded">
                                        {email}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {(!selectedRfp.step_data?.selectedFirms || selectedRfp.step_data.selectedFirms.length === 0) &&
                               (!selectedRfp.step_data?.manualEmails || selectedRfp.step_data.manualEmails.filter((e: string) => e.trim()).length === 0) && (
                                <p className="text-sm text-muted-foreground">Keine Empfänger ausgewählt</p>
                              )}
                            </CardContent>
                          </Card>
                        </TabsContent>

                        <TabsContent value="settings" className="space-y-4">
                          <Card>
                            <CardHeader>
                              <CardTitle className="text-base">Konfiguration</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <span className="font-medium">Konfliktprüfung:</span>
                                  <Badge variant={selectedRfp.step_data?.conflictCheck ? "default" : "outline"} className="ml-2">
                                    {selectedRfp.step_data?.conflictCheck ? "Aktiviert" : "Deaktiviert"}
                                  </Badge>
                                </div>
                                
                                <div>
                                  <span className="font-medium">Reverse Auction:</span>
                                  <Badge variant={selectedRfp.step_data?.auctionEnabled ? "default" : "outline"} className="ml-2">
                                    {selectedRfp.step_data?.auctionEnabled ? "Aktiviert" : "Deaktiviert"}
                                  </Badge>
                                </div>
                                
                                <div>
                                  <span className="font-medium">DEI-Modul:</span>
                                  <Badge variant={selectedRfp.step_data?.enableDEI ? "default" : "outline"} className="ml-2">
                                    {selectedRfp.step_data?.enableDEI ? "Aktiviert" : "Deaktiviert"}
                                  </Badge>
                                </div>
                                
                                <div>
                                  <span className="font-medium">Priorität:</span>
                                  <Badge variant="outline" className="ml-2">
                                    {selectedRfp.step_data?.tracking?.priority || "Medium"}
                                  </Badge>
                                </div>
                              </div>

                              {selectedRfp.step_data?.scorecard && selectedRfp.step_data.scorecard.length > 0 && (
                                <div className="mt-4">
                                  <div className="font-medium mb-2">Bewertungskriterien:</div>
                                  <div className="space-y-2">
                                    {selectedRfp.step_data.scorecard.map((criterion: any, index: number) => (
                                      <div key={index} className="flex items-center justify-between p-2 bg-secondary rounded">
                                        <span className="text-sm">{criterion.criterion}</span>
                                        <Badge variant="outline">{criterion.weight}%</Badge>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        </TabsContent>

                        {kanbanData && (
                          <TabsContent value="kanban" className="space-y-4">
                            <Card>
                              <CardHeader>
                                <CardTitle className="text-base flex items-center gap-2">
                                  <Kanban className="h-4 w-4" />
                                  Kanban Board - {kanbanData.name}
                                </CardTitle>
                                {kanbanData.description && (
                                  <p className="text-sm text-muted-foreground">{kanbanData.description}</p>
                                )}
                              </CardHeader>
                              <CardContent>
                                 {loadingKanban ? (
                                   <div className="text-center py-8">
                                     <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                                     <p className="text-sm text-muted-foreground mt-2">Lade Kanban Board...</p>
                                   </div>
                                  ) : kanbanData && kanbanData.phases && kanbanData.phases.phases && kanbanData.phases.phases.length > 0 ? (
                                    <div className="bg-gray-50 rounded-lg p-4">
                                      <KanbanBoard 
                                        phases={kanbanData.phases.phases.map((phase: any) => ({
                                          id: phase.id,
                                          name: phase.title,
                                          assumptions: phase.description || "",
                                          in_scope: [],
                                          out_scope: []
                                        }))}
                                        workItems={(kanbanData.phases.workPackages || []).map((wp: any) => ({
                                          id: wp.id,
                                          phase_id: wp.bucket_id,
                                          title: wp.title,
                                          desc: wp.description || "",
                                          fee_model: wp.fee_model || "Aufwand",
                                          status: "backlog",
                                          owner: "Nicht zugewiesen",
                                          due_date: new Date().toISOString()
                                        }))}
                                      />
                                    </div>
                                  ) : (
                                   <div className="text-center py-8">
                                     <Kanban className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                     <h3 className="text-lg font-medium text-foreground mb-2">
                                       Keine Phasen definiert
                                     </h3>
                                     <p className="text-muted-foreground">
                                       Dieses Template enthält noch keine konfigurierten Phasen.
                                     </p>
                                   </div>
                                 )}
                              </CardContent>
                            </Card>
                          </TabsContent>
                        )}
                      </Tabs>

                      {/* Action Buttons */}
                      <div className="flex justify-between pt-4">
                        <div className="flex gap-2">
                          <Button variant="outline" onClick={() => setDialogOpen(false)}>
                            Schließen
                          </Button>
                          {/* Delete button only for closed RFPs */}
                          {selectedRfp.status === "closed" && (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="destructive" size="sm">
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Löschen
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>RFP löschen</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Sind Sie sicher, dass Sie diesen RFP löschen möchten? 
                                    Diese Aktion kann nicht rückgängig gemacht werden.
                                    <br /><br />
                                    <strong>RFP:</strong> {selectedRfp.step_data?.summary?.title || selectedRfp.mandate?.title || "Unbenannter RFP"}
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Abbrechen</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={handleDeleteRFP}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    Löschen
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          )}
                        </div>
                        <div className="flex gap-2">
                          {/* Hidden Save button */}
                          {false && (
                            <Button 
                              variant="secondary"
                              onClick={handleSaveRFP}
                            >
                              Speichern
                            </Button>
                          )}
                          <Button 
                            variant="outline" 
                            onClick={() => handleExportRFP(selectedRfp)}
                          >
                            <Download className="h-4 w-4 mr-2" />
                            PDF Export
                          </Button>
                          <Button 
                            onClick={() => {
                              window.location.href = `/rfp?mandateId=${selectedRfp.mandate?.id}&rfpId=${selectedRfp.id}`;
                            }}
                          >
                            <FileText className="h-4 w-4 mr-2" />
                            Bearbeiten
                          </Button>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </DialogContent>
            </Dialog>

            {/* Work Package Drawer */}
            {selectedWorkPackage && (
              <WorkPackageDrawer
                open={workPackageDrawerOpen}
                onClose={() => {
                  setWorkPackageDrawerOpen(false);
                  setSelectedWorkPackage(null);
                }}
                phaseId={selectedWorkPackage.phase_id}
                workPackage={selectedWorkPackage}
                onSaved={handleWorkPackageSave}
                isTemplateMode={true}
                onTemplateSave={handleWorkPackageTemplateSave}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}