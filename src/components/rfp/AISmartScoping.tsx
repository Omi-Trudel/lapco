import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, Zap, AlertCircle, CheckCircle } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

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
  const [useAI, setUseAI] = useState(false);
  const [briefText, setBriefText] = useState("");
  const [documents, setDocuments] = useState<File[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedStructure, setGeneratedStructure] = useState<any>(null);

  // Load existing data when component mounts or data changes
  useEffect(() => {
    if (data) {
      // Load RFP data
      if (data.useAI !== undefined) {
        setUseAI(data.useAI);
      }
      if (data.briefText) {
        setBriefText(data.briefText);
      }
      if (data.generatedStructure) {
        setGeneratedStructure(data.generatedStructure);
      }
      // Note: documents array would need special handling for File objects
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
        title: "Eingabe erforderlich",
        description: "Bitte geben Sie einen Text ein oder laden Sie Dokumente hoch.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    
    // Simulate AI processing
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
        title: "KI-Analyse abgeschlossen",
        description: "Ihre RFP-Struktur wurde erfolgreich generiert.",
      });
    }, 3000);
  };

  const handleNext = () => {
    // Handle next step
    // Remove startWithStep from data to allow normal progression
    const { startWithStep, ...dataWithoutStartStep } = data || {};
    const nextData = {
      ...dataWithoutStartStep, // Preserve existing data but exclude startWithStep
      useAI,
      briefText,
      documents: documents.map(d => d.name),
      generatedStructure
    };
    // Pass data to next step
    onNext(nextData);
  };

  return (
    <div className="space-y-6">
      {/* AI Toggle */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="text-legal-gray flex items-center gap-2">
            <Zap className="h-5 w-5 text-warning" />
            AI Smart Scoping
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="ai-scoping" className="text-base font-medium">
                KI-gestützte RFP-Strukturierung aktivieren
              </Label>
              <p className="text-sm text-muted-foreground mt-1">
                Lassen Sie die KI eine maßgeschneiderte RFP-Struktur basierend auf Ihren Eingaben erstellen
              </p>
            </div>
            <Switch
              id="ai-scoping"
              checked={useAI}
              onCheckedChange={setUseAI}
            />
          </div>
        </CardContent>
      </Card>

      {/* AI Input Section */}
      {useAI && (
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-legal-gray">Eingaben für KI-Analyse</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Text Input */}
            <div className="space-y-2">
              <Label htmlFor="brief-text">Beschreibung des Mandats</Label>
              <Textarea
                id="brief-text"
                placeholder="Beschreiben Sie das rechtliche Problem, die gewünschten Ergebnisse und besondere Anforderungen..."
                value={briefText}
                onChange={(e) => setBriefText(e.target.value)}
                rows={6}
                className="resize-none"
              />
            </div>

            {/* Document Upload */}
            <div className="space-y-2">
              <Label>Relevante Dokumente (optional)</Label>
              <div className="border-2 border-dashed border-input rounded-lg p-6 text-center hover:border-primary/50 transition-colors">
                <input
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="document-upload"
                />
                <label htmlFor="document-upload" className="cursor-pointer">
                  <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    Klicken Sie hier oder ziehen Sie Dateien herein
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    PDF, DOC, DOCX, TXT (max. 10MB pro Datei)
                  </p>
                </label>
              </div>

              {/* Uploaded Documents */}
              {documents.length > 0 && (
                <div className="space-y-2">
                  {documents.map((doc, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-2 bg-secondary rounded-lg"
                    >
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-primary" />
                        <span className="text-sm">{doc.name}</span>
                        <Badge variant="outline" className="text-xs">
                          {(doc.size / 1024 / 1024).toFixed(1)} MB
                        </Badge>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeDocument(index)}
                        className="text-destructive hover:text-destructive"
                      >
                        Entfernen
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Generate Button */}
            <Button
              variant="professional"
              onClick={generateStructure}
              disabled={isGenerating || (!briefText && documents.length === 0)}
              className="w-full"
            >
              {isGenerating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  KI generiert Struktur...
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4 mr-2" />
                  RFP-Struktur generieren
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Generated Structure Preview */}
      {generatedStructure && (
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-legal-gray flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-accent" />
              Generierte RFP-Struktur
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-accent-soft rounded-lg">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-accent mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-accent">Vorschau der KI-Analyse</p>
                  <p className="text-xs text-accent/80">
                    Die Struktur kann im nächsten Schritt angepasst werden
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-4">
              <div>
                <h4 className="font-semibold text-legal-gray mb-2">Mandat-Zusammenfassung</h4>
                <p className="text-sm text-muted-foreground">{generatedStructure.summary.description}</p>
              </div>

              <div>
                <h4 className="font-semibold text-legal-gray mb-2">Identifizierte Phasen</h4>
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
                <h4 className="font-semibold text-legal-gray mb-2">Geschätztes Budget</h4>
                <Badge className="bg-primary text-primary-foreground">
                  {generatedStructure.estimatedBudget}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <Button variant="outline" onClick={onPrev}>
          Zurück
        </Button>
        {onSave && (
          <Button variant="outline" onClick={() => {
            const { startWithStep, ...dataWithoutStartStep } = data || {};
            onSave?.({
              ...dataWithoutStartStep,
              useAI,
              briefText,
              documents: documents.map(d => d.name),
              generatedStructure
            });
          }}>
            Save as Draft
          </Button>
        )}
        <Button
          variant="professional"
          onClick={handleNext}
        >
          Weiter
        </Button>
      </div>
    </div>
  );
}