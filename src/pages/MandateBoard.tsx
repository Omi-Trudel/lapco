import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { ArrowLeft, Download, Edit, AlertTriangle, RefreshCw } from "lucide-react";
import { TemplateWorkflowBoard } from "@/components/templates/TemplateWorkflowBoard";
import { WorkPackageService, Logger } from '@/services/workPackageService';
import { TemplateData, StandardWorkPackage, StandardBucket } from '@/types/workpackage';
import { BudgetOverviewCard } from "@/components/mandates/BudgetOverviewCard";
import { generateTimesheetCode } from '@/utils/timesheetCodeGenerator';
import { MandateWorkPackageService } from '@/services/mandateWorkPackageService';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { LPMActivationButton } from '@/components/lpm/LPMActivationButton';

export default function MandateBoard() {
  const { id } = useParams();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useTranslation(['mandates', 'common']);
  const sb: any = supabase;
  
  const [mandateData, setMandateData] = useState<any>(null);
  const [templateData, setTemplateData] = useState<TemplateData | null>(null);
  const [matterTemplateId, setMatterTemplateId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [workPackages, setWorkPackages] = useState<StandardWorkPackage[]>([]);
  const [templateMissing, setTemplateMissing] = useState(false);

  /**
   * Merges template work packages with approved invoice line item amounts
   * Links via timesheet_code to show actual billed amounts from approved invoices
   * @param templateWorkPackages - Work packages from matter_templates.phases
   * @param mandateId - Current mandate ID
   * @param buckets - Phase/bucket data needed for timesheet code generation
   * @returns Work packages enriched with wip_total_billed from approved invoices
   */
  const mergeWorkPackagesWithWIP = async (
    templateWorkPackages: StandardWorkPackage[],
    mandateId: string,
    buckets: StandardBucket[]
  ): Promise<StandardWorkPackage[]> => {
    try {
      // Fetch approved WIP amounts by timesheet code using database function
      const { data: approvedWipData, error: wipError } = await sb
        .rpc('get_approved_wip_by_mandate', { _mandate_id: mandateId });

      if (wipError) {
        Logger.error('Error fetching approved WIP data:', wipError);
        return templateWorkPackages;
      }

      // Create lookup map: timesheet_code → approved_total
      const wipMap = new Map<string, number>();
      approvedWipData?.forEach((item: any) => {
        if (item.timesheet_code) {
          wipMap.set(item.timesheet_code, item.approved_total || 0);
        }
      });

      Logger.log('Merging approved WIP data', {
        templateWPCount: templateWorkPackages.length,
        approvedWIPCount: approvedWipData?.length || 0,
        wipMap: Array.from(wipMap.entries())
      });

      // Merge approved WIP amounts - generate timesheet codes dynamically
      return templateWorkPackages.map(wp => {
        // Generate timesheet code dynamically for aufwand work packages
        const generatedCode = wp.pricing_type === 'aufwand' 
          ? generateTimesheetCode(wp.id, buckets, templateWorkPackages)
          : null;
        
        // Use generated code for WIP lookup
        const effectiveCode = wp.timesheet_code || generatedCode;
        
        return {
          ...wp,
          timesheet_code: effectiveCode,
          wip_total_billed: effectiveCode ? (wipMap.get(effectiveCode) || 0) : 0,
        };
      });
    } catch (error) {
      Logger.error('Error in mergeWorkPackagesWithWIP:', error);
      return templateWorkPackages;
    }
  };

  useEffect(() => {
    document.title = "Template Board – Mandat";
  }, []);
  
  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [user, loading]);

  const loadData = async () => {
    if (!id) return;
    setIsLoading(true);
    
    try {
      // Loading mandate data

      // Load mandate data first
      const { data: mandate, error: mandateError } = await sb
        .from("mandates")
        .select("*")
        .eq("id", id)
        .single();
        
      if (mandateError) {
        toast({
          title: "Fehler beim Laden",
          description: mandateError.message,
          variant: "destructive"
        });
        return;
      }
      setMandateData(mandate);

      // Try to load template data for any matter type
      const templateData = await loadTemplateData(mandate);
      if (templateData) {
        // Merge template work packages with WIP tracking data from mandate_work_packages
        const enrichedWorkPackages = await mergeWorkPackagesWithWIP(
          templateData.workPackages || [],
          mandate.id,
          templateData.buckets || []
        );
        
        // Update template data with enriched work packages
        const enrichedTemplateData: TemplateData = {
          ...templateData,
          workPackages: enrichedWorkPackages
        };
        
        setTemplateData(enrichedTemplateData);
        setWorkPackages(enrichedWorkPackages);
        
        Logger.log('Template data loaded and enriched with WIP data', {
          workPackagesCount: enrichedWorkPackages.length,
          withWIPData: enrichedWorkPackages.filter(wp => wp.wip_total_billed && wp.wip_total_billed > 0).length
        });
      } else {
        // Template not found - show error state instead of empty board
        setTemplateMissing(true);
        setTemplateData(null);
        setWorkPackages([]);
        Logger.error('No template found for mandate - board will be empty', { mandateId: id });
      }
    } catch (error) {
      console.error("Error loading mandate data:", error);
      toast({
        title: "Fehler",
        description: "Fehler beim Laden der Mandatsdaten",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadTemplateData = async (mandate: any): Promise<TemplateData | null> => {
    Logger.log('Looking for template data for mandate', mandate);
    
    let templateRecord = null;
    
    // Try to find template data in priority order
    if (mandate.template_id) {
      Logger.log('Found template_id, loading template', mandate.template_id);
      const { data: matterTemplate } = await sb
        .from("matter_templates")
        .select("*")
        .eq("id", mandate.template_id)
        .maybeSingle();
        
      if (matterTemplate) {
        templateRecord = matterTemplate;
        setMatterTemplateId(matterTemplate.id);
        Logger.log('Template loaded successfully');
      }
    }
    
    // If no direct template_id, check for matter template by mandate_id
    if (!templateRecord) {
      Logger.log('Searching for template by mandate_id', mandate.id);
      const { data: matterTemplate } = await sb
        .from("matter_templates")
        .select("*")
        .eq("mandate_id", mandate.id)
        .maybeSingle();
        
      if (matterTemplate) {
        templateRecord = matterTemplate;
        setMatterTemplateId(matterTemplate.id);
        Logger.log('Template loaded by mandate_id');
      }
    }
    
    // Parse template phases data using WorkPackageService
    if (templateRecord?.phases) {
      return WorkPackageService.parseTemplateData(templateRecord.phases);
    }
    
    Logger.log('No template found for mandate');
    return null;
  };

  // parseTemplatePhases function removed - now handled by WorkPackageService

  const handleTemplateSave = async (data: TemplateData) => {
    if (!matterTemplateId) {
      Logger.error("No matter template ID available for saving");
      return;
    }
    
    // DEBUG: Log the incoming data for Fixed Fee debugging
    console.log('🔍 [MANDATE_BOARD_SAVE_DEBUG] Incoming template data:', {
      workPackagesCount: data.workPackages?.length,
      workPackages: data.workPackages?.map(wp => ({
        id: wp.id,
        title: wp.title,
        pricing_type: wp.pricing_type,
        pricing_details: wp.pricing_details,
        total_amount: wp.pricing_details?.total_amount
      }))
    });
    
    const sanitizedData = WorkPackageService.prepareForStorage(data);
    
    // DEBUG: Log the sanitized data for Fixed Fee debugging
    console.log('🔍 [MANDATE_BOARD_SAVE_DEBUG] Sanitized template data:', {
      workPackagesCount: sanitizedData.workPackages?.length,
      workPackages: sanitizedData.workPackages?.map(wp => ({
        id: wp.id,
        title: wp.title,
        pricing_type: wp.pricing_type,
        pricing_details: wp.pricing_details,
        total_amount: wp.pricing_details?.total_amount
      }))
    });
    
    Logger.log('Saving template data to database', {
      matterTemplateId,
      bucketsCount: sanitizedData.buckets?.length,
      workPackagesCount: sanitizedData.workPackages?.length
    });
    
    try {
      const { error } = await sb
        .from("matter_templates")
        .update({
          phases: sanitizedData,
          updated_at: new Date().toISOString()
        })
        .eq("id", matterTemplateId);

      if (error) {
        Logger.error("Error saving template", error);
        toast({
          title: t('mandates:saveError'),
          description: t('mandates:unexpectedError'),
          variant: "destructive"
        });
        return;
      }

      Logger.log("Template saved successfully");
      setTemplateData(data);

      // BUG-A3-02 FIX: Also sync to mandate_work_packages table for RFP wizard consistency
      if (id && data.workPackages?.length) {
        try {
          for (const wp of data.workPackages) {
            await MandateWorkPackageService.saveWorkPackage(id, wp);
          }
          Logger.log('Work packages synced to mandate_work_packages table', { count: data.workPackages.length });
        } catch (syncError) {
          Logger.error('Error syncing to mandate_work_packages:', syncError);
          // Non-blocking - template save already succeeded
        }
      }
      
      toast({
        title: t('mandates:templateSaved'),
        description: t('mandates:templateSavedDesc')
      });
      
    } catch (error) {
      Logger.error("Unexpected error saving template", error);
      toast({
        title: t('common:error'),
        description: t('mandates:unexpectedError'),
        variant: "destructive"
      });
    }
  };

  const navigateToTemplateEdit = () => {
    if (matterTemplateId) {
      navigate(`/template-workflow/${matterTemplateId}?templateType=matter&mandate=${id}`);
    } else {
      toast({
        title: t('mandates:noTemplate'),
        description: t('mandates:noTemplateDesc'),
        variant: "destructive"
      });
    }
  };

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  if (loading || isLoading) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="flex-1 p-6">
            <div className="text-center">{t('mandates:loading')}</div>
          </main>
        </div>
      </div>
    );
  }

  if (!mandateData) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="flex-1 p-6">
            <div className="text-center">{t('mandates:notFound')}</div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 p-6 overflow-auto">
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="sm" onClick={() => navigate("/mandates")}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  {t('mandates:backToMandates')}
                </Button>
                <div>
                  <h1 className="text-3xl font-bold text-legal-gray">
                    {mandateData.title}
                  </h1>
                  {mandateData.description && (
                    <p className="text-muted-foreground mt-1">
                      {mandateData.description}
                    </p>
                  )}
                  <p className="text-sm text-muted-foreground">
                    {t('mandates:matterType')}: {mandateData.matter_type || t('mandates:general')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <LPMActivationButton
                  mandateId={id!}
                  mandateStatus={mandateData?.status || ''}
                  isOwner={user?.id === mandateData?.owner_id}
                />
                {matterTemplateId && (
                  <Button variant="outline" onClick={navigateToTemplateEdit}>
                    <Edit className="h-4 w-4 mr-2" />
                    {t('mandates:editTemplate')}
                  </Button>
                )}
                <Button variant="outline" onClick={() => window.print()}>
                  <Download className="h-4 w-4 mr-2" />
                  {t('mandates:print')}
                </Button>
              </div>
            </div>

            {/* Budget Overview */}
            {workPackages.length > 0 && (
              <BudgetOverviewCard workPackages={workPackages} />
            )}

            {/* Template Workflow Board */}
            {templateMissing ? (
              <Alert variant="destructive" className="my-6">
                <AlertTriangle className="h-5 w-5" />
                <AlertTitle>Vorlage nicht gefunden</AlertTitle>
                <AlertDescription className="flex flex-col gap-3">
                  <p>
                    Die Vorlage für dieses Mandat konnte nicht geladen werden. 
                    Das Kanban-Board kann ohne verknüpfte Vorlage nicht angezeigt werden.
                  </p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => { setTemplateMissing(false); loadData(); }}>
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Erneut versuchen
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => navigate("/mandates")}>
                      Zurück zu Mandaten
                    </Button>
                  </div>
                </AlertDescription>
              </Alert>
            ) : templateData ? (
              <TemplateWorkflowBoard
                templateId={matterTemplateId || 'mandate-board'}
                templateData={templateData}
                mandateId={id}
                onSave={handleTemplateSave}
                readOnly={false}
              />
            ) : (
              <div className="text-center text-muted-foreground py-8">
                <p>{t('mandates:noTemplateForMandate')}</p>
                <p className="text-sm mt-2">
                  {t('mandates:createTemplateHint')}
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}