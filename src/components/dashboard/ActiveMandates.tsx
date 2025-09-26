import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { ExternalLink, Archive, Trash2, User, Briefcase, FolderKanban, MoreHorizontal } from "lucide-react";
import { BidsSubmittedCards } from "@/components/shared/BidsSubmittedCards";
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
      <CardContent>
        {mandates.length === 0 ? (
          <div className="text-center text-muted-foreground py-12">
            <FolderKanban className="h-6 w-6 mx-auto mb-2" />
            <p>Noch keine aktiven Mandate.</p>
            <Button variant="ghost" className="mt-4" onClick={() => navigate('/mandates')}>
              Alle Mandate anzeigen
            </Button>
          </div>
        ) : (
          <>
            <BidsSubmittedCards
              items={mandates.map(mandate => ({
                id: mandate.id,
                status: "ready_for_auction" as const,
                step_data: { summary: { title: mandate.title } },
                current_step: 6,
                created_at: mandate.created_at,
                mandate: {
                  id: mandate.id,
                  title: mandate.title,
                  description: mandate.description,
                  matter_type: mandate.matter_type || getMatterType(mandate.title)
                },
                invitation_stats: {
                  invited_count: 3, // Mock data - replace with real stats
                  submitted_count: 2, // Mock data - replace with real stats  
                  conflicted_count: 0 // Mock data - replace with real stats
                }
              }))}
              title="Proposals submitted"
              onViewItem={(item) => navigate(`/mandates/${item.id}`)}
              onAuctionClick={() => navigate('/auctions')}
              showSeparator={false}
            />
            <div className="mt-6 pt-4 border-t">
              <Button variant="ghost" className="w-full" onClick={() => navigate('/mandates')}>
                Alle Mandate anzeigen
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>;
}