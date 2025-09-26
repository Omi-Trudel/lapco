import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RFPCard } from "@/components/rfp/RFPCard";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { MoreHorizontal, FolderKanban } from "lucide-react";
import type { Mandate } from '@/types';

interface EnhancedMandate extends Mandate {
  invitation_stats?: {
    invited_count: number;
    submitted_count: number;
    conflicted_count: number;
  };
  rfp_data?: {
    id: string;
    status: string;
    step_data: any;
    current_step: number;
    created_at: string;
  };
  owner_name?: string;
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
  const {
    user
  } = useAuth();
  const navigate = useNavigate();
  const {
    toast
  } = useToast();
  const [mandates, setMandates] = useState<EnhancedMandate[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const loadMandates = async () => {
      if (!user) return;
      try {
        setLoading(true);
        
        // Load mandates with RFPs that have been submitted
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
              rfp_status,
              owner_id,
              created_at
            )
          `)
          .eq("mandates.owner_id", user.id)
          .eq("status", "sent")
          .order("updated_at", { ascending: false })
          .limit(4);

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

        // Calculate invitation statistics
        const statsMap = new Map();
        (invitationData || []).forEach(invitation => {
          const rfpId = invitation.rfp_id;
          
          if (!statsMap.has(rfpId)) {
            statsMap.set(rfpId, { invited_count: 0, submitted_count: 0, conflicted_count: 0 });
          }
          const stats = statsMap.get(rfpId);
          stats.invited_count++;
          
          if (invitation.status === 'submitted') {
            stats.submitted_count++;
          }
          
          const isConflicted = invitation.status === 'conflict_identified' || 
            (invitation.conflict_check_required && 
             invitation.conflict_check_completed && 
             (invitation.conflict_check_data as any)?.hasConflictIdentified);
          
          if (isConflicted) {
            stats.conflicted_count++;
          }
        });

        // Transform RFPs with mandates into mandate format
        const transformedMandates = await Promise.all((rfpsData || []).map(async rfp => {
          const { data: profile } = await supabase
            .from("profiles")
            .select("display_name")
            .eq("user_id", rfp.mandates.owner_id)
            .single();

          return {
            id: rfp.mandates.id,
            title: rfp.mandates.title,
            description: rfp.mandates.description,
            matter_type: rfp.mandates.matter_type,
            owner_id: rfp.mandates.owner_id,
            created_at: rfp.mandates.created_at,
            status: "rfpd" as const,
            rfp_status: rfp.mandates.rfp_status as "pending" | "active" | null,
            owner: {
              display_name: profile?.display_name || "Unknown"
            },
            owner_name: profile?.display_name || "Unknown",
            invitation_stats: statsMap.get(rfp.id) || { invited_count: 0, submitted_count: 0, conflicted_count: 0 },
            rfp_data: {
              id: rfp.id,
              status: rfp.status,
              step_data: rfp.step_data,
              current_step: rfp.current_step,
              created_at: rfp.created_at
            }
          };
        }));

        setMandates(transformedMandates);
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
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mandates.length === 0 ? (
            <div className="col-span-full text-center text-muted-foreground py-8">
              <FolderKanban className="h-6 w-6 mx-auto mb-2" />
              <p>Keine aktiven Mandate mit eingereichten Vorschlägen gefunden.</p>
            </div>
          ) : (
            mandates.map((mandate) => {
              // Transform mandate data to match RFP structure
              const rfpData = {
                id: mandate.rfp_data?.id || mandate.id,
                status: "ready_for_auction" as const,
                step_data: mandate.rfp_data?.step_data || { summary: { title: mandate.title } },
                current_step: mandate.rfp_data?.current_step || 6,
                created_at: mandate.rfp_data?.created_at || mandate.created_at,
                mandate: {
                  id: mandate.id,
                  title: mandate.title,
                  description: mandate.description,
                  matter_type: mandate.matter_type || getMatterType(mandate.title)
                },
                invitation_stats: mandate.invitation_stats
              };

              return (
                <RFPCard 
                  key={mandate.id}
                  rfp={rfpData}
                  variant="auction-ready"
                  onViewRFP={() => navigate(`/proposals?mandateId=${mandate.id}`)}
                />
              );
            })
          )}
        </div>
        
        <Button variant="ghost" className="w-full mt-4" onClick={() => navigate('/mandates')}>
          Alle Mandate anzeigen
        </Button>
      </CardContent>
    </Card>;
}