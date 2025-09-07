import { useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { TemplateWorkflowBoard } from "@/components/templates/TemplateWorkflowBoard";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Save } from "lucide-react";
import { toast } from "sonner";

export default function TemplateWorkflow() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const templateType = searchParams.get('templateType'); // 'matter', 'company', 'personal', 'system' or null
  const mandateId = searchParams.get('mandate');
  const [templateData, setTemplateData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);

  useEffect(() => {
    if (!user || !id) return;
    
    const loadTemplate = async () => {
      try {
        let data = null;
        let error = null;

        // If this is a matter template context
        if (templateType === 'matter') {
          const { data: matterData, error: matterError } = await supabase
            .from('matter_templates')
            .select('*')
            .eq('id', id)
            .maybeSingle();

          if (matterError) {
            console.error('Error loading matter template:', matterError);
            error = matterError;
          } else if (matterData) {
            data = { ...matterData, template_type: 'matter' };
            
            // Check if user has edit permissions for this matter template
            const { data: mandate } = await supabase
              .from('mandates')
              .select('owner_id')
              .eq('id', matterData.mandate_id)
              .maybeSingle();
            
            setIsReadOnly(mandate?.owner_id !== user.id);
          } else {
            console.log('No matter template found with ID:', id);
            error = matterError;
          }
        } else {
          // Regular admin template loading - use templateType to determine which table to query
          if (templateType === 'personal') {
            const { data: personalData, error: personalError } = await supabase
              .from('personal_templates')
              .select('*')
              .eq('id', id)
              .eq('owner_id', user.id)
              .single();

            if (personalData) {
              data = { ...personalData, template_type: 'personal' };
            } else {
              error = personalError;
            }
          } else if (templateType === 'company') {
            const { data: companyData, error: companyError } = await supabase
              .from('company_templates')
              .select('*')
              .eq('id', id)
              .single();

            if (companyData) {
              data = { ...companyData, template_type: 'company' };
            } else {
              error = companyError;
            }
          } else if (templateType === 'system') {
            const { data: systemData, error: systemError } = await supabase
              .from('system_templates')
              .select('*')
              .eq('id', id)
              .single();

            if (systemData) {
              data = { ...systemData, template_type: 'system' };
            } else {
              error = systemError;
            }
          } else {
            // Fallback: try all template types
            const { data: personalData, error: personalError } = await supabase
              .from('personal_templates')
              .select('*')
              .eq('id', id)
              .eq('owner_id', user.id)
              .single();

            if (personalData) {
              data = { ...personalData, template_type: 'personal' };
            } else {
              const { data: companyData, error: companyError } = await supabase
                .from('company_templates')
                .select('*')
                .eq('id', id)
                .single();

              if (companyData) {
                data = { ...companyData, template_type: 'company' };
              } else {
                const { data: systemData, error: systemError } = await supabase
                  .from('system_templates')
                  .select('*')
                  .eq('id', id)
                  .single();

                if (systemData) {
                  data = { ...systemData, template_type: 'system' };
                } else {
                  error = personalError || companyError || systemError;
                }
              }
            }
          }
        }

        if (error && !data) {
          throw error;
        }

        console.log('Template loaded:', data);
        console.log('Template phases structure:', data?.phases);
        setTemplateData(data);
      } catch (error) {
        console.error('Error loading template:', error);
        toast.error('Fehler beim Laden der Vorlage');
        if (templateType === 'matter') {
          navigate(`/mandates/${mandateId}`);
        } else {
          navigate('/vorlagen');
        }
      } finally {
        setLoading(false);
      }
    };

    loadTemplate();
  }, [id, user, templateType, mandateId]);

  const handleSave = async (data: { buckets: any[]; workPackages: any[] }) => {
    if (!templateData) return;
    
    setSaving(true);
    try {
      let tableName;
      
      if (templateData.template_type === 'matter') {
        tableName = 'matter_templates';
      } else {
        tableName = `${templateData.template_type}_templates`;
      }
      
      const { error } = await supabase
        .from(tableName)
        .update({ 
          phases: data,
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (error) throw error;

      setTemplateData({ ...templateData, phases: data });
      toast.success('Vorlage erfolgreich gespeichert');
    } catch (error) {
      console.error('Error saving template:', error);
      toast.error('Fehler beim Speichern der Vorlage');
    } finally {
      setSaving(false);
    }
  };

  const handleGoBack = () => {
    const source = searchParams.get('source');
    if (templateType === 'matter' && mandateId) {
      navigate(`/mandates/${mandateId}`);
    } else if (source === 'admin') {
      navigate('/admin?tab=templates');
    } else {
      navigate('/vorlagen');
    }
  };

  if (loading) {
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

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <Button 
                  variant="outline" 
                  onClick={handleGoBack}
                  className="flex items-center gap-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {templateType === 'matter' ? 'Zum Mandat' : 'Zurück'}
                </Button>
                <div>
                  <h1 className="text-2xl font-bold text-legal-gray">
                    {templateData?.name || 'Template Workflow'}
                  </h1>
                  <p className="text-muted-foreground">
                    {templateType === 'matter' 
                      ? 'Bearbeiten Sie die Workflow-Struktur für dieses Mandat'
                      : 'Bearbeiten Sie die Workflow-Struktur für diese Vorlage'
                    }
                  </p>
                </div>
              </div>
              
              {!isReadOnly && (
                <Button 
                  onClick={() => handleSave(templateData?.phases || { buckets: [], workPackages: [] })}
                  disabled={saving}
                  className="flex items-center gap-2"
                >
                  <Save className="h-4 w-4" />
                  {saving ? 'Speichern...' : 'Speichern'}
                </Button>
              )}
            </div>

            <TemplateWorkflowBoard
              templateId={id!}
              templateData={(() => {
                console.log('Transforming template data for board:', templateData);
                
                // Handle company template nested structure
                if (templateData?.phases?.phases && templateData?.phases?.workPackages) {
                  const transformedData = {
                    buckets: templateData.phases.phases || [],
                    workPackages: templateData.phases.workPackages || []
                  };
                  console.log('Using company template structure:', transformedData);
                  return transformedData;
                }
                
                // Handle direct phases structure
                if (templateData?.phases) {
                  console.log('Using direct phases structure:', templateData.phases);
                  return templateData.phases;
                }
                
                // Fallback
                const fallback = { buckets: [], workPackages: [] };
                console.log('Using fallback structure:', fallback);
                return fallback;
              })()}
              onSave={handleSave}
              readOnly={templateData?.template_type === 'system' || isReadOnly}
            />
          </div>
        </main>
      </div>
    </div>
  );
}