import { useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { MigratedTemplateWorkflowBoard as TemplateWorkflowBoard } from "@/components/templates/MigratedTemplateWorkflowBoard";
import { ConsolidatedDataService, ConsolidatedTemplateService } from "@/services/unified";
import { useAuth } from "@/hooks/useAuth";
import { useOrganizationAdmin } from "@/hooks/useOrganizationAdmin";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Save } from "lucide-react";
import { toast } from "sonner";
import { TemplateData } from "@/types/workpackage";
import { resetTemplateHourlyRates } from "@/utils/resetTemplateHourlyRates";

export default function TemplateWorkflow() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isAdmin } = useOrganizationAdmin();
  const { t } = useTranslation(['templates', 'common']);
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

        // One-time execution: Reset hourly rates for M&A template
        if (id === '8a3676ad-b10f-4fd2-8040-30cf17323874' && templateType === 'personal') {
          const resetResult = await resetTemplateHourlyRates(id, 'personal');
          if (resetResult.success) {
            toast.success(t('workflow.hoursReset', { count: resetResult.updatedCount }));
          }
        }

        // If this is a matter template context
        if (templateType === 'matter') {
          const response = await ConsolidatedDataService.getSingle('matter_templates', id);
          
          if (response.error) {
            console.error('Error loading matter template:', response.error);
            error = response.error;
          } else if (response.data) {
            data = { ...response.data, template_type: 'matter' };
            
            // Check if user has edit permissions for this matter template
            const mandateResponse = await ConsolidatedDataService.getSingle('mandates', response.data.mandate_id, 'owner_id');
            setIsReadOnly(mandateResponse.data?.owner_id !== user.id);
          } else {
            error = 'No matter template found';
          }
        } else {
          // For company templates, only admins can edit
          // For personal templates, only the owner can edit (RLS enforces this)
          if (templateType === 'company') {
            setIsReadOnly(!isAdmin);
          } else {
            setIsReadOnly(false);
          }
          // Use consolidated service for template loading
          const tableMap = {
            personal: 'personal_templates',
            company: 'company_templates', 
            system: 'system_templates'
          };
          
          if (templateType && tableMap[templateType as keyof typeof tableMap]) {
            const tableName = tableMap[templateType as keyof typeof tableMap];
            const response = await ConsolidatedDataService.getSingle(tableName, id);
            
            if (response.data) {
              data = { ...response.data, template_type: templateType };
            } else {
              error = response.error;
            }
          } else {
            // Fallback: try all template types using consolidated service
            const personalResponse = await ConsolidatedDataService.query('personal_templates', {
              filters: { id, owner_id: user.id },
              limit: 1
            });

            if (personalResponse.data && personalResponse.data.length > 0) {
              data = { ...personalResponse.data[0], template_type: 'personal' };
            } else {
              const companyResponse = await ConsolidatedDataService.getSingle('company_templates', id);
              
              if (companyResponse.data) {
                data = { ...companyResponse.data, template_type: 'company' };
              } else {
                const systemResponse = await ConsolidatedDataService.getSingle('system_templates', id);
                
                if (systemResponse.data) {
                  data = { ...systemResponse.data, template_type: 'system' };
                } else {
                  error = 'Template not found in any category';
                }
              }
            }
          }
        }

        if (error && !data) {
          throw new Error(error);
        }

        // Template loaded successfully
        console.log('Template loaded:', { 
          templateType: data?.template_type, 
          currentIsReadOnly: isReadOnly,
          systemCheck: data?.template_type === 'system'
        });
        setTemplateData(data);
      } catch (error) {
        console.error('Error loading template:', error);
        toast.error(t('workflow.loadError'));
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
  }, [id, user, templateType, mandateId, isAdmin]);

  const handleSave = async (data: TemplateData) => {
    if (!templateData) return;
    
    setSaving(true);
    try {
      let tableName;
      
      if (templateData.template_type === 'matter') {
        tableName = 'matter_templates';
      } else {
        tableName = `${templateData.template_type}_templates`;
      }
      
      // DEBUG: Log template save context
      console.log('🔍 [TemplateWorkflow.handleSave] Template editing context detected:', {
        tableName,
        templateId: id,
        templateType: templateData.template_type,
        isTemplateEditing: true,
        bucketsCount: data.buckets?.length,
        workPackagesCount: data.workPackages?.length
      });

      // Ensure questions are properly structured before saving
      const sanitizedData = {
        ...data,
        workPackages: data.workPackages?.map(wp => ({
          ...wp,
          questions: wp.questions?.map(q => ({
            id: q.id,
            text: q.text,
            type: q.type,
            required: q.required || false,
            ...(q.type === 'multiple_choice' && { options: q.options || [] })
          })) || []
        })) || []
      };

      // Use direct template save (no backward sync to mandate work packages)
      const response = await ConsolidatedDataService.update(tableName, id!, { 
        phases: sanitizedData,
        updated_at: new Date().toISOString()
      });

      if (response.error) throw new Error(response.error);

      setTemplateData({ ...templateData, phases: data });
      toast.success(t('workflow.saveSuccess'));
    } catch (error) {
      console.error('Error saving template:', error);
      toast.error(t('workflow.saveError'));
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
                  {templateType === 'matter' ? t('workflow.backToMandate') : t('workflow.backToTemplates')}
                </Button>
                <div>
                  <h1 className="text-2xl font-bold text-legal-gray">
                    {templateData?.name || 'Template Workflow'}
                  </h1>
                  <p className="text-muted-foreground">
                    {templateType === 'matter' 
                      ? t('workflow.editMatterWorkflow')
                      : t('workflow.editTemplateWorkflow')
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
                  {saving ? t('workflow.saving') : t('workflow.save')}
                </Button>
              )}
            </div>

            <TemplateWorkflowBoard
              templateId={id!}
              templateData={(() => {
                // Transform template data for board display
                
                // Handle company template nested structure
                if (templateData?.phases?.phases && templateData?.phases?.workPackages) {
                  const transformedData = {
                    buckets: templateData.phases.phases || [],
                    workPackages: templateData.phases.workPackages || []
                  };
                  // Using company template structure
                  return transformedData;
                }
                
                // Handle direct phases structure
                if (templateData?.phases) {
                  // Using direct phases structure
                  return templateData.phases;
                }
                
                // Fallback
                const fallback = { buckets: [], workPackages: [] };
                // Using fallback structure
                return fallback;
              })()}
              onSave={handleSave}
              readOnly={(() => {
                const finalReadOnly = templateData?.template_type === 'system' || isReadOnly;
                console.log('ReadOnly calculation:', { 
                  templateType: templateData?.template_type, 
                  isReadOnly, 
                  finalReadOnly 
                });
                return finalReadOnly;
              })()}
            />
          </div>
        </main>
      </div>
    </div>
  );
}