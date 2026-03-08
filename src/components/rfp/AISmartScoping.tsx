import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, Zap, AlertCircle, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";

interface AISmartScopingProps {
  data: any;
  onNext: (data: any) => void;
  onPrev: () => void;
  onSave?: (data: any) => void;
  isFirstStep: boolean;
  isLastStep: boolean;
}

export function AISmartScoping({ data, onNext, onPrev, onSave }: AISmartScopingProps) {
  const { toast } = useToast();
  const { t } = useTranslation(['rfp', 'common']);
  const [useAI, setUseAI] = useState(false);
  const [briefText, setBriefText] = useState("");
  const [documents, setDocuments] = useState<File[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedStructure, setGeneratedStructure] = useState<any>(null);

  useEffect(() => {
    if (data) {
      if (data.useAI !== undefined) setUseAI(data.useAI);
      if (data.briefText) setBriefText(data.briefText);
      if (data.generatedStructure) setGeneratedStructure(data.generatedStructure);
    }
  }, [data]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setDocuments(prev => [...prev, ...files]);
  };

  const removeDocument = (index: number) => {
    setDocuments(prev => prev.filter((_, i) => i !== index));
  };

  const generateStructure = async () => {
    if (!briefText && documents.length === 0) {
      toast({
        title: t('aiScoping.inputRequired'),
        description: t('aiScoping.inputRequiredDesc'),
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    
    setTimeout(() => {
      const mockStructure = {
        summary: {
          title: "Kartellrechtliche Prüfung einer strategischen Partnerschaft",
          description: "Rechtliche Bewertung einer geplanten Kooperation im Technologiebereich mit Fokus auf EU-Kartellrecht",
          objectives: [
            "Kartellrechtliche Risikoanalyse",
            "Compliance-Strategie entwickeln",
            "Behördliche Anmeldung prüfen"
          ]
        },
        phases: [
          {
            name: "Phase 1: Initial Assessment",
            description: "Erste rechtliche Einschätzung und Risikoidentifikation",
            duration: "2-3 Wochen",
            deliverables: ["Legal Memo", "Risk Matrix"],
            estimatedHours: "40-60h"
          },
          {
            name: "Phase 2: Detailed Analysis",
            description: "Detaillierte kartellrechtliche Prüfung",
            duration: "4-6 Wochen",
            deliverables: ["Compliance Report", "Filing Strategy"],
            estimatedHours: "80-120h"
          },
          {
            name: "Phase 3: Implementation",
            description: "Umsetzungsbegleitung und Behördenkommunikation",
            duration: "2-4 Wochen",
            deliverables: ["Filing Documents", "Final Report"],
            estimatedHours: "30-50h"
          }
        ],
        suggestedQuestions: [
          "Beschreiben Sie Ihre Erfahrung mit ähnlichen Kartellverfahren in den letzten 3 Jahren",
          "Welche Ressourcen würden Sie für Phase 1 einsetzen (Senior/Junior Mix)?",
          "Haben Sie direkte Kontakte zu den relevanten Kartellbehörden?",
          "Wie bewerten Sie das Risiko einer vertieften Prüfung durch die EU-Kommission?"
        ],
        pricingModel: "phasenbasiert",
        estimatedBudget: "150.000 - 250.000 EUR"
      };
      
      setGeneratedStructure(mockStructure);
      setIsGenerating(false);
      
      toast({
        title: t('aiScoping.analysisComplete'),
        description: t('aiScoping.analysisCompleteDesc'),
      });
    }, 3000);
  };

  const handleNext = () => {
    const { startWithStep, ...dataWithoutStartStep } = data || {};
    const nextData = {
      ...dataWithoutStartStep,
      useAI,
      briefText,
      documents: documents.map(d => d.name),
      generatedStructure
    };
    onNext(nextData);
  };

  return (
    <div className="space-y-6">
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="text-legal-gray flex items-center gap-2">
            <Zap className="h-5 w-5 text-warning" />
            {t('aiScoping.title')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="ai-scoping" className="text-base font-medium">
                {t('aiScoping.enableAI')}
              </Label>
              <p className="text-sm text-muted-foreground mt-1">
                {t('aiScoping.enableAIDesc')}
              </p>
            </div>
            <Switch id="ai-scoping" checked={useAI} onCheckedChange={setUseAI} />
          </div>
        </CardContent>
      </Card>

      {useAI && (
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-legal-gray">{t('aiScoping.inputsTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="brief-text">{t('aiScoping.mandateDescription')}</Label>
              <Textarea
                id="brief-text"
                placeholder={t('aiScoping.mandateDescPlaceholder')}
                value={briefText}
                onChange={(e) => setBriefText(e.target.value)}
                rows={6}
                className="resize-none"
              />
            </div>

            <div className="space-y-2">
              <Label>{t('aiScoping.relevantDocuments')}</Label>
              <div className="border-2 border-dashed border-input rounded-lg p-6 text-center hover:border-primary/50 transition-colors">
                <input type="file" multiple accept=".pdf,.doc,.docx,.txt" onChange={handleFileUpload} className="hidden" id="document-upload" />
                <label htmlFor="document-upload" className="cursor-pointer">
                  <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">{t('aiScoping.clickOrDrag')}</p>
                  <p className="text-xs text-muted-foreground mt-1">{t('aiScoping.fileTypes')}</p>
                </label>
              </div>

              {documents.length > 0 && (
                <div className="space-y-2">
                  {documents.map((doc, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-secondary rounded-lg">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-primary" />
                        <span className="text-sm">{doc.name}</span>
                        <Badge variant="outline" className="text-xs">{(doc.size / 1024 / 1024).toFixed(1)} MB</Badge>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => removeDocument(index)} className="text-destructive hover:text-destructive">
                        {t('aiScoping.remove')}
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Button variant="professional" onClick={generateStructure} disabled={isGenerating || (!briefText && documents.length === 0)} className="w-full">
              {isGenerating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  {t('aiScoping.generating')}
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4 mr-2" />
                  {t('aiScoping.generateStructure')}
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {generatedStructure && (
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-legal-gray flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-accent" />
              {t('aiScoping.generatedStructure')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-accent-soft rounded-lg">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-accent mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-accent">{t('aiScoping.aiPreview')}</p>
                  <p className="text-xs text-accent/80">{t('aiScoping.canBeAdjusted')}</p>
                </div>
              </div>
            </div>

            <div className="grid gap-4">
              <div>
                <h4 className="font-semibold text-legal-gray mb-2">{t('aiScoping.mandateSummary')}</h4>
                <p className="text-sm text-muted-foreground">{generatedStructure.summary.description}</p>
              </div>
              <div>
                <h4 className="font-semibold text-legal-gray mb-2">{t('aiScoping.identifiedPhases')}</h4>
                <div className="space-y-2">
                  {generatedStructure.phases.map((phase: any, index: number) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="flex justify-between items-start mb-1">
                        <h5 className="font-medium text-sm">{phase.name}</h5>
                        <Badge variant="outline" className="text-xs">{phase.estimatedHours}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{phase.description}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-legal-gray mb-2">{t('aiScoping.estimatedBudget')}</h4>
                <Badge className="bg-primary text-primary-foreground">{generatedStructure.estimatedBudget}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-between items-center">
        <Button variant="outline" onClick={onPrev}>{t('common:back')}</Button>
        {onSave && (
          <Button variant="outline" onClick={() => {
            const { startWithStep, ...dataWithoutStartStep } = data || {};
            onSave?.({ ...dataWithoutStartStep, useAI, briefText, documents: documents.map(d => d.name), generatedStructure });
          }}>
            Save as Draft
          </Button>
        )}
        <Button variant="professional" onClick={handleNext}>{t('common:next')}</Button>
      </div>
    </div>
  );
}
