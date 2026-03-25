import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { OrganizationGuard } from "@/components/shared/OrganizationGuard";
import { RFPStartpoint } from "@/components/rfp/RFPStartpoint";
import { RFPStructure } from "@/components/rfp/RFPStructure";
import { RFPSettings } from "@/components/rfp/RFPSettings";
import { InviteLawFirms } from "@/components/rfp/InviteLawFirms";
import { RFPReviewSend } from "@/components/rfp/RFPReviewSend";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export default function RFPCreation() {
  const { t } = useTranslation(['rfp', 'common']);
  
  const steps = [
    { id: 1, title: t('rfp:steps.startpoint'), component: RFPStartpoint },
    { id: 2, title: t('rfp:steps.structuring'), component: RFPStructure },
    { id: 3, title: t('rfp:steps.settings'), component: RFPSettings },
    { id: 4, title: t('rfp:steps.lawFirmInvitation'), component: InviteLawFirms },
    { id: 5, title: t('rfp:steps.reviewAndSend'), component: RFPReviewSend },
  ];
  const [searchParams] = useSearchParams();
  const mandateId = searchParams.get('mandateId');
  const rfpIdParam = searchParams.get('rfpId');
  const stepParam = searchParams.get('step');
  const [currentStep, setCurrentStep] = useState(stepParam ? parseInt(stepParam) : 1);
  const [rfpData, setRFPData] = useState({});
  const [rfpId, setRFPId] = useState<string | null>(rfpIdParam);
  const [mandateTitle, setMandateTitle] = useState<string>('');
  const { toast } = useToast();

  const CurrentStepComponent = steps.find(step => step.id === currentStep)?.component || RFPStartpoint;
  const progress = ((currentStep - 1) / (steps.length - 1)) * 100;

  // Load existing RFP data on component mount - only when rfpId is provided
  useEffect(() => {
    if (rfpIdParam) {
      // Editing existing RFP - load by ID
      loadExistingRFPById(rfpIdParam);
    }
    // Do NOT auto-load RFPs when only mandateId is provided (new RFP creation)
  }, [rfpIdParam]);

  // Handle step parameter from URL separately  
  useEffect(() => {
    if (stepParam) {
      const step = parseInt(stepParam);
      if (step >= 1 && step <= steps.length) {
        setCurrentStep(step);
      }
    }
  }, [stepParam, steps.length]);

  // Load mandate title
  useEffect(() => {
    const loadMandateTitle = async () => {
      let targetMandateId = mandateId;
      
      // If no mandateId from URL, try to get it from rfpData.selectedMandate
      if (!targetMandateId && (rfpData as any)?.selectedMandate?.id) {
        targetMandateId = (rfpData as any).selectedMandate.id;
      }
      
      if (targetMandateId) {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) return;

          // Remove owner_id filter to allow org admins/members to see titles
          const { data: mandate, error } = await supabase
            .from('mandates')
            .select('title')
            .eq('id', targetMandateId)
            .maybeSingle();

          if (error) {
            console.error('Error loading mandate:', error);
            return;
          }

          if (mandate) {
            setMandateTitle(mandate.title);
          }
        } catch (error) {
          console.error('Error loading mandate title:', error);
        }
      }
    };

    loadMandateTitle();
  }, [mandateId, (rfpData as any)?.selectedMandate?.id]);

  const loadMandateTitleById = async (mandateId: string) => {
    try {
      const { data: mandate, error } = await supabase
        .from('mandates')
        .select('title')
        .eq('id', mandateId)
        .maybeSingle();

      if (error) {
        console.error('Error loading mandate by ID:', error);
        return;
      }

      if (mandate) {
        setMandateTitle(mandate.title);
      }
    } catch (error) {
      console.error('Error loading mandate title by ID:', error);
    }
  };

  const loadExistingRFPById = async (rfpId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Load RFP by ID

      const { data: existingRFP, error } = await supabase
        .from('rfps')
        .select('*')
        .eq('id', rfpId)
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Error loading RFP by ID:', error);
        return;
      }

      if (existingRFP) {
        // Found existing RFP by ID
        setRFPId(existingRFP.id);
        setRFPData(existingRFP.step_data || {});
        // Only set step from database if no step parameter in URL
        if (!stepParam) {
          setCurrentStep(existingRFP.current_step || 1);
        }
        
        // Load mandate title for existing RFP
        if (existingRFP.mandate_id && !mandateTitle) {
          loadMandateTitleById(existingRFP.mandate_id);
        }
      }
    } catch (error) {
      console.error('Error loading existing RFP by ID:', error);
    }
  };

  const loadExistingRFP = async () => {
    // This function is no longer used - we only load RFPs by specific ID
    // when editing, not when creating new RFPs
    // No longer loading existing RFPs in new mode
  };

  const saveRFPData = async (newData: any, step?: number, forceCreate: boolean = false) => {
    const currentMandateId = mandateId || newData.mandateId;
    // Save RFP data to database
    if (!currentMandateId && !rfpId) {
      // No mandateId yet — persist locally so Step 1 data isn't lost
      const updatedData = { ...rfpData, ...newData };
      setRFPData(updatedData);
      console.info('[RFP] No mandateId yet, data saved locally only');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        // No authenticated user, cannot save
        return;
      }

      const updatedData = { ...rfpData, ...newData };
      const currentStepToSave = step || currentStep;

      // Prepare RFP data for saving

      // Look for existing RFP for this mandate if no rfpId exists
      if (!rfpId && !forceCreate) {
        const { data: existingRFP, error: existingError } = await supabase
          .from('rfps')
          .select('id')
          .eq('mandate_id', currentMandateId)
          .eq('user_id', user.id)
          .eq('status', 'open')
          .maybeSingle();

        if (existingError) {
          // Error checking for existing RFP
        } else if (existingRFP) {
          // Found existing RFP, updating
          setRFPId(existingRFP.id);
          
          // Update existing RFP
          const { error } = await supabase
            .from('rfps')
            .update({
              step_data: updatedData,
              current_step: currentStepToSave,
              updated_at: new Date().toISOString()
            })
            .eq('id', existingRFP.id);

          if (error) throw error;
          // Successfully updated existing RFP
          setRFPData(updatedData);
          return;
        }
      }

      if (rfpId && !forceCreate) {
        // Update existing RFP
        const { error } = await supabase
          .from('rfps')
          .update({
            step_data: updatedData,
            current_step: currentStepToSave,
            updated_at: new Date().toISOString()
          })
          .eq('id', rfpId);

        if (error) throw error;
        // Successfully updated RFP
      } else {
        // Create new RFP 
        const { data: newRFP, error } = await supabase
          .from('rfps')
          .insert({
            mandate_id: currentMandateId,
            user_id: user.id,
            step_data: updatedData,
            current_step: currentStepToSave,
            status: 'open'
          })
          .select()
          .maybeSingle();

        if (error) throw error;
        if (newRFP) {
          setRFPId(newRFP.id);
          // Successfully created new RFP
          // Update URL to include the new RFP ID
          const newUrl = new URL(window.location.href);
          newUrl.searchParams.set('rfpId', newRFP.id);
          window.history.replaceState({}, '', newUrl.toString());
        }
      }
      
      // Update local state to ensure UI reflects saved data
      setRFPData(updatedData);
    } catch (error) {
      console.error('Error saving RFP data:', error);
      toast({
        title: t('rfp:saveError'),
        description: t('rfp:saveErrorDesc'),
        variant: "destructive"
      });
    }
  };

  const handleNextStep = async (data: any) => {
    // Handle next step in RFP creation process
    
    // Merge new data with existing data
    const updatedData = { ...rfpData, ...data };
    // Merge new data with existing data
    setRFPData(updatedData);
    
    // Always save data including mandate info - force create when no existing RFP
    const dataToSave = {
      ...updatedData,
      mandateId: mandateId || data.mandateId
    };
    
    // Prepare data to save
    
    // Check if we should skip to a specific step
    if (data.startWithStep) {
      const newStep = data.startWithStep;
      // Jump to specific step
      setCurrentStep(newStep);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      await saveRFPData(dataToSave, newStep, !rfpId);
    } else if (currentStep < steps.length) {
      const newStep = currentStep + 1;
      // Move to next step
      setCurrentStep(newStep);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      await saveRFPData(dataToSave, newStep, !rfpId);
    }
  };

  const handlePrevStep = async () => {
    if (currentStep > 1) {
      const newStep = currentStep - 1;
      setCurrentStep(newStep);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      // Save all current data including mandate info when going back
      const dataToSave = {
        ...rfpData,
        mandateId: mandateId
      };
      await saveRFPData(dataToSave, newStep);
    }
  };

  const handleStepNavigation = async (stepId: number) => {
    // Preserve current data when navigating to any step
    setCurrentStep(stepId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const dataToSave = {
      ...rfpData,
      mandateId: mandateId
    };
    await saveRFPData(dataToSave, stepId);
  };

  const handleSave = async (partialData?: any) => {
    const updatedData = { ...rfpData, ...(partialData || {}) };
    const dataToSave = {
      ...updatedData,
      mandateId: mandateId || updatedData.mandateId
    };
    await saveRFPData(dataToSave, undefined, !rfpId);
    toast({
      title: t('rfp:saveSuccess'),
      description: t('rfp:saveSuccessDesc'),
    });
  };
  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <OrganizationGuard>
            <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-legal-gray mb-2">{t('rfp:creation.title')}</h1>
              {mandateTitle && (
                <div className="mb-2">
                  <span className="text-sm text-muted-foreground">{t('rfp:creation.mandate')}: </span>
                  <span className="font-medium text-legal-gray">{mandateTitle}</span>
                </div>
              )}
              <p className="text-muted-foreground">{t('rfp:creation.description')}</p>
            </div>

            {/* Progress Card */}
            <Card className="p-6 mt-8 shadow-card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-legal-gray">
                  {t('rfp:creation.step')} {currentStep} {t('rfp:creation.of')} {steps.length}: {steps[currentStep - 1]?.title}
                </h2>
                <span className="text-sm text-muted-foreground">{Math.round(progress)}% {t('rfp:creation.completed')}</span>
              </div>
              <Progress value={progress} className="h-2" />
              
              {/* Step Navigation */}
              <div className="flex items-center gap-2 mt-4 overflow-x-auto">
                {steps.map((step) => (
                  <div
                    key={step.id}
                    onClick={() => handleStepNavigation(step.id)}
                    className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs whitespace-nowrap cursor-pointer transition-all hover:scale-105 ${
                      step.id === currentStep
                        ? "bg-primary text-primary-foreground"
                        : step.id < currentStep
                        ? "bg-accent text-accent-foreground hover:bg-accent/80"
                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                    }`}
                  >
                    <span className="font-medium">{step.id}</span>
                    <span>{step.title}</span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Current Step Content */}
            {currentStep === steps.length ? (
              <RFPReviewSend
                data={rfpData}
                rfpId={rfpId || undefined}
                onNext={handleNextStep}
                onPrev={handlePrevStep}
                onSave={handleSave}
                isFirstStep={currentStep === 1}
                isLastStep={currentStep === steps.length}
              />
            ) : (
            <CurrentStepComponent
              data={rfpData}
              {...((currentStep === 2 || currentStep === 3) && { mandateTitle })}
              onNext={handleNextStep}
              onPrev={handlePrevStep}
              onSave={handleSave}
              isFirstStep={currentStep === 1}
              isLastStep={currentStep === steps.length}
            />
             )}
          </div>
          </OrganizationGuard>
        </main>
      </div>
    </div>
  );
}