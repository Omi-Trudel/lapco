import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { RFPStartpoint } from "@/components/rfp/RFPStartpoint";
import { AISmartScoping } from "@/components/rfp/AISmartScoping";
import { RFPStructure } from "@/components/rfp/RFPStructure";
import { RFPSettings } from "@/components/rfp/RFPSettings";
import { InviteLawFirms } from "@/components/rfp/InviteLawFirms";
import { RFPReviewSend } from "@/components/rfp/RFPReviewSend";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";

const steps = [
  { id: 1, title: "Startpunkt", component: RFPStartpoint },
  { id: 2, title: "AI Smart Scoping", component: AISmartScoping },
  { id: 3, title: "Strukturierung", component: RFPStructure },
  { id: 4, title: "Einstellungen", component: RFPSettings },
  { id: 5, title: "Kanzlei-Einladung", component: InviteLawFirms },
  { id: 6, title: "Review & Versand", component: RFPReviewSend },
];

export default function RFPCreation() {
  const [searchParams] = useSearchParams();
  const mandateId = searchParams.get('mandateId');
  const rfpIdParam = searchParams.get('rfpId');
  const stepParam = searchParams.get('step');
  const [currentStep, setCurrentStep] = useState(stepParam ? parseInt(stepParam) : 1);
  const [rfpData, setRFPData] = useState({});
  const [rfpId, setRFPId] = useState<string | null>(rfpIdParam);
  const { toast } = useToast();

  const CurrentStepComponent = steps.find(step => step.id === currentStep)?.component || RFPStartpoint;
  const progress = ((currentStep - 1) / (steps.length - 1)) * 100;

  // Load existing RFP data on component mount
  useEffect(() => {
    if (rfpIdParam) {
      loadExistingRFPById(rfpIdParam);
    } else if (mandateId) {
      loadExistingRFP();
    }
  }, [mandateId, rfpIdParam]);

  // Handle step parameter from URL separately  
  useEffect(() => {
    if (stepParam) {
      const step = parseInt(stepParam);
      if (step >= 1 && step <= steps.length) {
        setCurrentStep(step);
      }
    }
  }, [stepParam, steps.length]);

  const loadExistingRFPById = async (rfpId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      console.log('Loading RFP by ID:', rfpId);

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
        console.log('Found existing RFP by ID:', existingRFP);
        setRFPId(existingRFP.id);
        setRFPData(existingRFP.step_data || {});
        // Only set step from database if no step parameter in URL
        if (!stepParam) {
          setCurrentStep(existingRFP.current_step || 1);
        }
      }
    } catch (error) {
      console.error('Error loading existing RFP by ID:', error);
    }
  };

  const loadExistingRFP = async () => {
    if (!mandateId) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      console.log('Loading RFP for mandate:', mandateId);

      const { data: existingRFP, error } = await supabase
        .from('rfps')
        .select('*')
        .eq('mandate_id', mandateId)
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Error loading RFP:', error);
        return;
      }

      if (existingRFP) {
        console.log('Found existing RFP:', existingRFP);
        setRFPId(existingRFP.id);
        setRFPData(existingRFP.step_data || {});
        // Only set step from database if no step parameter in URL
        if (!stepParam) {
          setCurrentStep(existingRFP.current_step || 1);
        }
      } else {
        console.log('No existing RFP found for mandate:', mandateId);
      }
    } catch (error) {
      console.error('Error loading existing RFP:', error);
    }
  };

  const saveRFPData = async (newData: any, step?: number, forceCreate: boolean = false) => {
    const currentMandateId = mandateId || newData.mandateId;
    console.log('saveRFPData called with:', { newData, step, currentMandateId, mandateId, forceCreate });
    if (!currentMandateId) {
      console.log('No mandateId, cannot save - mandateId:', mandateId, 'newData.mandateId:', newData.mandateId);
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.log('No user, cannot save');
        return;
      }

      const updatedData = { ...rfpData, ...newData };
      const currentStepToSave = step || currentStep;

      console.log('Saving RFP data:', {
        updatedData,
        currentStepToSave,
        rfpId,
        mandateId,
        forceCreate
      });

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
        console.log('Successfully updated RFP');
      } else if (forceCreate || (!rfpId && rfpIdParam)) {
        // Create new RFP only when explicitly requested or when editing existing without rfpId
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
          console.log('Successfully created new RFP:', newRFP.id);
        }
      }
      
      // Update local state to ensure UI reflects saved data
      setRFPData(updatedData);
    } catch (error) {
      console.error('Error saving RFP data:', error);
      toast({
        title: "Fehler beim Speichern",
        description: "Die RFP-Daten konnten nicht gespeichert werden.",
        variant: "destructive"
      });
    }
  };

  const handleNextStep = async (data: any) => {
    console.log('handleNextStep called with data:', data);
    console.log('Current mandateId from URL:', mandateId);
    console.log('Current rfpData state:', rfpData);
    
    // Merge new data with existing data
    const updatedData = { ...rfpData, ...data };
    console.log('Updated data after merge:', updatedData);
    setRFPData(updatedData);
    
    // Always save data including mandate info - force create when no existing RFP
    const dataToSave = {
      ...updatedData,
      mandateId: mandateId || data.mandateId
    };
    
    console.log('Data to save:', dataToSave);
    
    // Check if we should skip to a specific step
    if (data.startWithStep) {
      const newStep = data.startWithStep;
      console.log('Jumping to step:', newStep);
      setCurrentStep(newStep);
      await saveRFPData(dataToSave, newStep, !rfpId);
    } else if (currentStep < steps.length) {
      const newStep = currentStep + 1;
      console.log('Moving to next step:', newStep);
      setCurrentStep(newStep);
      await saveRFPData(dataToSave, newStep, !rfpId);
    }
  };

  const handlePrevStep = async () => {
    if (currentStep > 1) {
      const newStep = currentStep - 1;
      setCurrentStep(newStep);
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
    const dataToSave = {
      ...rfpData,
      mandateId: mandateId
    };
    await saveRFPData(dataToSave, stepId);
  };

  const handleSave = async () => {
    const dataToSave = {
      ...rfpData,
      mandateId: mandateId
    };
    await saveRFPData(dataToSave, undefined, !rfpId);
    toast({
      title: "Gespeichert",
      description: "RFP-Daten wurden erfolgreich gespeichert.",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-legal-gray mb-2">RFP Erstellung</h1>
              <p className="text-muted-foreground">Erstellen Sie systematisch Ihre Request for Proposal</p>
            </div>

            {/* Progress Card */}
            <Card className="p-6 mt-8 shadow-card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-legal-gray">
                  Schritt {currentStep} von {steps.length}: {steps[currentStep - 1]?.title}
                </h2>
                <span className="text-sm text-muted-foreground">{Math.round(progress)}% abgeschlossen</span>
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
                onNext={handleNextStep}
                onPrev={handlePrevStep}
                isFirstStep={currentStep === 1}
                isLastStep={currentStep === steps.length}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}