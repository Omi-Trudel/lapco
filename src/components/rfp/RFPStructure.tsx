import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Plus, Trash2, GripVertical, DollarSign, Clock, Users, Scale } from "lucide-react";

interface RFPStructureProps {
  data: any;
  onNext: (data: any) => void;
  onPrev: () => void;
  isFirstStep: boolean;
  isLastStep: boolean;
}

export function RFPStructure({ data, onNext, onPrev }: RFPStructureProps) {
  const [summary, setSummary] = useState({
    title: "",
    description: "",
    objectives: [""],
    specialRequirements: ""
  });

  const [pricingModel, setPricingModel] = useState("phasenbasiert");
  const [phases, setPhases] = useState([
    { name: "", description: "", budget: "", duration: "" }
  ]);

  const [questions, setQuestions] = useState([
    { id: 1, text: "", type: "freitext", weight: 1, required: true }
  ]);

  const [enableDEI, setEnableDEI] = useState(false);

  // Load existing data when component mounts or data changes
  useEffect(() => {
    if (data) {
      console.log('Loading RFP data into RFPStructure:', data);
      
      // Load summary data
      if (data.summary) {
        setSummary(data.summary);
      } else if (data.generatedStructure?.summary) {
        setSummary({
          title: data.generatedStructure.summary.title || "",
          description: data.generatedStructure.summary.description || "",
          objectives: data.generatedStructure.summary.objectives || [""],
          specialRequirements: ""
        });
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
    }
  }, [data]);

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

  const handleNext = () => {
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
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="pricing">Pricing</TabsTrigger>
          <TabsTrigger value="questions">Questions</TabsTrigger>
        </TabsList>

        {/* Summary Tab */}
        <TabsContent value="summary" className="space-y-6">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-legal-gray">Mandat-Zusammenfassung</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Titel des Mandats</Label>
                <Input
                  id="title"
                  value={summary.title}
                  onChange={(e) => setSummary(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="z.B. Kartellrechtliche Prüfung strategische Partnerschaft"
                />
              </div>

          <div className="space-y-2">
                <Label htmlFor="description">Ausgangssituation</Label>
                <Textarea
                  id="description"
                  value={summary.description}
                  onChange={(e) => setSummary(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Detaillierte Beschreibung der Ausgangssituation..."
                  rows={4}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Zielsetzung</Label>
                <Textarea
                  id="description"
                  value={summary.description}
                  onChange={(e) => setSummary(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Detaillierte Beschreibung der Zielsetzung des Mandats..."
                  rows={4}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Annahmen</Label>
                <Textarea
                  id="description"
                  value={summary.description}
                  onChange={(e) => setSummary(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Detaillierte Beschreibung der Annahmen..."
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Im Leistungsumfang enthalten</Label>
                <Textarea
                  id="description"
                  value={summary.description}
                  onChange={(e) => setSummary(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Zusammenfassung der geforderten Leistungen, Details in den Arbeitspaketen..."
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Nicht im Leistungsumfang enthalten</Label>
                <Textarea
                  id="description"
                  value={summary.description}
                  onChange={(e) => setSummary(prev => ({ ...prev, description: e.target.value }))}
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
                <Textarea
                  id="special"
                  value={summary.specialRequirements}
                  onChange={(e) => setSummary(prev => ({ ...prev, specialRequirements: e.target.value }))}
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
                        
                        <Textarea
                          placeholder="Beschreibung der Phase und Deliverables"
                          value={phase.description}
                          onChange={(e) => updatePhase(index, "description", e.target.value)}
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
                      <Textarea
                        placeholder="Ihre Frage eingeben..."
                        value={question.text}
                        onChange={(e) => updateQuestion(question.id, "text", e.target.value)}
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
      </Tabs>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrev}>
          Zurück
        </Button>
        <Button variant="professional" onClick={handleNext}>
          Weiter
        </Button>
      </div>
    </div>
  );
}