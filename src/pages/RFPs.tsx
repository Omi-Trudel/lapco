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
  Euro,
  Users,
  Target,
  X,
  Trash2,
  Kanban
} from "lucide-react";
import { format } from "date-fns";
import { de, enUS } from "date-fns/locale";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { KanbanBoard } from "@/components/ma-template/KanbanBoard";
import { UniversalWorkPackageDrawer } from "@/components/shared/UniversalWorkPackageDrawer";
import { BidsSubmittedCards } from "@/components/shared/BidsSubmittedCards";
import { useTranslation } from "react-i18next";

interface RFP {
  id: string;
  status: "open" | "sent" | "pending" | "closed" | "ready_for_auction" | "awarded";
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
  const { t, i18n } = useTranslation(['rfp', 'common']);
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
          mandates!rfps_mandate_id_fkey (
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
        title: t('common:error'),
        description: t('rfp:errorLoading'),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      open: { label: t('rfp:statusOpen'), variant: "outline" as const, color: "text-orange-600" },
      sent: { label: t('rfp:statusSent'), variant: "default" as const, color: "text-green-600" },
      pending: { label: t('rfp:statusPending'), variant: "secondary" as const, color: "text-blue-600" },
      closed: { label: t('rfp:statusClosed'), variant: "outline" as const, color: "text-gray-600" },
      ready_for_auction: { label: t('rfp:statusAuctionReady'), variant: "default" as const, color: "text-emerald-600" }
    };
    
