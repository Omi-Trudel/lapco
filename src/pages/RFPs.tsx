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
  status: "open" | "sent" | "pending" | "closed" | "ready_for_auction";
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
    conflicted_count: number;
  };
  rfp_invitations?: Array<{
    id: string;
    status: string;
    conflict_check_required: boolean;
    conflict_check_completed: boolean;
    conflict_check_data: any;
  }>;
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
      const { data: invitationData, error: invitationError } = await supabase
        .from("rfp_invitations")
        .select(`
          rfp_id, 
          status, 
          conflict_check_required, 
          conflict_check_completed, 
          conflict_check_data
        `)
        .in("rfp_id", rfpIds);

      if (invitationError) {
        console.error("Error loading invitation stats:", invitationError);
      }

      // Calculate invitation statistics with conflict info
      const statsMap = new Map();
      const invitationsByRfp = new Map();
      
      (invitationData || []).forEach(invitation => {
        const rfpId = invitation.rfp_id;
        
        // Track stats
        if (!statsMap.has(rfpId)) {
          statsMap.set(rfpId, { invited_count: 0, submitted_count: 0, conflicted_count: 0 });
        }
        const stats = statsMap.get(rfpId);
        stats.invited_count++;
        
        if (invitation.status === 'submitted') {
          stats.submitted_count++;
        }
        
        // Check for conflicts
        const isConflicted = invitation.status === 'conflict_identified' || 
          (invitation.conflict_check_required && 
           invitation.conflict_check_completed && 
           (invitation.conflict_check_data as any)?.hasConflictIdentified);
        
        if (isConflicted) {
          stats.conflicted_count++;
        }
        
        // Store full invitation data for RFP
        if (!invitationsByRfp.has(rfpId)) {
          invitationsByRfp.set(rfpId, []);
        }
        invitationsByRfp.get(rfpId).push(invitation);
      });

      const formattedRfps = (rfpsData || []).map(rfp => ({
        ...rfp,
        mandate: rfp.mandates ? {
          ...rfp.mandates,
          rfp_status: rfp.mandates.rfp_status as "pending" | "active" | null
        } : null,
        invitation_stats: statsMap.get(rfp.id) || { invited_count: 0, submitted_count: 0, conflicted_count: 0 },
        rfp_invitations: invitationsByRfp.get(rfp.id) || []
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
      closed: { label: "Geschlossen", variant: "outline" as const, color: "text-gray-600" },
      ready_for_auction: { label: "Auktionsbereit", variant: "default" as const, color: "text-emerald-600" }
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

  const handleStatusChange = async (rfpId: string, newStatus: "open" | "sent" | "pending" | "closed" | "ready_for_auction") => {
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

  const filteredRfps = rfps.filter(rfp => {
    const matchesSearch = rfp.mandate?.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         rfp.step_data?.summary?.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || rfp.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Categorize RFPs based on auction readiness and status
  const auctionReadyRfps = filteredRfps.filter(rfp => rfp.status === "ready_for_auction");
  const activeRfps = filteredRfps.filter(rfp => 
    (rfp.mandate?.rfp_status === "active" || rfp.status === "sent") && rfp.status !== "ready_for_auction"
  );
  const pendingRfps = filteredRfps.filter(rfp => 
    (rfp.mandate?.rfp_status === "pending" || rfp.mandate?.rfp_status === null) && 
    rfp.status === "open"
  );
  const archivedRfps = filteredRfps.filter(rfp => rfp.status === "closed");

  // Safety check for uncategorized RFPs (fallback)
  const uncategorizedRfps = filteredRfps.filter(rfp => 
    !auctionReadyRfps.includes(rfp) &&
    !activeRfps.includes(rfp) && 
    !pendingRfps.includes(rfp) && 
    !archivedRfps.includes(rfp)
  );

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
                <Badge variant="outline" className="bg-emerald-100 text-emerald-800">
                  {auctionReadyRfps.length} auktionsbereit
                </Badge>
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
                      <option value="ready_for_auction">Auktionsbereit</option>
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
            ) : auctionReadyRfps.length === 0 && activeRfps.length === 0 && pendingRfps.length === 0 && archivedRfps.length === 0 ? (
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
                {/* Uncategorized RFPs Warning */}
                {uncategorizedRfps.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="text-lg font-semibold text-orange-600">Nicht kategorisierte RFPs</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {uncategorizedRfps.map((rfp) => {
                        const statusConfig = getStatusBadge(rfp.status);
                        const completion = getCompletionPercentage(rfp.step_data, rfp.current_step);
                        const stepData = rfp.step_data || {};
                        
                        return (
                          <Card key={rfp.id} className="shadow-card hover:shadow-lg transition-shadow border-orange-200">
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
                              <div className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-muted-foreground">Fortschritt</span>
                                  <span className="font-medium">{completion}%</span>
                                </div>
                                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-primary transition-all duration-300 ease-out"
                                    style={{ width: `${completion}%` }}
                                  />
                                </div>
                              </div>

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

                              <div className="flex items-center gap-2">
                                <Button
                                  onClick={() => handleViewRFP(rfp)}
                                  variant="outline"
                                  size="sm"
                                  className="flex-1"
                                >
                                  <Eye className="h-4 w-4 mr-2" />
                                  Anzeigen
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Auction Ready RFPs */}
                {auctionReadyRfps.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="text-lg font-semibold text-emerald-600 flex items-center gap-2">
                      <Target className="h-5 w-5" />
                      Auktionsbereit ({auctionReadyRfps.length})
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {auctionReadyRfps.map((rfp) => {
                        const statusConfig = getStatusBadge(rfp.status);
                        const completion = getCompletionPercentage(rfp.step_data, rfp.current_step);
                        const stepData = rfp.step_data || {};
                        const stats = rfp.invitation_stats || { invited_count: 0, submitted_count: 0, conflicted_count: 0 };
                        
                        return (
                          <Card key={rfp.id} className="shadow-card hover:shadow-lg transition-shadow border-emerald-200">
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
                                <Badge variant={statusConfig.variant} className="bg-emerald-100 text-emerald-800">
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
                                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-emerald-500 transition-all duration-300 ease-out"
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

                              {/* Invitation Stats */}
                              <div className="bg-emerald-50 p-3 rounded-lg">
                                <div className="flex items-center justify-between text-xs mb-2">
                                  <div className="flex items-center gap-1 text-muted-foreground">
                                    <Users className="h-3 w-3" />
                                    <span>{stats.invited_count} eingeladen</span>
                                  </div>
                                  <div className="flex items-center gap-1 text-emerald-600">
                                    <CheckCircle className="h-3 w-3" />
                                    <span>{stats.submitted_count} eingereicht</span>
                                  </div>
                                </div>
                                {stats.conflicted_count > 0 && (
                                  <div className="text-xs text-orange-600">
                                    {stats.conflicted_count} Konflikt{stats.conflicted_count !== 1 ? 'e' : ''}
                                  </div>
                                )}
                              </div>

                              {/* Actions */}
                              <div className="flex items-center justify-between pt-2">
                                <div className="flex items-center gap-2">
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => window.location.href = `/auctions`}
                                    className="bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                                  >
                                    <Target className="h-4 w-4 mr-1" />
                                    Auktion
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

                              <div className="flex items-center gap-2 text-xs text-emerald-600">
                                <CheckCircle className="h-3 w-3" />
                                <span>Bereit für Reverse Auction</span>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                    <Separator />
                  </div>
                )}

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
                                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-primary transition-all duration-300 ease-out"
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

                              {/* Invitation Stats */}
                              {rfp.invitation_stats && (
                                <div className="flex items-center justify-between text-xs">
                                  <div className="flex items-center gap-1 text-muted-foreground">
                                    <Users className="h-3 w-3" />
                                    <span>{rfp.invitation_stats.invited_count} eingeladen</span>
                                  </div>
                                  <div className="flex items-center gap-1 text-accent">
                                    <Target className="h-3 w-3" />
                                    <span>{rfp.invitation_stats.submitted_count} eingereicht</span>
                                  </div>
                                </div>
                              )}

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

                                <div className="flex items-center gap-1">
                                  {rfp.status === "sent" && (
                                    <Button 
                                      variant="outline" 
                                      size="sm"
                                      onClick={() => window.location.href = `/proposals?rfpId=${rfp.id}`}
                                    >
                                      <Download className="h-4 w-4" />
                                    </Button>
                                  )}
                                </div>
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
                                    Edit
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
                                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-muted transition-all duration-300 ease-out"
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
              </>
            )}

            {/* RFP Detail Dialog */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>RFP Details</DialogTitle>
                </DialogHeader>
                
                {selectedRfp && (
                  <div className="space-y-6">
                    {/* Overview */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <h3 className="font-semibold">Titel</h3>
                        <p className="text-sm text-muted-foreground">
                          {selectedRfp.step_data?.summary?.title || selectedRfp.mandate?.title || "Unbenannt"}
                        </p>
                      </div>
                      
                      <div className="space-y-2">
                        <h3 className="font-semibold">Status</h3>
                        <Badge variant={getStatusBadge(selectedRfp.status).variant}>
                          {getStatusBadge(selectedRfp.status).label}
                        </Badge>
                      </div>
                      
                      <div className="space-y-2">
                        <h3 className="font-semibold">Erstellt am</h3>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(selectedRfp.created_at)}
                        </p>
                      </div>
                      
                      <div className="space-y-2">
                        <h3 className="font-semibold">Fortschritt</h3>
                        <p className="text-sm text-muted-foreground">
                          {getCompletionPercentage(selectedRfp.step_data, selectedRfp.current_step)}% abgeschlossen
                        </p>
                      </div>
                    </div>

                    {/* Kanban Section */}
                    {loadingKanban ? (
                      <div className="text-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                        <p className="text-sm text-muted-foreground mt-2">Lade Kanban-Daten...</p>
                      </div>
                    ) : kanbanData ? (
                      <div className="space-y-4">
                        <h3 className="font-semibold">Kanban Board</h3>
                        <div className="border rounded-lg p-4">
                          <KanbanBoard
                            phases={Array.isArray(kanbanData?.phases) ? kanbanData.phases : []}
                            workItems={Array.isArray(kanbanData?.workItems) ? kanbanData.workItems : []}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-8 bg-muted rounded-lg">
                        <Kanban className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">
                          Keine Kanban-Daten für dieses Mandat verfügbar
                        </p>
                      </div>
                    )}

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
                        <Button 
                          variant="outline"
                          onClick={() => window.location.href = `/rfp?rfpId=${selectedRfp.id}&step=${selectedRfp.current_step}`}
                        >
                          <FileText className="h-4 w-4 mr-2" />
                          RFP bearbeiten
                        </Button>
                        {selectedRfp.status === "sent" && (
                          <Button 
                            variant="default"
                            onClick={() => window.location.href = `/proposals?rfpId=${selectedRfp.id}`}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            Angebote anzeigen
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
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
                onSaved={() => {
                  setWorkPackageDrawerOpen(false);
                  setSelectedWorkPackage(null);
                  toast({
                    title: "Arbeitspaket gespeichert",
                    description: "Die Änderungen wurden erfolgreich gespeichert.",
                  });
                }}
                isTemplateMode={true}
                onTemplateSave={() => {
                  setWorkPackageDrawerOpen(false);
                  setSelectedWorkPackage(null);
                  toast({
                    title: "Arbeitspaket Template gespeichert",
                    description: "Die Änderungen wurden erfolgreich gespeichert.",
                  });
                }}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}