import { useState } from "react";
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

const steps = [
  { id: 1, title: "Startpunkt", component: RFPStartpoint },
  { id: 2, title: "AI Smart Scoping", component: AISmartScoping },
  { id: 3, title: "Strukturierung", component: RFPStructure },
  { id: 4, title: "Einstellungen", component: RFPSettings },
  { id: 5, title: "Kanzlei-Einladung", component: InviteLawFirms },
  { id: 6, title: "Review & Versand", component: RFPReviewSend },
];

export default function RFPCreation() {
  const [currentStep, setCurrentStep] = useState(1);
  const [rfpData, setRFPData] = useState({});

  const CurrentStepComponent = steps.find(step => step.id === currentStep)?.component || RFPStartpoint;
  const progress = ((currentStep - 1) / (steps.length - 1)) * 100;

  const handleNextStep = (data: any) => {
    setRFPData(prev => ({ ...prev, ...data }));
    
    // Check if we should skip to a specific step
    if (data.startWithStep) {
      setCurrentStep(data.startWithStep);
    } else if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleStepNavigation = (stepId: number) => {
    // Preserve current data when navigating to any step
    setCurrentStep(stepId);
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
            <CurrentStepComponent
              data={rfpData}
              onNext={handleNextStep}
              onPrev={handlePrevStep}
              isFirstStep={currentStep === 1}
              isLastStep={currentStep === steps.length}
            />
          </div>
        </main>
      </div>
    </div>
  );
}