import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Eye, Users, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import { AnbieterSubmissionViewer } from "./AnbieterSubmissionViewer";

interface RFPInvitation {
  id: string;
  status: string;
  access_token: string;
  invited_at: string;
  conflict_check_required: boolean;
  conflict_check_completed: boolean;
  einreichungsfrist?: string;
  anbieter: {
    id: string;
    name: string;
    logo_url?: string;
  };
}

interface RFPResponsesTabProps {
  rfpId: string;
}

export function RFPResponsesTab({ rfpId }: RFPResponsesTabProps) {
  const [invitations, setInvitations] = useState<RFPInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvitation, setSelectedInvitation] = useState<RFPInvitation | null>(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadInvitations();
  }, [rfpId]);

  const loadInvitations = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('rfp_invitations')
        .select(`
          id,
          status,
          access_token,
          invited_at,
          conflict_check_required,
          conflict_check_completed,
          einreichungsfrist,
          anbieter (
            id,
            name,
            logo_url
          )
        `)
        .eq('rfp_id', rfpId)
        .order('invited_at', { ascending: false });

      if (error) throw error;

      setInvitations(data || []);
    } catch (error) {
      console.error("Error loading invitations:", error);
      toast({
        title: "Fehler",
        description: "Fehler beim Laden der Einladungen",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (invitation: RFPInvitation) => {
    if (invitation.status === 'submitted') {
      return { 
        label: "Eingereicht", 
        variant: "default" as const, 
        icon: CheckCircle,
        color: "text-green-600" 
      };
    }
    
    if (invitation.status === 'accessed') {
      return { 
        label: "In Bearbeitung", 
        variant: "secondary" as const, 
        icon: Clock,
        color: "text-blue-600" 
      };
    }
    
    if (invitation.conflict_check_required && !invitation.conflict_check_completed) {
      return { 
        label: "Konfliktprüfung ausstehend", 
        variant: "outline" as const, 
        icon: AlertCircle,
        color: "text-orange-600" 
      };
    }
    
    return { 
      label: "Ausstehend", 
      variant: "outline" as const, 
      icon: Clock,
      color: "text-gray-600" 
    };
  };

  const handleViewResponse = (invitation: RFPInvitation) => {
    setSelectedInvitation(invitation);
    setViewerOpen(true);
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "dd.MM.yyyy HH:mm", { locale: de });
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-4 bg-muted rounded w-3/4 mb-4"></div>
              <div className="h-3 bg-muted rounded w-1/2 mb-2"></div>
              <div className="h-3 bg-muted rounded w-2/3"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (invitations.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">
            Keine Einladungen versendet
          </h3>
          <p className="text-muted-foreground">
            Für diesen RFP wurden noch keine Einladungen an Anbieter versendet.
          </p>
        </CardContent>
      </Card>
    );
  }

  const submittedCount = invitations.filter(inv => inv.status === 'submitted').length;
  const accessedCount = invitations.filter(inv => inv.status === 'accessed').length;
  const pendingCount = invitations.filter(inv => inv.status === 'pending').length;

  return (
    <div className="space-y-6">
      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Gesamt eingeladen</p>
                <p className="text-2xl font-bold">{invitations.length}</p>
              </div>
              <Users className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Eingereicht</p>
                <p className="text-2xl font-bold text-green-600">{submittedCount}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In Bearbeitung</p>
                <p className="text-2xl font-bold text-blue-600">{accessedCount}</p>
              </div>
              <Clock className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Ausstehend</p>
                <p className="text-2xl font-bold text-gray-600">{pendingCount}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-gray-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Separator />

      {/* Invitations List */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Eingeladene Anbieter</h3>
        
        <div className="space-y-3">
          {invitations.map((invitation) => {
            const statusConfig = getStatusBadge(invitation);
            const StatusIcon = statusConfig.icon;
            
            return (
              <Card key={invitation.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center">
                        {invitation.anbieter.logo_url ? (
                          <img 
                            src={invitation.anbieter.logo_url} 
                            alt={invitation.anbieter.name}
                            className="w-8 h-8 object-contain"
                          />
                        ) : (
                          <span className="text-lg font-semibold text-muted-foreground">
                            {invitation.anbieter.name.charAt(0)}
                          </span>
                        )}
                      </div>
                      
                      <div className="space-y-1">
                        <h4 className="font-medium text-foreground">
                          {invitation.anbieter.name}
                        </h4>
                        <div className="flex items-center gap-2">
                          <StatusIcon className={`h-4 w-4 ${statusConfig.color}`} />
                          <Badge variant={statusConfig.variant}>
                            {statusConfig.label}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Eingeladen: {formatDate(invitation.invited_at)}
                          {invitation.einreichungsfrist && (
                            <span className="ml-2">
                              • Frist: {formatDate(invitation.einreichungsfrist)}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {invitation.status === 'submitted' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewResponse(invitation)}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          Angebot ansehen
                        </Button>
                      )}
                      
                      {invitation.status === 'accessed' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewResponse(invitation)}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          Entwurf ansehen
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Anbieter Submission Viewer */}
      {selectedInvitation && (
        <AnbieterSubmissionViewer
          open={viewerOpen}
          onClose={() => {
            setViewerOpen(false);
            setSelectedInvitation(null);
          }}
          invitation={selectedInvitation}
          rfpId={rfpId}
        />
      )}
    </div>
  );
}