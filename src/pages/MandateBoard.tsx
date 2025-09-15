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

interface TemplateData {
  buckets: any[];
  workPackages: any[];
}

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
        setTemplateData(templateData);
        // Template data loaded successfully
      } else {
        // Create default empty template structure for fallback
        setTemplateData({
          buckets: [],
          workPackages: []
        });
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
    let templateRecord = null;
    
    // Try to find template data in priority order
    if (mandate.template_id) {
      // First try matter_template
      const { data: matterTemplate } = await sb
        .from("matter_templates")
        .select("*")
        .eq("id", mandate.template_id)
        .maybeSingle();
        
      if (matterTemplate) {
        templateRecord = matterTemplate;
        setMatterTemplateId(matterTemplate.id);
        // Found linked matter template
      }
    }
    
    // If no direct template_id, check for matter template by mandate_id
    if (!templateRecord) {
      const { data: matterTemplate } = await sb
        .from("matter_templates")
        .select("*")
        .eq("mandate_id", mandate.id)
        .maybeSingle();
        
      if (matterTemplate) {
        templateRecord = matterTemplate;
        setMatterTemplateId(matterTemplate.id);
        // Found matter template by mandate_id
      }
    }
    
    // Parse template phases data
    if (templateRecord?.phases) {
      return parseTemplatePhases(templateRecord.phases);
    }
    
    return null;
  };

  const parseTemplatePhases = (templatePhases: any): TemplateData => {
    // Process template phases
    
    let buckets = [];
    let workPackages = [];
    
    if (templatePhases.buckets && templatePhases.workPackages) {
      // Modern template structure
      buckets = templatePhases.buckets || [];
      workPackages = (templatePhases.workPackages || []).map((wp: any) => {
        console.log('🔍 MandateBoard: Parsing work package from DB', {
          id: wp.id,
          title: wp.title,
          inScope: wp.in_scope,
          outOfScope: wp.out_of_scope,
          inScopeType: typeof wp.in_scope,
          outOfScopeType: typeof wp.out_of_scope
        });
        
        return {
          ...wp,
          // Ensure arrays are properly initialized even if null/undefined
          in_scope: Array.isArray(wp.in_scope) ? [...wp.in_scope] : [],
          out_of_scope: Array.isArray(wp.out_of_scope) ? [...wp.out_of_scope] : [],
          questions: Array.isArray(wp.questions) ? [...wp.questions] : []
        };
      });
    } else if (Array.isArray(templatePhases)) {
      // Legacy phases array structure
      buckets = templatePhases.map((phase: any, index: number) => ({
        id: phase.id || `phase-${index}`,
        title: phase.title || phase.name || `Phase ${index + 1}`,
        position: phase.position ?? index,
        color: `bg-blue-${100 + (index * 50)} border-blue-${200 + (index * 50)}`
      }));
      
      // Extract work packages from phases
      templatePhases.forEach((phase: any, phaseIndex: number) => {
        if (phase.workPackages && Array.isArray(phase.workPackages)) {
          phase.workPackages.forEach((wp: any, wpIndex: number) => {
            workPackages.push({
              id: wp.id || `wp-${phaseIndex}-${wpIndex}`,
              title: wp.title || wp.name || "Arbeitspaket",
              description: wp.description || "",
              fee_model: wp.fee_model || wp.pricing || "Aufwand",
              bucket_id: phase.id || `phase-${phaseIndex}`,
              position: wp.position ?? wpIndex,
              in_scope: Array.isArray(wp.in_scope) ? [...wp.in_scope] : [],
              out_of_scope: Array.isArray(wp.out_of_scope) ? [...wp.out_of_scope] : [],
              questions: wp.questions || [],
              assumptions: wp.assumptions || "",
              pricing_details: wp.pricing_details || {
                currency: 'EUR',
                hourly_rates: {},
                total_amount: wp.total_amount || null,
                cap_amount: wp.cap_amount || null,
              }
            });
          });
        }
      });
    } else if (templatePhases.phases && templatePhases.workPackages) {
      // Alternative structure
      buckets = templatePhases.phases || [];
      workPackages = (templatePhases.workPackages || []).map((wp: any) => ({
        ...wp,
        // Ensure arrays are properly initialized and cloned
        in_scope: Array.isArray(wp.in_scope) ? [...wp.in_scope] : [],
        out_of_scope: Array.isArray(wp.out_of_scope) ? [...wp.out_of_scope] : [],
        questions: Array.isArray(wp.questions) ? [...wp.questions] : []
      }));
    }
    
    // Template data parsed successfully
    
    return { buckets, workPackages };
  };

  const handleTemplateSave = async (data: TemplateData) => {
    if (!matterTemplateId) {
      console.error("No matter template ID found for saving");
      return;
    }
    
    // Create a deep copy to ensure arrays are properly preserved
    const sanitizedData = {
      buckets: data.buckets?.map(bucket => ({ ...bucket })) || [],
      workPackages: data.workPackages?.map(wp => ({
        ...wp,
        // Ensure scope arrays are properly cloned and preserved
        in_scope: Array.isArray(wp.in_scope) ? [...wp.in_scope] : [],
        out_of_scope: Array.isArray(wp.out_of_scope) ? [...wp.out_of_scope] : [],
        // Ensure all other arrays are properly preserved
        questions: Array.isArray(wp.questions) ? [...wp.questions] : []
      })) || []
    };
    
    console.log('🔍 MandateBoard: Saving template data to database', {
      matterTemplateId,
      bucketsCount: sanitizedData.buckets?.length,
      workPackagesCount: sanitizedData.workPackages?.length,
      workPackagesWithScope: sanitizedData.workPackages?.map(wp => ({
        id: wp.id,
        title: wp.title,
        inScope: wp.in_scope,
        outOfScope: wp.out_of_scope,
        inScopeCount: wp.in_scope?.length || 0,
        outOfScopeCount: wp.out_of_scope?.length || 0
      }))
    });
    
    try {
      // Save the template data back to matter_templates
      const { error } = await sb
        .from("matter_templates")
        .update({
          phases: sanitizedData,
          updated_at: new Date().toISOString()
        })
        .eq("id", matterTemplateId);
        
      if (error) {
        throw error;
      }
      
      console.log('🔍 MandateBoard: Successfully saved to database');
      
      // Fetch back the saved data to verify what was actually stored
      const { data: savedData, error: fetchError } = await sb
        .from("matter_templates")
        .select("phases")
        .eq("id", matterTemplateId)
        .single();
      
      if (!fetchError && savedData) {
        console.log('🔍 MandateBoard: Verified data in database after save', {
          workPackagesWithScope: savedData.phases?.workPackages?.map((wp: any) => ({
            id: wp.id,
            title: wp.title,
            inScope: wp.in_scope,
            outOfScope: wp.out_of_scope,
            inScopeCount: wp.in_scope?.length || 0,
            outOfScopeCount: wp.out_of_scope?.length || 0
          }))
        });
      }
      
      // Update local state with the sanitized data
      setTemplateData(sanitizedData);
      
      toast({
        title: "Template gespeichert",
        description: "Die Änderungen wurden erfolgreich gespeichert.",
        variant: "default"
      });
    } catch (error: any) {
      console.error("Error saving template:", error);
      toast({
        title: "Speicherfehler",
        description: error.message || "Fehler beim Speichern des Templates",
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

            {/* Template Workflow Board */}
            {templateData ? (
              <TemplateWorkflowBoard
                templateId={matterTemplateId || 'mandate-board'}
                templateData={templateData}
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