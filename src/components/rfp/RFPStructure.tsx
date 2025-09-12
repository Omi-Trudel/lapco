import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Plus, Trash2, GripVertical, DollarSign, Clock, Users, Scale, Kanban } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface RFPStructureProps {
  data: any;
  mandateTitle?: string;
  onNext: (data: any) => void;
  onPrev: () => void;
  onSave?: (data: any) => void;
  isFirstStep: boolean;
  isLastStep: boolean;
}

export function RFPStructure({ data, mandateTitle, onNext, onPrev, onSave }: RFPStructureProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [summary, setSummary] = useState({
    title: "",
    zusammenfassung: "",
    description: "",
    objectives: [""],
    specialRequirements: "",
    goals: "",
    assumptions: "",
    inScope: "",
    outOfScope: ""
  });

  const [pricingModel, setPricingModel] = useState("phasenbasiert");
  const [phases, setPhases] = useState([
    { name: "", description: "", budget: "", duration: "" }
  ]);

  const [questions, setQuestions] = useState([
    { id: 1, text: "", type: "freitext", weight: 1, required: true }
  ]);

  const [enableDEI, setEnableDEI] = useState(false);
  const [hasKanbanBoard, setHasKanbanBoard] = useState(false);
  const [kanbanTemplate, setKanbanTemplate] = useState<any>(null);

  // Load existing data when component mounts or data changes
  useEffect(() => {
    console.log('RFPStructure useEffect triggered:', { data: !!data, mandateTitle });
    
    if (data) {
      // Load RFP data
      
      // Load summary data
      if (data.summary) {
        setSummary({
          title: data.summary.title || mandateTitle || "",
          zusammenfassung: data.summary.zusammenfassung || "",
          description: data.summary.description || "",
          objectives: data.summary.objectives || [""],
          specialRequirements: data.summary.specialRequirements || "",
          goals: data.summary.goals || "",
          assumptions: data.summary.assumptions || "",
          inScope: data.summary.inScope || "",
          outOfScope: data.summary.outOfScope || ""
        });
      } else if (data.generatedStructure?.summary) {
        setSummary({
          title: data.generatedStructure.summary.title || mandateTitle || "",
          zusammenfassung: data.generatedStructure.summary.zusammenfassung || "",
          description: data.generatedStructure.summary.description || "",
          objectives: data.generatedStructure.summary.objectives || [""],
          specialRequirements: "",
          goals: "",
          assumptions: "",
          inScope: "",
          outOfScope: ""
        });
      } else if (mandateTitle) {
        // Set the title from mandate when no summary data exists
        setSummary(prev => ({
          ...prev,
          title: mandateTitle
        }));
      }
      
      // Load pricing model
      if (data.pricingModel) {
        setPricingModel(data.pricingModel);
      }
      
      // Load phases
      if (data.phases) {
        setPhases(data.phases);
      } else if (data.generatedStructure?.phases) {
        setPhases(data.generatedStructure.phases);
      }
      
      // Load questions
      if (data.questions) {
        setQuestions(data.questions);
      }
      
      // Load DEI setting
      if (data.enableDEI !== undefined) {
        setEnableDEI(data.enableDEI);
      }

      // Check for kanban board if mandate is selected
      checkForKanbanBoard();
    }
  }, [data, mandateTitle]);

  // Separate useEffect to handle mandateTitle changes when no existing data
  useEffect(() => {
    if (mandateTitle && !data?.summary?.title && !data?.generatedStructure?.summary?.title) {
      console.log('Setting mandate title:', mandateTitle);
      setSummary(prev => ({
        ...prev,
        title: mandateTitle
      }));
    }
  }, [mandateTitle, data]);

  const checkForKanbanBoard = async () => {
    if (!data?.selectedMandate?.id || !user) return;

    try {
      const { data: matterTemplate, error } = await supabase
        .from("matter_templates")
        .select("*")
        .eq("mandate_id", data.selectedMandate.id)
        .maybeSingle();

      if (error) {
        console.error("Error checking for kanban board:", error);
        return;
      }

      if (matterTemplate) {
        setHasKanbanBoard(true);
        setKanbanTemplate(matterTemplate);
      } else {
        setHasKanbanBoard(false);
        setKanbanTemplate(null);
      }
    } catch (error) {
      console.error("Error checking for kanban board:", error);
    }
  };

  const deiQuestions = [
    "Wie setzt sich Ihr Projektteam bezüglich Diversität zusammen?",
    "Welche konkreten DEI-Initiativen verfolgt Ihre Kanzlei?",
    "Wie messen Sie den Erfolg Ihrer Diversitäts-Bemühungen?",
    "Welche Rolle spielt Inklusion in Ihrer Mandatsbearbeitung?"
  ];

  const addObjective = () => {
    setSummary(prev => ({
      ...prev,
      objectives: [...prev.objectives, ""]
    }));
  };

  const updateObjective = (index: number, value: string) => {
    setSummary(prev => ({
      ...prev,
      objectives: prev.objectives.map((obj, i) => i === index ? value : obj)
    }));
  };

  const removeObjective = (index: number) => {
    setSummary(prev => ({
      ...prev,
      objectives: prev.objectives.filter((_, i) => i !== index)
    }));
  };

  const addPhase = () => {
    setPhases(prev => [...prev, { name: "", description: "", budget: "", duration: "" }]);
  };

  const updatePhase = (index: number, field: string, value: string) => {
    setPhases(prev => prev.map((phase, i) => 
      i === index ? { ...phase, [field]: value } : phase
    ));
  };

  const removePhase = (index: number) => {
    setPhases(prev => prev.filter((_, i) => i !== index));
  };

  const addQuestion = () => {
    setQuestions(prev => [...prev, {
      id: Date.now(),
      text: "",
      type: "freitext",
      weight: 1,
      required: true
    }]);
  };

  const updateQuestion = (id: number, field: string, value: any) => {
    setQuestions(prev => prev.map(q => 
      q.id === id ? { ...q, [field]: value } : q
    ));
  };

  const removeQuestion = (id: number) => {
    setQuestions(prev => prev.filter(q => q.id !== id));
  };

  const handleSaveAsDraft = () => {
    const structureData = {
      summary,
      pricingModel,
      phases,
      questions,
      enableDEI,
      deiQuestions: enableDEI ? deiQuestions : []
    };
    
    onSave?.(structureData);
    toast({
      title: "Entwurf gespeichert",
      description: "Ihre Änderungen wurden erfolgreich gespeichert.",
    });
  };

  const handleNext = () => {
    // Validate mandatory fields
    if (!summary.zusammenfassung?.trim()) {
      alert("Bitte füllen Sie das Feld 'Zusammenfassung' aus.");
      return;
    }

    const structureData = {
      summary,
      pricingModel,
      phases,
      questions,
      enableDEI,
      deiQuestions: enableDEI ? deiQuestions : []
    };
    onNext(structureData);
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="summary" className="w-full">
        <TabsList className={`grid w-full ${hasKanbanBoard ? 'grid-cols-4' : 'grid-cols-3'}`}>
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="pricing">Pricing</TabsTrigger>
          <TabsTrigger value="questions">Questions</TabsTrigger>
          {hasKanbanBoard && (
            <TabsTrigger value="kanban">Kanban</TabsTrigger>
          )}
        </TabsList>

        {/* Summary Tab */}
        <TabsContent value="summary" className="space-y-6">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-legal-gray">Mandat-Zusammenfassung</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {mandateTitle && (
                <div className="space-y-2">
                  <Label htmlFor="title">Titel des Mandats</Label>
                  <div className="flex items-center gap-2 p-3 bg-muted/50 border border-border rounded-md">
                    <span className="text-sm text-foreground font-medium">{mandateTitle}</span>
                    <Badge variant="secondary" className="text-xs">
                      Nur im Mandat editierbar
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Der Titel kann nur auf der Mandat-Seite bearbeitet werden.
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="titel">Titel</Label>
                <Input
                  id="titel"
                  value={summary.title || ""}
                  readOnly
                  className="bg-muted"
                  placeholder="Kein Titel verfügbar"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="zusammenfassung">Zusammenfassung *</Label>
                <RichTextEditor
                  value={summary.zusammenfassung}
                  onChange={(value) => setSummary(prev => ({ ...prev, zusammenfassung: value }))}
                  placeholder="Kurze Zusammenfassung des RfP-Inhalts..."
                  rows={3}
                />
              </div>

            <div className="space-y-2">
                <Label htmlFor="description">Ausgangssituation</Label>
                <RichTextEditor
                  value={summary.description}
                  onChange={(value) => setSummary(prev => ({ ...prev, description: value }))}
                  placeholder="Detaillierte Beschreibung der Ausgangssituation..."
                  rows={4}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="goals">Zielsetzung</Label>
                <RichTextEditor
                  value={summary.goals}
                  onChange={(value) => setSummary(prev => ({ ...prev, goals: value }))}
                  placeholder="Detaillierte Beschreibung der Zielsetzung des Mandats..."
                  rows={4}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="assumptions">Annahmen</Label>
                <RichTextEditor
                  value={summary.assumptions}
                  onChange={(value) => setSummary(prev => ({ ...prev, assumptions: value }))}
                  placeholder="Detaillierte Beschreibung der Annahmen..."
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="inScope">Im Leistungsumfang enthalten</Label>
                <RichTextEditor
                  value={summary.inScope}
                  onChange={(value) => setSummary(prev => ({ ...prev, inScope: value }))}
                  placeholder="Zusammenfassung der geforderten Leistungen, Details in den Arbeitspaketen..."
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="outOfScope">Nicht im Leistungsumfang enthalten</Label>
                <RichTextEditor
                  value={summary.outOfScope}
                  onChange={(value) => setSummary(prev => ({ ...prev, outOfScope: value }))}
                  placeholder="Zusammenfassung der nicht geforderten Leistungen, Details in den Arbeitspaketen..."
                  rows={4}
                />
              </div>

              
              <div className="space-y-2">
                <Label>Ziele und Erwartungen</Label>
                {summary.objectives.map((objective, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={objective}
                      onChange={(e) => updateObjective(index, e.target.value)}
                      placeholder="Mandatsziel eingeben..."
                      className="flex-1"
                    />
                    {summary.objectives.length > 1 && (
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => removeObjective(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button variant="outline" onClick={addObjective} className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Ziel hinzufügen
                </Button>
              </div>

              <div className="space-y-2">
                <Label htmlFor="special">Besondere Anforderungen</Label>
                <RichTextEditor
                  value={summary.specialRequirements}
                  onChange={(value) => setSummary(prev => ({ ...prev, specialRequirements: value }))}
                  placeholder="Compliance-Anforderungen, Deadlines, Stakeholder, etc."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Pricing Tab */}
        <TabsContent value="pricing" className="space-y-6">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-legal-gray flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Preismodell
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <RadioGroup value={pricingModel} onValueChange={setPricingModel}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="gesamtpreis" id="gesamtpreis" />
                  <Label htmlFor="gesamtpreis">Gesamtpreis (Festpreis für gesamtes Mandat)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="phasenbasiert" id="phasenbasiert" />
                  <Label htmlFor="phasenbasiert">Phasenbasierte Preisstruktur</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="stundenbasiert" id="stundenbasiert" />
                  <Label htmlFor="stundenbasiert">Stundenbasierte Rate Cards</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="afa" id="afa" />
                  <Label htmlFor="afa">Alternative Fee Arrangements (AFA)</Label>
                </div>
              </RadioGroup>

              {pricingModel === "phasenbasiert" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-legal-gray">Projektphasen</h4>
                    <Button variant="outline" onClick={addPhase}>
                      <Plus className="h-4 w-4 mr-2" />
                      Phase hinzufügen
                    </Button>
                  </div>
                  
                  {phases.map((phase, index) => (
                    <Card key={index} className="p-4 border">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <GripVertical className="h-4 w-4 text-muted-foreground" />
                          <Input
                            placeholder="Phasenname"
                            value={phase.name}
                            onChange={(e) => updatePhase(index, "name", e.target.value)}
                            className="flex-1"
                          />
                          {phases.length > 1 && (
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => removePhase(index)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                        
                        <RichTextEditor
                          placeholder="Beschreibung der Phase und Deliverables"
                          value={phase.description}
                          onChange={(value) => updatePhase(index, "description", value)}
                          rows={2}
                        />
                        
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <Label className="text-xs">Budget</Label>
                            <Input
                              placeholder="EUR"
                              value={phase.budget}
                              onChange={(e) => updatePhase(index, "budget", e.target.value)}
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Dauer</Label>
                            <Input
                              placeholder="Wochen"
                              value={phase.duration}
                              onChange={(e) => updatePhase(index, "duration", e.target.value)}
                            />
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Questions Tab */}
        <TabsContent value="questions" className="space-y-6">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-legal-gray">Fragen an Kanzleien</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {questions.map((question) => (
                <Card key={question.id} className="p-4 border">
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <RichTextEditor
                        placeholder="Ihre Frage eingeben..."
                        value={question.text}
                        onChange={(value) => updateQuestion(question.id, "text", value)}
                        rows={2}
                        className="flex-1"
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => removeQuestion(question.id)}
                        disabled={questions.length === 1}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <Label className="text-xs">Typ:</Label>
                        <Select
                          value={question.type}
                          onValueChange={(value) => updateQuestion(question.id, "type", value)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="freitext">Freitext</SelectItem>
                            <SelectItem value="multiple-choice">Multiple Choice</SelectItem>
                            <SelectItem value="skala">Skala (1-10)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Label className="text-xs">Gewichtung:</Label>
                        <Select
                          value={question.weight.toString()}
                          onValueChange={(value) => updateQuestion(question.id, "weight", parseInt(value))}
                        >
                          <SelectTrigger className="w-20">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1">1x</SelectItem>
                            <SelectItem value="2">2x</SelectItem>
                            <SelectItem value="3">3x</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={question.required}
                          onCheckedChange={(checked) => updateQuestion(question.id, "required", checked)}
                        />
                        <Label className="text-xs">Pflichtfeld</Label>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
              
              <Button variant="outline" onClick={addQuestion} className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Frage hinzufügen
              </Button>
            </CardContent>
          </Card>

          {/* DEI Module */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-legal-gray flex items-center gap-2">
                <Users className="h-5 w-5" />
                DEI-Modul (Optional)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="dei-toggle" className="text-base font-medium">
                    Diversity, Equity & Inclusion Fragen aktivieren
                  </Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    4 standardisierte Fragen zur Bewertung der DEI-Bemühungen
                  </p>
                </div>
                <Switch
                  id="dei-toggle"
                  checked={enableDEI}
                  onCheckedChange={setEnableDEI}
                />
              </div>

              {enableDEI && (
                <div className="space-y-2">
                  {deiQuestions.map((question, index) => (
                    <div key={index} className="p-3 bg-accent-soft rounded-lg">
                      <div className="flex items-start gap-2">
                        <Scale className="h-4 w-4 text-accent mt-0.5" />
                        <span className="text-sm">{question}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Kanban Tab - Only show if mandate has kanban board */}
        {hasKanbanBoard && (
          <TabsContent value="kanban" className="space-y-6">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="text-legal-gray flex items-center gap-2">
                  <Kanban className="h-5 w-5" />
                  Kanban Board
                </CardTitle>
              </CardHeader>
              <CardContent>
                {kanbanTemplate ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold">{kanbanTemplate.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {kanbanTemplate.description}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => {
                          window.open(`/template-workflow/${kanbanTemplate.id}?type=matter`, '_blank');
                        }}
                      >
                        <Kanban className="h-4 w-4 mr-2" />
                        Kanban Board öffnen
                      </Button>
                    </div>
                    
                    {kanbanTemplate.phases && kanbanTemplate.phases.length > 0 && (
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Verfügbare Phasen:</Label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {kanbanTemplate.phases.map((phase: any, index: number) => (
                            <div key={index} className="p-3 border rounded-lg bg-secondary/50">
                              <div className="font-medium text-sm">{phase.title || `Phase ${index + 1}`}</div>
                              <div className="text-xs text-muted-foreground">
                                {phase.workPackages?.length || 0} Arbeitspakete
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Kanban className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      Kanban Board wird geladen...
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <Button variant="outline" onClick={onPrev}>
          Zurück
        </Button>
        <Button variant="outline" onClick={handleSaveAsDraft}>
          Save as Draft
        </Button>
        <Button variant="professional" onClick={handleNext}>
          Weiter
        </Button>
      </div>
    </div>
  );
}