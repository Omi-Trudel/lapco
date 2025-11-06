import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { ArrowLeft, Download, Edit } from "lucide-react";
import { TemplateWorkflowBoard } from "@/components/templates/TemplateWorkflowBoard";
import { WorkPackageService, Logger } from '@/services/workPackageService';
import { TemplateData, StandardWorkPackage } from '@/types/workpackage';
import { BudgetOverviewCard } from "@/components/mandates/BudgetOverviewCard";

export default function MandateBoard() {
  const { id } = useParams();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const sb: any = supabase;
  
  const [mandateData, setMandateData] = useState<any>(null);
  const [templateData, setTemplateData] = useState<TemplateData | null>(null);
  const [matterTemplateId, setMatterTemplateId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [workPackages, setWorkPackages] = useState<StandardWorkPackage[]>([]);

  /**
   * Merges template work packages with WIP tracking data from mandate_work_packages
   * @param templateWorkPackages - Work packages from matter_templates.phases
   * @param mandateId - Current mandate ID
   * @returns Work packages enriched with wip_total_billed and wip_last_updated_at
   */
  const mergeWorkPackagesWithWIP = async (
    templateWorkPackages: StandardWorkPackage[],
    mandateId: string
  ): Promise<StandardWorkPackage[]> => {
    // Fetch all mandate_work_packages for this mandate
    const { data: dbWorkPackages, error } = await sb
      .from('mandate_work_packages')
      .select('work_package_id, wip_total_billed, wip_last_updated_at, pricing_details')
      .eq('mandate_id', mandateId) as { 
        data: Array<{
          work_package_id: string;
          wip_total_billed: number | null;
          wip_last_updated_at: string | null;
          pricing_details: any;
        }> | null;
        error: any;
      };

    if (error) {
      Logger.error('Error fetching mandate work packages for WIP merge:', error);
      // Return template data unchanged on error
      return templateWorkPackages;
    }

    // Create lookup map: work_package_id -> WIP data
    const wipLookup = new Map(
      (dbWorkPackages || []).map(dbWP => [
        dbWP.work_package_id,
        {
          wip_total_billed: dbWP.wip_total_billed || 0,
          wip_last_updated_at: dbWP.wip_last_updated_at,
          // Also merge indicative_amount from DB if it exists
          indicative_amount: dbWP.pricing_details?.indicative_amount
        }
      ])
    );

    Logger.log('Merging WIP data', {
      templateWPCount: templateWorkPackages.length,
      dbWPCount: dbWorkPackages?.length || 0,
      matchedCount: wipLookup.size
    });

    // Merge WIP data into template work packages
    return templateWorkPackages.map(templateWP => {
      const wipData = wipLookup.get(templateWP.id);
      
      if (!wipData) {
        // No DB record yet - use defaults
        return {
          ...templateWP,
          wip_total_billed: 0,
          wip_last_updated_at: null
        };
      }

      // Merge WIP data and indicative_amount from DB (DB takes precedence)
      return {
        ...templateWP,
        wip_total_billed: wipData.wip_total_billed,
        wip_last_updated_at: wipData.wip_last_updated_at,
        pricing_details: {
          ...templateWP.pricing_details,
          indicative_amount: wipData.indicative_amount ?? templateWP.pricing_details?.indicative_amount
        }
      };
    });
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
          mandate.id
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
        // Create default empty template structure for fallback
        setTemplateData({
          buckets: [],
          workPackages: []
        });
        setWorkPackages([]);
        // No template found, using empty structure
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
          title: "Fehler beim Speichern",
          description: "Das Template konnte nicht gespeichert werden.",
          variant: "destructive"
        });
        return;
      }

      Logger.log("Template saved successfully");
      setTemplateData(data);
      
      toast({
        title: "Template gespeichert",
        description: "Ihre Änderungen wurden erfolgreich gespeichert."
      });
      
    } catch (error) {
      Logger.error("Unexpected error saving template", error);
      toast({
        title: "Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten.",
        variant: "destructive"
      });
    }
  };

  const navigateToTemplateEdit = () => {
    if (matterTemplateId) {
      navigate(`/template-workflow/${matterTemplateId}?templateType=matter&mandate=${id}`);
    } else {
      toast({
        title: "Kein Template gefunden",
        description: "Für dieses Mandat ist kein Template verfügbar.",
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
            <div className="text-center">Lade Mandatsdaten...</div>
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
            <div className="text-center">Mandat nicht gefunden</div>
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
                  Zurück zu Mandaten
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
                    Matter Type: {mandateData.matter_type || "Allgemein"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {matterTemplateId && (
                  <Button variant="outline" onClick={navigateToTemplateEdit}>
                    <Edit className="h-4 w-4 mr-2" />
                    Template bearbeiten
                  </Button>
                )}
                <Button variant="outline" onClick={() => window.print()}>
                  <Download className="h-4 w-4 mr-2" />
                  Drucken
                </Button>
              </div>
            </div>

            {/* Budget Overview */}
            {workPackages.length > 0 && (
              <BudgetOverviewCard workPackages={workPackages} />
            )}

            {/* Template Workflow Board */}
            {templateData ? (
              <TemplateWorkflowBoard
                templateId={matterTemplateId || 'mandate-board'}
                templateData={templateData}
                mandateId={id} // Pass mandateId for individual work package storage
                onSave={handleTemplateSave}
                readOnly={false}
              />
            ) : (
              <div className="text-center text-muted-foreground py-8">
                <p>Kein Template für dieses Mandat gefunden.</p>
                <p className="text-sm mt-2">
                  Erstellen Sie ein Template, um die Arbeitspaket-Struktur zu definieren.
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}