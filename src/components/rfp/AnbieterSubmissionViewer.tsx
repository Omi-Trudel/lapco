import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Building2, 
  DollarSign, 
  Clock, 
  CheckCircle, 
  FileText,
  Euro,
  ChevronRight
} from "lucide-react";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import { ExternalSubmissionDrawer } from "./ExternalSubmissionDrawer";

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

interface AnbieterBoardData {
  id: string;
  board_data: any;
  status: string;
  updated_at: string;
}

interface WorkPackageSubmission {
  id: string;
  work_package_id: string;
  pricing_data: any;
  question_answers: any;
  status: string;
  submitted_at?: string;
  updated_at: string;
}

interface AnbieterSubmissionViewerProps {
  open: boolean;
  onClose: () => void;
  invitation: RFPInvitation;
  rfpId: string;
}

export function AnbieterSubmissionViewer({ 
  open, 
  onClose, 
  invitation, 
  rfpId 
}: AnbieterSubmissionViewerProps) {
  const [boardData, setBoardData] = useState<AnbieterBoardData | null>(null);
  const [submissions, setSubmissions] = useState<WorkPackageSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedWorkPackage, setSelectedWorkPackage] = useState<any>(null);
  const [submissionDrawerOpen, setSubmissionDrawerOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (open && invitation) {
      loadSubmissionData();
    }
  }, [open, invitation]);

  const loadSubmissionData = async () => {
    try {
      setLoading(true);

      // Load anbieter board data
      const { data: boardData, error: boardError } = await supabase
        .from('anbieter_rfp_boards')
        .select('*')
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', invitation.anbieter.id)
        .single();

      if (boardError && boardError.code !== 'PGRST116') {
        throw boardError;
      }

      setBoardData(boardData);

      // Load work package submissions
      const { data: submissionsData, error: submissionsError } = await supabase
        .from('external_work_package_submissions')
        .select('*')
        .eq('rfp_invitation_id', invitation.id);

      if (submissionsError) {
        throw submissionsError;
      }

      setSubmissions(submissionsData || []);
    } catch (error) {
      console.error("Error loading submission data:", error);
      toast({
        title: "Fehler",
        description: "Fehler beim Laden der Angebotsdetails",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getWorkPackageSubmission = (workPackageId: string) => {
    return submissions.find(sub => sub.work_package_id === workPackageId);
  };

  const getSubmissionStatusBadge = (submission: WorkPackageSubmission | undefined) => {
    if (!submission) {
      return { label: "Nicht bearbeitet", variant: "outline" as const, color: "text-gray-600" };
    }
    
    if (submission.status === 'submitted') {
      return { label: "Eingereicht", variant: "default" as const, color: "text-green-600" };
    }
    
    return { label: "Entwurf", variant: "secondary" as const, color: "text-blue-600" };
  };

  const formatCurrency = (amount: number, currency: string = 'EUR') => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const getTotalProposalValue = () => {
    const submittedSubmissions = submissions.filter(sub => sub.status === 'submitted');
    return submittedSubmissions.reduce((total, submission) => {
      const pricingData = submission.pricing_data || {};
      
      if (pricingData.pricing_type === 'fixed' && pricingData.fixed_price) {
        return total + (pricingData.fixed_price || 0);
      }
      
      if (pricingData.pricing_type === 'capped' && pricingData.cap_amount) {
        return total + (pricingData.cap_amount || 0);
      }
      
      if (pricingData.pricing_type === 'hourly' && pricingData.hourly_rates) {
        const hourlyTotal = Object.values(pricingData.hourly_rates as Record<string, any>)
          .reduce((sum: number, rate: any) => sum + ((rate.rate || 0) * (rate.hours || 0)), 0);
        return total + hourlyTotal;
      }
      
      return total;
    }, 0);
  };

  const handleViewWorkPackage = (workPackage: any) => {
    const submission = getWorkPackageSubmission(workPackage.id);
    setSelectedWorkPackage({ ...workPackage, submission });
    setSubmissionDrawerOpen(true);
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "dd.MM.yyyy HH:mm", { locale: de });
  };

  if (loading) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-6xl max-h-[90vh]">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="ml-2">Lade Angebotsdetails...</span>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  const workPackages = boardData?.board_data?.workPackages || [];
  const submittedWorkPackages = workPackages.filter(wp => {
    const submission = getWorkPackageSubmission(wp.id);
    return submission?.status === 'submitted';
  });

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-6xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
                {invitation.anbieter.logo_url ? (
                  <img 
                    src={invitation.anbieter.logo_url} 
                    alt={invitation.anbieter.name}
                    className="w-6 h-6 object-contain"
                  />
                ) : (
                  <span className="text-sm font-semibold">
                    {invitation.anbieter.name.charAt(0)}
                  </span>
                )}
              </div>
              {invitation.anbieter.name} - Angebot
            </DialogTitle>
          </DialogHeader>

          <ScrollArea className="max-h-[calc(90vh-8rem)]">
            <div className="space-y-6 pr-4">
              {/* Summary Overview */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Status</p>
                        <Badge variant={invitation.status === 'submitted' ? 'default' : 'secondary'}>
                          {invitation.status === 'submitted' ? 'Eingereicht' : 'In Bearbeitung'}
                        </Badge>
                      </div>
                      <CheckCircle className={`h-8 w-8 ${
                        invitation.status === 'submitted' ? 'text-green-600' : 'text-gray-400'
                      }`} />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Arbeitspakete eingereicht</p>
                        <p className="text-2xl font-bold">
                          {submittedWorkPackages.length} / {workPackages.length}
                        </p>
                      </div>
                      <FileText className="h-8 w-8 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Gesamtwert (geschätzt)</p>
                        <p className="text-2xl font-bold text-green-600">
                          {formatCurrency(getTotalProposalValue())}
                        </p>
                      </div>
                      <Euro className="h-8 w-8 text-green-600" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Separator />

              {/* Work Package Details */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Arbeitspakete</h3>
                
                {workPackages.length === 0 ? (
                  <Card>
                    <CardContent className="text-center py-8">
                      <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">Keine Arbeitspakete gefunden.</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {workPackages.map((workPackage: any) => {
                      const submission = getWorkPackageSubmission(workPackage.id);
                      const statusConfig = getSubmissionStatusBadge(submission);
                      
                      return (
                        <Card key={workPackage.id} className="hover:shadow-md transition-shadow">
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex-1 space-y-2">
                                <div className="flex items-center gap-2">
                                  <h4 className="font-medium text-foreground">
                                    {workPackage.title}
                                  </h4>
                                  <Badge variant={statusConfig.variant}>
                                    {statusConfig.label}
                                  </Badge>
                                </div>
                                
                                {workPackage.description && (
                                  <p className="text-sm text-muted-foreground">
                                    {workPackage.description}
                                  </p>
                                )}
                                
                                {submission && submission.pricing_data && (
                                  <div className="flex items-center gap-4 text-sm">
                                    <div className="flex items-center gap-1">
                                      <DollarSign className="h-4 w-4" />
                                      <span>{submission.pricing_data.pricing_type || 'Nicht angegeben'}</span>
                                    </div>
                                    
                                    {submission.pricing_data.fixed_price && (
                                      <span className="font-medium text-green-600">
                                        {formatCurrency(submission.pricing_data.fixed_price)}
                                      </span>
                                    )}
                                    
                                    {submission.updated_at && (
                                      <div className="flex items-center gap-1 text-muted-foreground">
                                        <Clock className="h-4 w-4" />
                                        <span>{formatDate(submission.updated_at)}</span>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                              
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleViewWorkPackage(workPackage)}
                              >
                                <ChevronRight className="h-4 w-4" />
                                Details
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* External Submission Drawer */}
      {selectedWorkPackage && (
        <ExternalSubmissionDrawer
          open={submissionDrawerOpen}
          onClose={() => {
            setSubmissionDrawerOpen(false);
            setSelectedWorkPackage(null);
          }}
          workPackage={selectedWorkPackage}
          submission={selectedWorkPackage.submission}
          anbieterName={invitation.anbieter.name}
          readOnly={true}
        />
      )}
    </>
  );
}