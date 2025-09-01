import { useState, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  FileText, 
  Calendar, 
  Building2, 
  Eye, 
  Download,
  Search,
  Filter,
  Mail,
  Clock,
  CheckCircle,
  Send
} from "lucide-react";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface RFP {
  id: string;
  status: string;
  step_data: any;
  current_step: number;
  created_at: string;
  updated_at: string;
  mandate: {
    id: string;
    title: string;
    description: string;
    matter_type: string;
  } | null;
}

export default function RFPs() {
  const [rfps, setRfps] = useState<RFP[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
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
            matter_type
          )
        `)
        .eq("user_id", user?.id)
        .order("updated_at", { ascending: false });

      if (error) throw error;

      const formattedRfps = (rfpsData || []).map(rfp => ({
        ...rfp,
        mandate: rfp.mandates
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

  const handleViewRFP = (rfpId: string, mandateId: string) => {
    window.location.href = `/rfp?mandateId=${mandateId}&rfpId=${rfpId}`;
  };

  const handleExportRFP = (rfp: RFP) => {
    toast({
      title: "Export wird vorbereitet",
      description: "RFP wird als PDF exportiert...",
    });
    // TODO: Implement PDF export functionality
  };

  const filteredRfps = rfps.filter(rfp => {
    const matchesSearch = rfp.mandate?.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         rfp.step_data?.summary?.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || rfp.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const sentRfps = rfps.filter(rfp => rfp.status === "sent");

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="space-y-6">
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
                  {sentRfps.length} versendet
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
            ) : filteredRfps.length === 0 ? (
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredRfps.map((rfp) => {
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

                          {stepData.selectedFirms?.length > 0 && (
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Mail className="h-4 w-4" />
                              <span>{stepData.selectedFirms.length} Kanzlei(en) ausgewählt</span>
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
                            onClick={() => handleViewRFP(rfp.id, rfp.mandate?.id || "")}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            Anzeigen
                          </Button>
                          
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
            )}
          </div>
        </main>
      </div>
    </div>
  );
}