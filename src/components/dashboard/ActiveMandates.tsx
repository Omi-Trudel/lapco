import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/components/ui/use-toast";
import { 
  ExternalLink, 
  Archive, 
  Trash2, 
  User, 
  Briefcase,
  FolderKanban,
  MoreHorizontal
} from "lucide-react";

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
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [mandates, setMandates] = useState<Mandate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMandates = async () => {
      if (!user) return;
      
      try {
        setLoading(true);
        // Load mandates without join to avoid foreign key issues
        const { data: mandatesData, error } = await supabase
          .from("mandates")
          .select("*")
          .eq("owner_id", user.id)
          .eq("status", "active")
          .order("created_at", { ascending: false })
          .limit(4); // Show only 4 most recent for dashboard

        if (error) throw error;

        // Load owner display names separately to avoid join issues
        const mandatesWithOwners = await Promise.all(
          (mandatesData || []).map(async (mandate) => {
            const { data: profile } = await supabase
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
      } finally {
        setLoading(false);
      }
    };

    loadMandates();
  }, [user?.id]);

  const updateStatus = async (id: string, status: Mandate["status"]) => {
    const { error } = await supabase.from("mandates").update({ status }).eq("id", id);
    if (error) {
      toast({ title: "Aktualisierung fehlgeschlagen", description: error.message, variant: "destructive" });
      return;
    }
    // Reload mandates after status update
    window.location.reload();
  };

  if (loading) {
    return (
      <Card className="shadow-card">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-legal-gray">Aktive Mandate</CardTitle>
          <Button variant="ghost" size="icon">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent className="p-6 text-center text-muted-foreground">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
          Laden...
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-legal-gray">Aktive Mandate</CardTitle>
        <Button variant="ghost" size="icon">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mandates.map((mandate) => (
            <div key={mandate.id} className="p-3 rounded-lg border hover:bg-secondary/30 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-legal-gray">{mandate.title}</h4>
                <Badge variant="outline">Aktiv</Badge>
              </div>
              {mandate.description && (
                <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{mandate.description}</p>
              )}
              
              {/* Owner and Matter Type fields */}
              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                <div className="flex items-center gap-1">
                  <User className="h-3 w-3" />
                  <span>Owner: {mandate.owner?.display_name || 'Unknown'}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Briefcase className="h-3 w-3" />
                  <span>Type: {getMatterType(mandate.title)}</span>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button size="sm" onClick={() => navigate(`/mandates/${mandate.id}`)}>
                  <ExternalLink className="h-4 w-4 mr-1" /> Öffnen
                </Button>
                <Button size="sm" variant="secondary" onClick={() => updateStatus(mandate.id, "archived")}> 
                  <Archive className="h-4 w-4 mr-1" /> Archivieren
                </Button>
              </div>
            </div>
          ))}
          
          {mandates.length === 0 && (
            <div className="text-center text-muted-foreground py-4">
              <FolderKanban className="h-6 w-6 mx-auto mb-2" />
              Noch keine aktiven Mandate.
            </div>
          )}
        </div>
        
        <Button variant="ghost" className="w-full mt-4" onClick={() => navigate('/mandates')}>
          Alle Mandate anzeigen
        </Button>
      </CardContent>
    </Card>
  );
}