    return statusConfig[status as keyof typeof statusConfig] || statusConfig.open;
  };

  const getCompletionPercentage = (stepData: any, currentStep: number) => {
    const totalSteps = 6;
    return Math.round((currentStep / totalSteps) * 100);
  };

  const formatDate = (dateString: string) => {
    const locale = i18n.language === 'de' ? de : enUS;
    return format(new Date(dateString), "dd.MM.yyyy", { locale });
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

      setRfps(prev => prev.map(rfp => 
        rfp.id === rfpId ? { ...rfp, status: newStatus } : rfp
      ));

      if (selectedRfp?.id === rfpId) {
        setSelectedRfp(prev => prev ? { ...prev, status: newStatus } : null);
      }

      toast({
        title: t('common:statusUpdatedSuccess'),
        description: t('common:statusChangedTo', { status: getStatusBadge(newStatus).label }),
      });
      
      await loadRFPs();
      
    } catch (error) {
      console.error("Error updating status:", error);
      toast({
        title: t('common:error'),
        description: t('common:errorUpdatingStatus'),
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

      setRfps(prev => prev.filter(rfp => rfp.id !== selectedRfp.id));
      
      setDialogOpen(false);
      setSelectedRfp(null);

      toast({
        title: t('common:rfpDeleted'),
        description: t('common:rfpDeletedDesc'),
      });
    } catch (error) {
      console.error("Error deleting RFP:", error);
      toast({
        title: t('common:error'),
        description: t('common:errorDeletingRfp'),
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

  const auctionReadyRfps = filteredRfps.filter(rfp => rfp.status === "ready_for_auction");
  const activeRfps = filteredRfps.filter(rfp => 
    (rfp.mandate?.rfp_status === "active" || rfp.status === "sent") && rfp.status !== "ready_for_auction"
  );
  const pendingRfps = filteredRfps.filter(rfp => 
    (rfp.mandate?.rfp_status === "pending" || rfp.mandate?.rfp_status === null) && 
    rfp.status === "open"
  );
  const archivedRfps = filteredRfps.filter(rfp => rfp.status === "closed");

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
                <h1 className="text-2xl font-bold text-foreground">{t('rfp:title')}</h1>
                <p className="text-muted-foreground">
                  {t('rfp:subtitle')}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <Badge variant="outline" className="bg-emerald-100 text-emerald-800">
                  {auctionReadyRfps.length} {t('rfp:auctionReady')}
                </Badge>
                <Badge variant="outline" className="bg-accent text-accent-foreground">
                  {activeRfps.length} {t('rfp:active')}
                </Badge>
                <Badge variant="outline" className="bg-yellow-100 text-yellow-800">
                  {pendingRfps.length} {t('rfp:pending')}
                </Badge>
                <Badge variant="outline">
                  {rfps.length} {t('rfp:total')}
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
                      placeholder={t('rfp:searchPlaceholder')}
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
                      <option value="all">{t('rfp:allStatus')}</option>
                      <option value="ready_for_auction">{t('rfp:statusAuctionReady')}</option>
                      <option value="open">{t('rfp:statusOpen')}</option>
                      <option value="sent">{t('rfp:statusSent')}</option>
                      <option value="pending">{t('rfp:statusPending')}</option>
                      <option value="closed">{t('rfp:statusClosed')}</option>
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
                    {t('common:noRfpsFound')}
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    {searchTerm || statusFilter !== "all" 
                      ? t('common:noRfpsFilter')
                      : t('common:noRfpsCreated')}
                  </p>
                  <Button onClick={() => window.location.href = "/rfp"}>
                    <FileText className="h-4 w-4 mr-2" />
                    {t('common:createNewRfp')}
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Uncategorized RFPs Warning */}
                {uncategorizedRfps.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="text-lg font-semibold text-orange-600">{t('common:uncategorizedRfps')}</h2>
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
                                    {stepData.summary?.title || rfp.mandate?.title || t('common:untitledRfp')}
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
                                  <span className="text-muted-foreground">{t('common:progress')}</span>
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
                                  <span>{rfp.mandate?.matter_type || t('common:unknown')}</span>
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
                                  {t('common:view')}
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
                  <BidsSubmittedCards
                    items={auctionReadyRfps}
                    onViewItem={handleViewRFP}
                    onAuctionClick={() => window.location.href = '/auctions'}
                  />
                )}

                {/* Active RFPs */}
                {activeRfps.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="text-lg font-semibold text-foreground">{t('common:activeRfps')}</h2>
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
                                    {stepData.summary?.title || rfp.mandate?.title || t('common:untitledRfp')}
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
                                  <span className="text-muted-foreground">{t('common:progress')}</span>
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
                                  <span>{rfp.mandate?.matter_type || t('common:unknown')}</span>
                                </div>
                              </div>

                              {/* Invitation Stats */}
                              {rfp.invitation_stats && (
                                <div className="flex items-center justify-between text-xs">
                                  <div className="flex items-center gap-1 text-muted-foreground">
                                    <Users className="h-3 w-3" />
                                    <span>{rfp.invitation_stats.invited_count} {t('common:invited')}</span>
                                  </div>
                                  <div className="flex items-center gap-1 text-accent">
                                    <Target className="h-3 w-3" />
                                    <span>{rfp.invitation_stats.submitted_count} {t('common:submitted')}</span>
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
                                  <span>{t('common:rfpSentSuccessfully')}</span>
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
                                    {stepData.summary?.title || rfp.mandate?.title || t('common:untitledRfp')}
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
                                  <span className="text-muted-foreground">{t('common:progress')}</span>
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
                                  <span>{rfp.mandate?.matter_type || t('common:unknown')}</span>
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
                                    {t('common:edit')}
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
                                    {stepData.summary?.title || rfp.mandate?.title || t('common:untitledRfp')}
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
                                  <span className="text-muted-foreground">{t('common:progress')}</span>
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
                                  <span>{rfp.mandate?.matter_type || t('common:unknown')}</span>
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
                  <DialogTitle>RFP {t('common:details')}</DialogTitle>
                </DialogHeader>
                
                {selectedRfp && (
                  <div className="space-y-6">
                    {/* Overview */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <h3 className="font-semibold">{t('common:title_label')}</h3>
                        <p className="text-sm text-muted-foreground">
                          {selectedRfp.step_data?.summary?.title || selectedRfp.mandate?.title || t('common:untitled')}
                        </p>
                      </div>
                      
                      <div className="space-y-2">
                        <h3 className="font-semibold">{t('common:status')}</h3>
                        <Badge variant={getStatusBadge(selectedRfp.status).variant}>
                          {getStatusBadge(selectedRfp.status).label}
                        </Badge>
                      </div>
                      
                      <div className="space-y-2">
                        <h3 className="font-semibold">{t('common:createdAt')}</h3>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(selectedRfp.created_at)}
                        </p>
                      </div>
                      
                      <div className="space-y-2">
                        <h3 className="font-semibold">{t('common:progress')}</h3>
                        <p className="text-sm text-muted-foreground">
                          {t('common:completedPercent', { percent: getCompletionPercentage(selectedRfp.step_data, selectedRfp.current_step) })}
                        </p>
                      </div>
                    </div>

                    {/* Kanban Section */}
                    {loadingKanban ? (
                      <div className="text-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                        <p className="text-sm text-muted-foreground mt-2">{t('common:loadingKanban')}</p>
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
                          {t('common:noKanbanData')}
                        </p>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex justify-between pt-4">
                      <div className="flex gap-2">
                        <Button variant="outline" onClick={() => setDialogOpen(false)}>
                          {t('common:close')}
                        </Button>
                        {/* Delete button only for closed RFPs */}
                        {selectedRfp.status === "closed" && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="destructive" size="sm">
                                <Trash2 className="h-4 w-4 mr-2" />
                                {t('common:delete')}
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>{t('common:deleteRfp')}</AlertDialogTitle>
                                <AlertDialogDescription>
                                  {t('common:deleteRfpConfirm')}
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>{t('common:cancel')}</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={handleDeleteRFP}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  {t('common:delete')}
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
                          {t('common:rfpEdit')}
                        </Button>
                        {selectedRfp.status === "sent" && (
                          <Button 
                            variant="default"
                            onClick={() => window.location.href = `/proposals?rfpId=${selectedRfp.id}`}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            {t('common:viewProposals')}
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
              <UniversalWorkPackageDrawer
                open={workPackageDrawerOpen}
                onClose={() => {
                  setWorkPackageDrawerOpen(false);
                  setSelectedWorkPackage(null);
                }}
                workPackage={selectedWorkPackage}
                mode="template"
                onSave={() => {
                  setWorkPackageDrawerOpen(false);
                  setSelectedWorkPackage(null);
                  toast({
                    title: t('common:workPackageSaved'),
                    description: t('common:workPackageSavedDesc'),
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
