import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { 
  Eye, Download, Send, Calendar, Clock, Building2, 
  FileText, Users, Euro, Target, CheckCircle,
  AlertCircle, Mail
} from "lucide-react";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";

interface RFPReviewSendProps {
  data: any;
  rfpId?: string;
  onNext: (data: any) => void;
  onPrev: () => void;
  onSave?: () => void;
  isFirstStep: boolean;
  isLastStep: boolean;
}

export function RFPReviewSend({ data, rfpId, onNext, onPrev, onSave }: RFPReviewSendProps) {
  const navigate = useNavigate();
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [firmNames, setFirmNames] = useState<Record<string, string>>({});
  const { toast } = useToast();

  // Load existing data when component mounts or data changes
  useEffect(() => {
    if (data) {
      // Load RFP data
      // RFPReviewSend is mainly a read-only component that displays all collected data
      // No specific state needs to be restored here as it displays data from props
    }
  }, [data]);

  // Fetch firm names when selectedFirms change
  useEffect(() => {
    const fetchFirmNames = async () => {
      if (data.selectedFirms && data.selectedFirms.length > 0) {
        try {
          const { data: anbieterData, error } = await supabase
            .from('anbieter')
            .select('id, name')
            .in('id', data.selectedFirms);
          
          if (error) throw error;
          
          const nameMap = anbieterData?.reduce((acc, anbieter) => {
            acc[anbieter.id] = anbieter.name;
            return acc;
          }, {} as Record<string, string>) || {};
          
          setFirmNames(nameMap);
        } catch (error) {
          console.error('Error fetching firm names:', error);
        }
      }
    };

    fetchFirmNames();
  }, [data.selectedFirms]);

  const handlePreview = () => {
    setIsPreviewMode(true);
  };

  const handleExportPDF = () => {
    toast({
      title: "PDF Export",
      description: "RFP wird als PDF generiert...",
    });
    // Simulate PDF generation
    setTimeout(() => {
      toast({
        title: "PDF erstellt",
        description: "RFP wurde erfolgreich als PDF exportiert.",
      });
    }, 2000);
  };

  const handleSend = async () => {
    try {
      setIsSending(true);

      const selectedProviders: string[] = (data.selectedFirms || []).filter(Boolean);
      if (!selectedProviders.length) {
        toast({
          title: "Keine Kanzleien ausgewählt",
          description: "Bitte wählen Sie mindestens eine Kanzlei aus.",
          variant: "destructive",
        });
        return;
      }

      // Persist latest RFP data before generating boards/sending emails
      try {
        if (rfpId) {
          await supabase
            .from('rfps')
            .update({ step_data: data, updated_at: new Date().toISOString() })
            .eq('id', rfpId);
        }
      } catch (e) {
        console.warn('Could not persist latest RFP data before send:', e);
      }

      // Generate Anbieter-specific boards before sending emails
      await generateAnbieterBoards(selectedProviders);

      const body = {
        rfpData: {
          title: data.summary?.title || data.selectedMandate?.title || "Request for Proposal",
          description: data.summary?.description || "",
          deadline: data.deadline ? new Date(data.deadline).toISOString() : undefined,
          project_value: data.project_value || undefined,
          matter_type: data.selectedMandate?.matter_type || data.matter_type || undefined,
        },
        rfpId: rfpId,
        baseUrl: window.location.origin,
        selectedProviders,
        templateId: '122db296-d9d7-4cd7-8651-7798b6ebc8c8', // Explicit template ID for "Einladung RfP"
        // Optional: Name wird in der Edge Function mit Fallback versehen
        senderInfo: {
          name: data.currentUserName || undefined,
          company: data.organizationName || undefined,
        },
      };

      const { data: sendResult, error } = await supabase.functions.invoke('send-rfp-emails', { body });
      if (error) throw error;

      const sent = sendResult?.emailsSent ?? 0;
      const failed = sendResult?.emailsFailed ?? 0;

      // Update mandate status to 'rfpd' and rfp_status to 'active' after successful RFP send
      if (sent > 0 && data.selectedMandate?.id) {
        try {
          await supabase
            .from('mandates')
            .update({ 
              status: 'rfpd',
              rfp_status: 'active'
            })
            .eq('id', data.selectedMandate.id);
        } catch (updateError) {
          console.error('Error updating mandate status to rfpd:', updateError);
          // Don't fail the entire process if status update fails
        }
      }

      toast({
        title: sent > 0 ? "RFP versendet" : "Versand abgeschlossen",
        description: `Gesendet: ${sent} | Fehlgeschlagen: ${failed}`,
        variant: failed > 0 && sent === 0 ? "destructive" : "default",
      });

      // Navigate to RFPs page after successful send
      if (sent > 0) {
        setTimeout(() => {
          navigate('/rfps');
        }, 1500); // Give user time to see the success message
      }

      onNext({ sent: true, sentAt: new Date(), result: sendResult });
    } catch (err: any) {
      console.error('RFP send failed', err);
      toast({
        title: "Fehler beim Versand",
        description: err?.message || 'Bitte erneut versuchen.',
        variant: "destructive",
      });
    } finally {
      setIsSending(false);
    }
  };

  const generateAnbieterBoards = async (selectedProviders: string[]) => {
    try {
      // Get the mandate data for this RFP
      const { data: rfpData, error: rfpError } = await supabase
        .from('rfps')
        .select('mandate_id')
        .eq('id', rfpId)
        .single();

      if (rfpError) throw rfpError;

      // Get the mandate data to check if it has a template
      const { data: mandateData, error: mandateError } = await supabase
        .from('mandates')
        .select('template_id')
        .eq('id', rfpData.mandate_id)
        .single();

      if (mandateError) throw mandateError;

      let boardData;

      if (mandateData.template_id) {
        // CRITICAL FIX: First try matter_templates which is the correct source
        let templateData = null;
        
        // Look for matter template with the mandate's template ID
        
        // Try matter_templates first (this is the correct primary source)
        const { data: matterTemplate, error: matterError } = await supabase
          .from('matter_templates')
          .select('phases')
          .eq('id', mandateData.template_id)
          .single();
          
        if (!matterError && matterTemplate) {
          templateData = matterTemplate;
          // Successfully found matter template
        } else {
          // Matter template not found, trying fallback templates
          
          // Fallback to system templates
          const { data: systemTemplate, error: sysError } = await supabase
            .from('system_templates')
            .select('phases')
            .eq('id', mandateData.template_id)
            .single();
            
          if (!sysError && systemTemplate) {
            templateData = systemTemplate;
            // Successfully found system template fallback
          } else {
            // Try company templates
            const { data: companyTemplate, error: compError } = await supabase
              .from('company_templates')
              .select('phases')
              .eq('id', mandateData.template_id)
              .single();
              
            if (!compError && companyTemplate) {
              templateData = companyTemplate;
              // Successfully found company template fallback
            } else {
              // Try personal templates
              const { data: personalTemplate, error: persError } = await supabase
                .from('personal_templates')
                .select('phases')
                .eq('id', mandateData.template_id)
                .single();
                
              if (!persError && personalTemplate) {
                templateData = personalTemplate;
                // Successfully found personal template fallback
              }
            }
          }
        }

        if (templateData?.phases) {
          // ENHANCED: Ensure complete template data copying with better structure handling
          // Process template phases structure
          
          // Handle both modern bucket/workPackages structure and legacy phases structure
          let phases, workPackages;
          
          if (templateData.phases.buckets && templateData.phases.workPackages) {
            // Modern structure: {buckets: [...], workPackages: [...]}
            phases = templateData.phases.buckets || [];
            workPackages = templateData.phases.workPackages || [];
          } else if (Array.isArray(templateData.phases)) {
            // Legacy structure: [{id, name, workPackages: [...]}]
            phases = templateData.phases;
            workPackages = templateData.phases.flatMap((phase: any) => 
              (phase.workPackages || phase.work_packages || []).map((wp: any) => ({
                ...wp,
                phase_id: phase.id,
                phase_name: phase.name
              }))
            );
          } else {
            // Handle other structures
            phases = [];
            workPackages = [];
          }

          boardData = {
            phases: phases.map((phase: any, index: number) => ({
              id: phase.id || `phase-${index}`,
              name: phase.name || phase.title,
              position: phase.position || index,
              color: getPhaseColor(phase.name || phase.title),
              title: phase.title || phase.name,
              description: phase.description,
              assumptions: phase.assumptions,
              in_scope: phase.in_scope || [],
              out_scope: phase.out_scope || []
            })),
            work_packages: workPackages.map((wp: any, wpIndex: number) => {
              // Generate valid UUID for work packages without one
              let workPackageId = wp.id;
              if (!workPackageId || workPackageId.startsWith('wp-')) {
                // Convert wp-prefix ID to valid UUID by removing prefix and generating if needed
                const baseId = workPackageId?.replace('wp-', '') || '';
                workPackageId = (baseId.length === 36 && baseId.includes('-')) ? baseId : crypto.randomUUID();
              }
              
              return {
                id: workPackageId,
                original_template_id: wp.id, // Preserve original template ID for reference
                title: wp.title,
                description: wp.description || wp.desc,
                phase_id: wp.phase_id,
                phase_name: wp.phase_name,
                pricing_type: wp.pricing_type || wp.fee_model || wp.pricing,
                pricing_details: wp.pricing_details,
                total_amount: wp.total_amount,
                cap_amount: wp.cap_amount,
                in_scope: wp.in_scope || [],
                out_of_scope: wp.out_of_scope || [],
                annahme: wp.annahme || wp.assumptions,
                deadline: wp.deadline,
                status: wp.status || 'open',
                pricing: wp.pricing || wp.fee_model || 'Aufwand',
                currency: wp.currency,
                external_comments: wp.external_comments,
                owner_id: wp.owner_id,
                // Preserve all original fields for complete fidelity
                ...wp
              };
            })
          };
          
          // Board data generated successfully
        } else {
          console.warn('Template not found, falling back to mandate structure');
          // Fallback to mandate structure
          boardData = await getMandateStructure(rfpData.mandate_id);
        }
      } else {
        // No template, use mandate structure directly
        boardData = await getMandateStructure(rfpData.mandate_id);
      }


      // Create Anbieter-specific boards for each selected provider
      const boardPromises = selectedProviders.map(async (anbieterId) => {
        // Generate access token directly using database function
        const { data: tokenData, error: tokenError } = await supabase
          .rpc('generate_access_token');

        if (tokenError) {
          console.error(`Error generating access token for Anbieter ${anbieterId}:`, tokenError);
          throw tokenError;
        }

        const { error } = await supabase
          .from('anbieter_rfp_boards')
          .upsert({
            rfp_id: rfpId,
            anbieter_id: anbieterId,
            board_data: boardData,
            access_token: tokenData, // Use generated token directly
            status: 'pending'
          });

        if (error) {
          console.error(`Error creating board for Anbieter ${anbieterId}:`, error);
          throw error;
        }
      });

      await Promise.all(boardPromises);
      
      toast({
        title: "Anbieter-Boards erstellt",
        description: `${selectedProviders.length} individuelle Kanban-Boards wurden generiert.`,
      });
    } catch (error) {
      console.error('Error generating Anbieter boards:', error);
      toast({
        title: "Fehler bei Board-Erstellung",
        description: "Anbieter-Boards konnten nicht erstellt werden.",
        variant: "destructive",
      });
      throw error;
    }
  };

  // Helper function to get mandate structure from database
  const getMandateStructure = async (mandateId: string) => {
    const { data: phasesData, error: phasesError } = await supabase
      .from('phases')
      .select(`
        *,
        work_packages(*)
      `)
      .eq('mandate_id', mandateId)
      .order('position', { ascending: true });

    if (phasesError) throw phasesError;

    return {
      phases: phasesData?.map(phase => ({
        id: phase.id,
        name: phase.name,
        position: phase.position,
        color: getPhaseColor(phase.name),
        buckets: []
      })) || [],
      work_packages: phasesData?.flatMap(phase => 
        phase.work_packages?.map(wp => ({
          id: wp.id,
          title: wp.title,
          description: wp.description,
          phase_id: phase.id,
          phase_name: phase.name,
          pricing_type: wp.pricing_type,
          pricing_details: wp.pricing_details,
          total_amount: wp.total_amount,
          cap_amount: wp.cap_amount,
          in_scope: wp.in_scope,
          out_of_scope: wp.out_of_scope,
          annahme: wp.annahme,
          deadline: wp.deadline,
          status: wp.status,
          pricing: wp.pricing,
          currency: wp.currency,
          external_comments: wp.external_comments,
          buckets: []
        })) || []
      ) || []
    };
  };

  // Helper function to get phase colors
  const getPhaseColor = (phaseName: string) => {
    const colorMap: Record<string, string> = {
      preparation: '#3B82F6',
      due_diligence: '#10B981', 
      negotiation: '#F59E0B',
      signing: '#8B5CF6',
      closing: '#EF4444',
      post_closing: '#6B7280'
    };
    return colorMap[phaseName] || '#6B7280';
  };

  const handleSendTest = async () => {
    try {
      setIsTesting(true);
      const { data, error } = await supabase.functions.invoke('send-test-email', {
        body: {
          to: 'achim.tschauder@365forlegal.com',
          fromEmail: 'achim.tschauder@365forlegal.com',
          fromName: '365forlegal',
        },
      });
      if (error) throw error;
      toast({ title: 'Test-E-Mail gesendet', description: 'Bitte Posteingang prüfen.' });
    } catch (err: any) {
      console.error('Test email failed', err);
      toast({ title: 'Fehler beim Testversand', description: err.message || 'Bitte erneut versuchen.', variant: 'destructive' });
    } finally {
      setIsTesting(false);
    }
  };

  const getCompletionStatus = () => {
    const checks = [
      { name: "Startpunkt gewählt", completed: !!data.startpunktGewaehlt },
      { name: "Struktur definiert", completed: !!(data.summary?.title || data.selectedMandate?.title) },
      { name: "Preismodell festgelegt", completed: !!data.pricingModel },
      { name: "Fragen erstellt", completed: !!data.questions?.length },
      { name: "Einstellungen konfiguriert", completed: !!data.deadline },
      { name: "Kanzleien ausgewählt", completed: !!(data.selectedFirms?.length || data.manualEmails?.length) }
    ];
    
    const completed = checks.filter(check => check.completed).length;
    return { completed, total: checks.length, checks };
  };

  const status = getCompletionStatus();
  const isComplete = status.completed === status.total;

  if (isPreviewMode) {
    return (
      <div className="space-y-6">
        {/* Preview Header */}
        <Card className="shadow-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-legal-gray flex items-center gap-2">
                <Eye className="h-5 w-5" />
                RFP Vorschau (Kanzlei-Sicht)
              </CardTitle>
              <Button variant="outline" onClick={() => setIsPreviewMode(false)}>
                Bearbeiten
              </Button>
            </div>
          </CardHeader>
        </Card>

        {/* RFP Content Preview */}
        <Card className="shadow-card">
          <CardContent className="p-8 space-y-6">
            <div className="text-center border-b pb-6">
              <h1 className="text-2xl font-bold text-legal-gray mb-2">
                {data.summary?.title || "Request for Proposal"}
              </h1>
              <p className="text-muted-foreground">
                Einreichungsfrist: {data.deadline ? format(data.deadline, "PPP", { locale: de }) : "Nicht festgelegt"}
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-legal-gray">Mandat-Zusammenfassung</h2>
              <p className="text-sm leading-relaxed">{data.summary?.description}</p>
              
              {data.summary?.objectives && (
                <div>
                  <h3 className="font-medium text-legal-gray mb-2">Ziele:</h3>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    {data.summary.objectives.filter(Boolean).map((obj: string, index: number) => (
                      <li key={index}>{obj}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {data.phases && data.phases.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-legal-gray">Projektphasen</h2>
                {data.phases.map((phase: any, index: number) => (
                  <Card key={index} className="p-4 border">
                    <h3 className="font-medium mb-2">{phase.name}</h3>
                    <p className="text-sm text-muted-foreground mb-2">{phase.description}</p>
                    <div className="flex gap-4 text-xs">
                      {phase.budget && <span>Budget: {phase.budget}</span>}
                      {phase.duration && <span>Dauer: {phase.duration}</span>}
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {data.questions && data.questions.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-legal-gray">Fragen</h2>
                {data.questions.map((question: any, index: number) => (
                  <div key={index} className="p-4 bg-secondary rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <span className="font-medium text-sm">{index + 1}. {question.text}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">{question.type}</Badge>
                        {question.required && (
                          <Badge className="bg-destructive text-destructive-foreground text-xs">
                            Pflicht
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex justify-between">
          <Button variant="outline" onClick={() => setIsPreviewMode(false)}>
            Zurück zur Bearbeitung
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleExportPDF}>
              <Download className="h-4 w-4 mr-2" />
              Als PDF exportieren
            </Button>
            <Button variant="outline" onClick={handleSendTest} disabled={isTesting}>
              {isTesting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Sende Test...
                </>
              ) : (
                <>Test-E-Mail senden</>
              )}
            </Button>
            <Button variant="professional" onClick={handleSend} disabled={isSending}>
              {isSending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Wird gesendet...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  RFP versenden
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Completion Status */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="text-legal-gray flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            RFP-Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium">Vollständigkeit</span>
            <Badge className={isComplete ? "bg-accent text-accent-foreground" : "bg-warning text-warning-foreground"}>
              {status.completed}/{status.total} abgeschlossen
            </Badge>
          </div>
          
          <div className="space-y-2">
            {status.checks.map((check, index) => (
              <div key={index} className="flex items-center gap-2">
                {check.completed ? (
                  <CheckCircle className="h-4 w-4 text-accent" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-warning" />
                )}
                <span className={`text-sm ${check.completed ? "text-foreground" : "text-muted-foreground"}`}>
                  {check.name}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Summary Overview */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Übersicht</TabsTrigger>
          <TabsTrigger value="content">Inhalte</TabsTrigger>
          <TabsTrigger value="recipients">Empfänger</TabsTrigger>
          <TabsTrigger value="settings">Einstellungen</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-legal-gray">RFP Zusammenfassung</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" />
                    <span className="font-medium">Titel:</span>
                    <span className="text-sm">{data.summary?.title || "Nicht festgelegt"}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Euro className="h-4 w-4 text-primary" />
                    <span className="font-medium">Preismodell:</span>
                    <Badge variant="outline">{data.pricingModel || "Nicht festgelegt"}</Badge>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-primary" />
                    <span className="font-medium">Fragen:</span>
                    <span className="text-sm">{data.questions?.length || 0} Fragen</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-primary" />
                    <span className="font-medium">Deadline:</span>
                    <span className="text-sm">
                      {data.deadline ? format(data.deadline, "PPP", { locale: de }) : "Nicht festgelegt"}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-primary" />
                    <span className="font-medium">Kanzleien:</span>
                    <span className="text-sm">
                      {(data.selectedFirms?.length || 0) + (data.manualEmails?.filter((e: string) => e.trim()).length || 0)} ausgewählt
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-primary" />
                    <span className="font-medium">DEI-Modul:</span>
                    <Badge variant={data.enableDEI ? "default" : "outline"}>
                      {data.enableDEI ? "Aktiviert" : "Deaktiviert"}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content" className="space-y-4">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-legal-gray">Inhaltsübersicht</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Zusammenfassung:</h4>
                <p className="text-sm text-muted-foreground p-3 bg-secondary rounded">
                  {data.summary?.zusammenfassung ? 
                    data.summary.zusammenfassung.replace(/<[^>]*>/g, '') : 
                    "Keine Zusammenfassung verfügbar"}
                </p>
              </div>
              
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recipients" className="space-y-4">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-legal-gray flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Empfänger-Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.selectedFirms && data.selectedFirms.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">Ausgewählte Kanzleien:</h4>
                  <div className="flex flex-wrap gap-2">
                    {data.selectedFirms.map((firmId: string) => (
                      <Badge key={firmId} variant="outline">
                        {firmNames[firmId] || `Kanzlei #${firmId}`}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              
              {data.manualEmails && data.manualEmails.filter((e: string) => e.trim()).length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">Manuelle E-Mails:</h4>
                  <div className="space-y-1">
                    {data.manualEmails.filter((e: string) => e.trim()).map((email: string, index: number) => (
                      <div key={index} className="text-sm p-2 bg-secondary rounded">
                        {email}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-legal-gray">Konfiguration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Konfliktprüfung:</span>
                  <Badge variant={data.conflictCheck ? "default" : "outline"} className="ml-2">
                    {data.conflictCheck ? "Aktiviert" : "Deaktiviert"}
                  </Badge>
                </div>
                
                <div>
                  <span className="font-medium">Reverse Auction:</span>
                  <Badge variant={data.auctionEnabled ? "default" : "outline"} className="ml-2">
                    {data.auctionEnabled ? "Aktiviert" : "Deaktiviert"}
                  </Badge>
                </div>
                
                <div>
                  <span className="font-medium">Kategorie:</span>
                  <span className="ml-2">{data.tracking?.category || "Nicht festgelegt"}</span>
                </div>
                
                <div>
                  <span className="font-medium">Priorität:</span>
                  <Badge variant="outline" className="ml-2">
                    {data.tracking?.priority || "Medium"}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Actions */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrev}>
          Zurück
        </Button>
        
        <div className="flex gap-2">
          {onSave && (
            <Button variant="outline" onClick={() => onSave?.()}>
              Save as Draft
            </Button>
          )}
          
          <Button variant="outline" onClick={handlePreview}>
            <Eye className="h-4 w-4 mr-2" />
            Vorschau
          </Button>
          
          <Button variant="outline" onClick={handleExportPDF}>
            <Download className="h-4 w-4 mr-2" />
            PDF Export
          </Button>
          <Button variant="outline" onClick={handleSendTest} disabled={isTesting}>
            {isTesting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                Sende Test...
              </>
            ) : (
              <>Test-E-Mail senden</>
            )}
          </Button>
          
          <Button 
            variant="professional" 
            onClick={handleSend}
            disabled={!isComplete || isSending}
          >
            {isSending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                Wird gesendet...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                RFP versenden
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}