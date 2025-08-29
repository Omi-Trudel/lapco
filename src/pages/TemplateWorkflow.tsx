import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { TemplateWorkflowBoard } from "@/components/templates/TemplateWorkflowBoard";
import { ArrowLeft, Save } from "lucide-react";

interface BucketTemplate {
  id: string;
  title: string;
  position: number;
  color: string;
}

interface WorkPackageTemplate {
  id: string;
  title: string;
  description: string;
  fee_model: "Aufwand" | "Festpreis" | "Cap";
  bucket_id: string;
  position: number;
  in_scope: string[];
  out_of_scope: string[];
  assumptions: string;
}

interface TemplateWorkflowData {
  buckets: BucketTemplate[];
  workPackages: WorkPackageTemplate[];
}

export default function TemplateWorkflow() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { toast } = useToast();
  
  const [templateData, setTemplateData] = useState<TemplateWorkflowData | null>(null);
  const [templateInfo, setTemplateInfo] = useState<any>(null);
  const [loadingTemplate, setLoadingTemplate] = useState(true);
  const [userOrganization, setUserOrganization] = useState<string | null>(null);

  const isNewTemplate = id === "new";

  useEffect(() => {
    document.title = isNewTemplate ? "Neues Template Workflow" : "Template Workflow";
  }, [isNewTemplate]);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      checkUserOrganization();
      if (!isNewTemplate && id) {
        loadTemplateData();
      } else {
        setLoadingTemplate(false);
      }
    }
  }, [user, id, isNewTemplate]);

  const checkUserOrganization = async () => {
    try {
      const { data: orgUsers } = await supabase
        .from('organization_users')
        .select('organization_id, role')
        .eq('user_id', user?.id)
        .single();

      if (orgUsers) {
        setUserOrganization(orgUsers.organization_id);
      }
    } catch (error) {
      console.error('Error checking user organization:', error);
    }
  };

  const loadTemplateData = async () => {
    if (!id) return;
    
    setLoadingTemplate(true);
    try {
      // Try to load from different template tables
      let templateResult = null;
      
      // First try personal templates
      const { data: personalTemplate } = await supabase
        .from('personal_templates')
        .select('*')
        .eq('id', id)
        .single();
      
      if (personalTemplate) {
        templateResult = personalTemplate;
      } else {
        // Try company templates
        const { data: companyTemplate } = await supabase
          .from('company_templates')
          .select('*')
          .eq('id', id)
          .single();
        
        if (companyTemplate) {
          templateResult = companyTemplate;
        } else {
          // Try system templates
          const { data: systemTemplate } = await supabase
            .from('system_templates')
            .select('*')
            .eq('id', id)
            .single();
          
          if (systemTemplate) {
            templateResult = systemTemplate;
          }
        }
      }

      if (templateResult) {
        setTemplateInfo(templateResult);
        
        // Parse workflow data from phases field or create default
        const phases = templateResult.phases || [];
        if (phases.length > 0 && phases[0].workflow) {
          setTemplateData(phases[0].workflow);
        } else {
          // Create default workflow structure
          const defaultData: TemplateWorkflowData = {
            buckets: [{
              id: `bucket-${Date.now()}`,
              title: "Bucket 1",
              position: 0,
              color: "bg-blue-100 border-blue-200"
            }],
            workPackages: [{
              id: `wp-${Date.now()}`,
              title: "Neues Arbeitspaket",
              description: "Beschreibung des Arbeitspakets",
              fee_model: "Aufwand",
              bucket_id: `bucket-${Date.now()}`,
              position: 0,
              in_scope: [],
              out_of_scope: [],
              assumptions: ""
            }]
          };
          setTemplateData(defaultData);
        }
      } else {
        toast({
          title: "Template nicht gefunden",
          description: "Das angegebene Template konnte nicht geladen werden.",
          variant: "destructive"
        });
        navigate('/admin');
      }
    } catch (error) {
      console.error('Error loading template:', error);
      toast({
        title: "Fehler beim Laden",
        description: "Das Template konnte nicht geladen werden.",
        variant: "destructive"
      });
    } finally {
      setLoadingTemplate(false);
    }
  };

  const handleSaveWorkflow = async (data: TemplateWorkflowData) => {
    if (!userOrganization || (!isNewTemplate && !templateInfo)) {
      toast({
        title: "Fehler",
        description: "Keine Organisation oder Template-Information gefunden.",
        variant: "destructive"
      });
      return;
    }

    try {
      if (isNewTemplate) {
        // Create new template with workflow data
        const newTemplate = {
          organization_id: userOrganization,
          owner_id: user?.id,
          name: "Neues Workflow Template",
          description: "Template mit Workflow Board erstellt",
          mandate_type: 'contract' as any,
          status: 'draft' as any,
          phases: [{
            workflow: data
          }] as any
        };

        const { data: result, error } = await supabase
          .from('personal_templates')
          .insert(newTemplate)
          .select()
          .single();

        if (error) throw error;

        toast({
          title: "Template erstellt",
          description: "Neues Template wurde erfolgreich erstellt."
        });

        // Navigate to the newly created template
        navigate(`/template-workflow/${result.id}`);
      } else {
        // Update existing template
        const updatedPhases = templateInfo.phases || [];
        updatedPhases[0] = { ...updatedPhases[0], workflow: data };

        // Determine which table to update based on template structure
        let error = null;
        if (templateInfo.created_by && !templateInfo.owner_id) {
          const { error: updateError } = await supabase
            .from('company_templates')
            .update({ phases: updatedPhases })
            .eq('id', id);
          error = updateError;
        } else if (!templateInfo.created_by && !templateInfo.owner_id) {
          const { error: updateError } = await supabase
            .from('system_templates')
            .update({ phases: updatedPhases })
            .eq('id', id);
          error = updateError;
        } else {
          const { error: updateError } = await supabase
            .from('personal_templates')
            .update({ phases: updatedPhases })
            .eq('id', id);
          error = updateError;
        }

        if (error) throw error;

        toast({
          title: "Template aktualisiert",
          description: "Workflow wurde erfolgreich gespeichert."
        });
      }
      
      setTemplateData(data);
    } catch (error) {
      console.error('Error saving workflow:', error);
      toast({
        title: "Fehler beim Speichern",
        description: "Das Workflow konnte nicht gespeichert werden.",
        variant: "destructive"
      });
    }
  };

  if (loading || loadingTemplate) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 p-6">
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button 
                  variant="outline" 
                  onClick={() => navigate('/admin?tab=templates')} 
                  className="flex items-center gap-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Vorlagen
                </Button>
                <div>
                  <h1 className="text-3xl font-bold text-legal-gray">
                    {isNewTemplate ? "Neues Template Workflow" : templateInfo?.name || "Template Workflow"}
                  </h1>
                  <p className="text-muted-foreground">
                    {isNewTemplate 
                      ? "Erstelle ein neues Template mit Workflow Board"
                      : "Bearbeite das Template Workflow Board"
                    }
                  </p>
                </div>
              </div>
            </div>

            {/* Workflow Board */}
            <TemplateWorkflowBoard
              templateId={id || "new"}
              templateData={templateData || undefined}
              onSave={handleSaveWorkflow}
              readOnly={false}
            />
          </div>
        </main>
      </div>
    </div>
  );
}