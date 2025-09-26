import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { ExternalLink, Archive, Trash2, User, Briefcase, FolderKanban, MoreHorizontal, Eye } from "lucide-react";
import type { Mandate } from '@/types';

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
export function ActiveMandates() {
  const {
    user
  } = useAuth();
  const navigate = useNavigate();
  const {
    toast
  } = useToast();
  const [mandates, setMandates] = useState<Mandate[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const loadMandates = async () => {
      if (!user) return;
      try {
        setLoading(true);
        // Load mandates including matter_type
        const {
          data: mandatesData,
          error
        } = await supabase.from("mandates").select("*, matter_type").eq("owner_id", user.id).eq("status", "rfpd").order("created_at", {
          ascending: false
        }).limit(4); // Show only 4 most recent for dashboard

        if (error) throw error;

        // Load owner display names separately to avoid join issues
        const mandatesWithOwners = await Promise.all((mandatesData || []).map(async mandate => {
          const {
            data: profile
          } = await supabase.from("profiles").select("display_name").eq("user_id", mandate.owner_id).single();
          return {
            ...mandate,
            rfp_status: mandate.rfp_status as "pending" | "active" | null,
            owner: {
              display_name: profile?.display_name || "Unknown"
            }
          };
        }));
        setMandates(mandatesWithOwners);
      } catch (error: any) {
        console.error("Error loading mandates:", error);
        toast({
          title: "Laden fehlgeschlagen",
          description: error.message,
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };
    loadMandates();
  }, [user?.id]);
  const updateStatus = async (id: string, status: Mandate["status"]) => {
    const {
      error
    } = await supabase.from("mandates").update({
      status
    }).eq("id", id);
    if (error) {
      toast({
        title: "Aktualisierung fehlgeschlagen",
        description: error.message,
        variant: "destructive"
      });
      return;
    }
    // Reload mandates after status update
    window.location.reload();
  };
  if (loading) {
    return <Card className="shadow-card">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-legal-gray">RFP'd Mandate</CardTitle>
          <Button variant="ghost" size="icon">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent className="p-6 text-center text-muted-foreground">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
          Laden...
        </CardContent>
      </Card>;
  }
  return <Card className="shadow-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-legal-gray">Proposals submitted</CardTitle>
        <Button variant="ghost" size="icon">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {mandates.map(mandate => (
          <div key={mandate.id} className="p-3 rounded-lg border hover:bg-secondary/30 transition-colors space-y-4">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <h4 className="text-lg font-medium text-legal-gray line-clamp-2">
                  {mandate.title}
                </h4>
                {mandate.description && (
                  <p className="text-sm text-muted-foreground">
                    {mandate.description}
                  </p>
                )}
              </div>
              <Badge variant="outline">RFP'd</Badge>
            </div>

            {/* Metadata */}
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <User className="h-3 w-3" />
                <span>{mandate.owner?.display_name || 'Unknown'}</span>
              </div>
              <div className="flex items-center gap-1">
                <Briefcase className="h-3 w-3" />
                <span>{mandate.matter_type || getMatterType(mandate.title)}</span>
              </div>
            </div>

            {/* Invitation Stats - matching RFPs page structure */}
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1 text-muted-foreground">
                <User className="h-3 w-3" />
                <span>5 eingeladen</span>
              </div>
              <div className="flex items-center gap-1 text-accent">
                <ExternalLink className="h-3 w-3" />
                <span>3 eingereicht</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => navigate(`/mandates/${mandate.id}`)}
                >
                  <ExternalLink className="h-4 w-4 mr-1" />
                  Öffnen
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => navigate('/proposals')}
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex items-center gap-1">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => navigate('/proposals')}
                >
                  Angebotsvergleich
                </Button>
              </div>
            </div>
          </div>
        ))}
        
        {mandates.length === 0 && (
          <div className="text-center text-muted-foreground py-4">
            <FolderKanban className="h-6 w-6 mx-auto mb-2" />
            Noch keine aktiven Mandate.
          </div>
        )}
        
        <Button variant="ghost" className="w-full mt-4" onClick={() => navigate('/mandates')}>
          Alle Mandate anzeigen
        </Button>
      </CardContent>
    </Card>;
}