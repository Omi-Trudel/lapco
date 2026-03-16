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
import { de, enUS } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/hooks/useAuth";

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
  const { t, i18n } = useTranslation('rfp');
  const { user } = useAuth();

  const dateFnsLocale = i18n.language === 'de' ? de : enUS;

  // Load existing data when component mounts or data changes
  useEffect(() => {
    if (data) {
      // RFPReviewSend is mainly a read-only component that displays all collected data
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
      title: t('reviewSend.pdfExport'),
      description: t('reviewSend.pdfGenerating'),
    });
    setTimeout(() => {
      toast({
        title: t('reviewSend.pdfCreated'),
        description: t('reviewSend.pdfCreatedDesc'),
      });
    }, 2000);
  };

  const handleSend = async () => {
    try {
      setIsSending(true);

      const selectedProviders: string[] = (data.selectedFirms || []).filter(Boolean);
      if (!selectedProviders.length) {
        toast({
          title: t('reviewSend.noFirmsSelected'),
          description: t('reviewSend.noFirmsSelectedDesc'),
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
        templateId: '122db296-d9d7-4cd7-8651-7798b6ebc8c8',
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
        }
      }

      // BUG-A4-01 FIX: Update RFP status to 'sent' after successful email dispatch
      if (sent > 0 && rfpId) {
        try {
          await supabase
            .from('rfps')
            .update({ 
              status: 'sent',
              updated_at: new Date().toISOString()
            })
            .eq('id', rfpId);
        } catch (updateError) {
          console.error('Error updating RFP status to sent:', updateError);
        }
      }

      toast({
        title: sent > 0 ? t('reviewSend.rfpSent') : t('reviewSend.sendComplete'),
        description: t('reviewSend.sentCount', { sent, failed }),
        variant: failed > 0 && sent === 0 ? "destructive" : "default",
      });

      // Navigate to RFPs page after successful send
      if (sent > 0) {
        setTimeout(() => {
          navigate('/rfps');
        }, 1500);
      }

      onNext({ sent: true, sentAt: new Date(), result: sendResult });
    } catch (err: any) {
      console.error('RFP send failed', err);
      toast({
        title: t('reviewSend.sendError'),
        description: err?.message || t('reviewSend.tryAgain'),
        variant: "destructive",
      });
    } finally {
      setIsSending(false);
    }
  };

  const generateAnbieterBoards = async (selectedProviders: string[]) => {
    try {
      const { data: rfpData, error: rfpError } = await supabase
        .from('rfps')
        .select('mandate_id')
        .eq('id', rfpId)
        .single();

      if (rfpError) throw rfpError;

      const { data: mandateData, error: mandateError } = await supabase
        .from('mandates')
        .select('template_id')
        .eq('id', rfpData.mandate_id)
        .single();

      if (mandateError) throw mandateError;

      let boardData;

      console.log('🔧 [RFP Board Generation] Fetching customized mandate work packages for mandate:', rfpData.mandate_id);
      
      const { data: mandateWorkPackages, error: wpError } = await supabase
        .from('mandate_work_packages')
        .select('*')
        .eq('mandate_id', rfpData.mandate_id)
        .order('position');

      if (wpError) {
        console.error('❌ [RFP Board Generation] Error fetching mandate work packages:', wpError);
        throw wpError;
      }

      if (mandateWorkPackages && mandateWorkPackages.length > 0) {
        console.log(`✅ [RFP Board Generation] Found ${mandateWorkPackages.length} customized work packages`);
        
        const phaseMap = new Map();
        const workPackagesArray: any[] = [];
        
        mandateWorkPackages.forEach((wp, index) => {
          if (wp.bucket_id && !phaseMap.has(wp.bucket_id)) {
            phaseMap.set(wp.bucket_id, {
              id: wp.bucket_id,
              name: wp.bucket_id,
              position: phaseMap.size,
              color: getPhaseColor(wp.bucket_id),
              title: wp.bucket_id
            });
          }
          
          workPackagesArray.push({
            id: wp.work_package_id,
            title: wp.title,
            description: wp.description || '',
            bucket_id: wp.bucket_id,
            phase_id: wp.phase_id,
            position: wp.position || index,
            status: wp.status || 'open',
            in_scope: wp.in_scope || [],
            out_of_scope: wp.out_of_scope || [],
            assumptions: wp.assumptions || '',
            questions: wp.questions || [],
            pricing_type: wp.pricing_type || 'aufwand',
            pricing_details: wp.pricing_details || {},
            pricing: wp.pricing || wp.fee_model,
            currency: wp.currency || 'EUR',
            fee_model: wp.fee_model,
            owner_id: wp.owner_id,
            deadline: wp.deadline,
            external_comments: wp.external_comments,
            mandate_work_package_id: wp.id
          });
        });
        
        boardData = {
          phases: Array.from(phaseMap.values()),
          work_packages: workPackagesArray,
          team_staffing: data.teamStaffing || []
        };
        
        console.log('✅ [RFP Board Generation] Board data built from customized mandate work packages');
        console.log(`   - Phases: ${boardData.phases.length}`);
        console.log(`   - Work Packages: ${boardData.work_packages.length}`);
        
      } else {
        console.warn('⚠️ [RFP Board Generation] No mandate work packages found, falling back to matter_templates.phases JSON');
        
        const { data: matterTemplate, error: mtError } = await supabase
          .from('matter_templates')
          .select('phases')
          .eq('mandate_id', rfpData.mandate_id)
          .maybeSingle();
        
        if (mtError) {
          console.error('❌ [RFP Board Generation] Error fetching matter_templates:', mtError);
          throw mtError;
        }
        
        if (matterTemplate?.phases) {
          const phasesData = matterTemplate.phases as any;
          const buckets = phasesData.buckets || [];
          const workPackages = phasesData.workPackages || [];
          
          console.log(`✅ [RFP Board Generation] Found ${workPackages.length} work packages from matter_templates JSON`);
          
          const phases = buckets.map((b: any, idx: number) => ({
            id: b.id,
            name: b.name || b.title,
            position: b.position ?? idx,
            color: getPhaseColor(b.name || b.title),
            title: b.title || b.name
          }));
          
          const wpArray = workPackages.map((wp: any, idx: number) => ({
            id: wp.id,
            title: wp.title,
            description: wp.description || '',
            bucket_id: wp.bucket_id,
            phase_id: wp.phase_id || wp.bucket_id,
            position: wp.position ?? idx,
            status: wp.status || 'open',
            in_scope: wp.in_scope || [],
            out_of_scope: wp.out_of_scope || [],
            assumptions: wp.assumptions || '',
            questions: wp.questions || [],
            pricing_type: wp.pricing_type || 'aufwand',
            pricing_details: wp.pricing_details || {},
            pricing: wp.pricing || wp.fee_model,
            currency: wp.currency || 'EUR',
            fee_model: wp.fee_model,
            owner_id: wp.owner_id,
            deadline: wp.deadline,
            external_comments: wp.external_comments
          }));
          
          boardData = {
            phases,
            work_packages: wpArray,
            team_staffing: data.teamStaffing || []
          };
        } else {
          console.warn('⚠️ [RFP Board Generation] No matter_templates found either, using legacy getMandateStructure');
          boardData = await getMandateStructure(rfpData.mandate_id);
        }
      }

      const boardPromises = selectedProviders.map(async (anbieterId) => {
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
            access_token: tokenData,
            status: 'pending'
          });

        if (error) {
          console.error(`Error creating board for Anbieter ${anbieterId}:`, error);
          throw error;
        }
      });

      await Promise.all(boardPromises);
      
      toast({
        title: t('reviewSend.boardsCreated'),
        description: t('reviewSend.boardsCreatedDesc', { count: selectedProviders.length }),
      });
    } catch (error) {
      console.error('Error generating Anbieter boards:', error);
      toast({
        title: t('reviewSend.boardCreationError'),
        description: t('reviewSend.boardCreationErrorDesc'),
        variant: "destructive",
      });
      throw error;
    }
  };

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
      const testEmail = user?.email || '';
      if (!testEmail) {
        toast({ title: t('reviewSend.testEmailError'), description: t('reviewSend.tryAgain'), variant: 'destructive' });
        return;
      }
      const { data, error } = await supabase.functions.invoke('send-test-email', {
        body: {
          to: testEmail,
          fromEmail: testEmail,
          fromName: 'eRfP',
        },
      });
      if (error) throw error;
      toast({ title: t('reviewSend.testEmailSent'), description: t('reviewSend.checkInbox') });
    } catch (err: any) {
      console.error('Test email failed', err);
      toast({ title: t('reviewSend.testEmailError'), description: err.message || t('reviewSend.tryAgain'), variant: 'destructive' });
    } finally {
      setIsTesting(false);
    }
  };

  const getCompletionStatus = () => {
    const checks = [
      { name: t('reviewSend.startpointSelected'), completed: !!data.startpunktGewaehlt },
      { name: t('reviewSend.structureDefined'), completed: !!(data.summary?.title || data.selectedMandate?.title) },
      { name: t('reviewSend.pricingSet'), completed: !!data.pricingModel },
      { name: t('reviewSend.questionsCreated'), completed: !!data.questions?.length },
      { name: t('reviewSend.settingsConfigured'), completed: !!data.deadline },
      { name: t('reviewSend.firmsSelected'), completed: !!(data.selectedFirms?.length || data.manualEmails?.length) }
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
                {t('reviewSend.rfpPreview')}
              </CardTitle>
              <Button variant="outline" onClick={() => setIsPreviewMode(false)}>
                {t('reviewSend.edit')}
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
                {t('reviewSend.submissionDeadline')}: {data.deadline ? format(data.deadline, "PPP", { locale: dateFnsLocale }) : t('reviewSend.notSet')}
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-legal-gray">{t('reviewSend.mandateSummary')}</h2>
              <p className="text-sm leading-relaxed">{data.summary?.description}</p>
              
              {data.summary?.objectives && (
                <div>
                  <h3 className="font-medium text-legal-gray mb-2">{t('reviewSend.goals')}:</h3>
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
                <h2 className="text-lg font-semibold text-legal-gray">{t('reviewSend.projectPhases')}</h2>
                {data.phases.map((phase: any, index: number) => (
                  <Card key={index} className="p-4 border">
                    <h3 className="font-medium mb-2">{phase.name}</h3>
                    <p className="text-sm text-muted-foreground mb-2">{phase.description}</p>
                    <div className="flex gap-4 text-xs">
                      {phase.budget && <span>{t('structure.budget')}: {phase.budget}</span>}
                      {phase.duration && <span>{t('structure.duration')}: {phase.duration}</span>}
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {data.questions && data.questions.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-legal-gray">{t('reviewSend.questions')}</h2>
                {data.questions.map((question: any, index: number) => (
                  <div key={index} className="p-4 bg-secondary rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <span className="font-medium text-sm">{index + 1}. {question.text}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">{question.type}</Badge>
                        {question.required && (
                          <Badge className="bg-destructive text-destructive-foreground text-xs">
                            {t('reviewSend.required')}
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
            {t('reviewSend.backToEdit')}
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleExportPDF}>
              <Download className="h-4 w-4 mr-2" />
              {t('reviewSend.exportAsPdf')}
            </Button>
            <Button variant="outline" onClick={handleSendTest} disabled={isTesting}>
              {isTesting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  {t('reviewSend.sendingTest')}
                </>
              ) : (
                <>{t('reviewSend.sendTestEmail')}</>
              )}
            </Button>
            <Button variant="professional" onClick={handleSend} disabled={isSending}>
              {isSending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  {t('reviewSend.sending')}
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  {t('reviewSend.rfpSend')}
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
            {t('reviewSend.rfpStatus')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium">{t('reviewSend.completeness')}</span>
            <Badge className={isComplete ? "bg-accent text-accent-foreground" : "bg-warning text-warning-foreground"}>
              {status.completed}/{status.total} {t('reviewSend.completed')}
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
          <TabsTrigger value="overview">{t('reviewSend.overview')}</TabsTrigger>
          <TabsTrigger value="content">{t('reviewSend.content')}</TabsTrigger>
          <TabsTrigger value="recipients">{t('reviewSend.recipients')}</TabsTrigger>
          <TabsTrigger value="settings">{t('reviewSend.settings')}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-legal-gray">{t('reviewSend.rfpSummary')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" />
                    <span className="font-medium">{t('reviewSend.titleLabel')}:</span>
                    <span className="text-sm">{data.summary?.title || t('reviewSend.notSet')}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Euro className="h-4 w-4 text-primary" />
                    <span className="font-medium">{t('reviewSend.pricingModelLabel')}:</span>
                    <Badge variant="outline">{data.pricingModel || t('reviewSend.notSet')}</Badge>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-primary" />
                    <span className="font-medium">{t('reviewSend.questionsLabel')}:</span>
                    <span className="text-sm">{t('reviewSend.questionsCount', { count: data.questions?.length || 0 })}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-primary" />
                    <span className="font-medium">{t('reviewSend.deadlineLabel')}:</span>
                    <span className="text-sm">
                      {data.deadline ? format(data.deadline, "PPP", { locale: dateFnsLocale }) : t('reviewSend.notSet')}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-primary" />
                    <span className="font-medium">{t('reviewSend.firmsLabel')}:</span>
                    <span className="text-sm">
                      {(data.selectedFirms?.length || 0) + (data.manualEmails?.filter((e: string) => e.trim()).length || 0)} {t('reviewSend.selected')}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-primary" />
                    <span className="font-medium">{t('reviewSend.deiModuleLabel')}:</span>
                    <Badge variant={data.enableDEI ? "default" : "outline"}>
                      {data.enableDEI ? t('reviewSend.enabled') : t('reviewSend.disabled')}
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
              <CardTitle className="text-legal-gray">{t('reviewSend.contentOverview')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">{t('reviewSend.summaryLabel')}:</h4>
                <p className="text-sm text-muted-foreground p-3 bg-secondary rounded">
                  {data.summary?.zusammenfassung ? 
                    data.summary.zusammenfassung.replace(/<[^>]*>/g, '') : 
                    t('reviewSend.noSummaryAvailable')}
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
                {t('reviewSend.recipientDetails')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.selectedFirms && data.selectedFirms.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">{t('reviewSend.selectedFirms')}:</h4>
                  <div className="flex flex-wrap gap-2">
                    {data.selectedFirms.map((firmId: string) => (
                      <Badge key={firmId} variant="outline">
                        {firmNames[firmId] || t('reviewSend.firmFallback', { id: firmId })}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              
              {data.manualEmails && data.manualEmails.filter((e: string) => e.trim()).length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">{t('reviewSend.manualEmails')}:</h4>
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
              <CardTitle className="text-legal-gray">{t('reviewSend.configuration')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">{t('reviewSend.conflictCheck')}:</span>
                  <Badge variant={data.conflictCheck ? "default" : "outline"} className="ml-2">
                    {data.conflictCheck ? t('reviewSend.enabled') : t('reviewSend.disabled')}
                  </Badge>
                </div>
                
                <div>
                  <span className="font-medium">{t('reviewSend.reverseAuction')}:</span>
                  <Badge variant={data.auctionEnabled ? "default" : "outline"} className="ml-2">
                    {data.auctionEnabled ? t('reviewSend.enabled') : t('reviewSend.disabled')}
                  </Badge>
                </div>
                
                <div>
                  <span className="font-medium">{t('reviewSend.categoryLabel')}:</span>
                  <span className="ml-2">{data.tracking?.category || t('reviewSend.notSet')}</span>
                </div>
                
                <div>
                  <span className="font-medium">{t('reviewSend.priorityLabel')}:</span>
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
          {t('reviewSend.back')}
        </Button>
        
        <div className="flex gap-2">
          {onSave && (
            <Button variant="outline" onClick={() => onSave?.()}>
              {t('reviewSend.saveAsDraft')}
            </Button>
          )}
          
          <Button variant="outline" onClick={handlePreview}>
            <Eye className="h-4 w-4 mr-2" />
            {t('reviewSend.preview')}
          </Button>
          
          <Button variant="outline" onClick={handleExportPDF}>
            <Download className="h-4 w-4 mr-2" />
            {t('reviewSend.pdfExport')}
          </Button>
          <Button variant="outline" onClick={handleSendTest} disabled={isTesting}>
            {isTesting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                {t('reviewSend.sendingTest')}
              </>
            ) : (
              <>{t('reviewSend.sendTestEmail')}</>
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
                {t('reviewSend.sending')}
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                {t('reviewSend.rfpSend')}
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
