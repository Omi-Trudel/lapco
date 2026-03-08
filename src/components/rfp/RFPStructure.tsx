import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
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
import { Plus, Trash2, GripVertical, Euro, Clock, Users, Scale, Kanban } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { EnhancedQuestionEditor } from "@/components/shared/EnhancedQuestionEditor";
import { Question } from "@/types/workpackage";
import { RFPTeamStaffing, TeamStaffingMember } from "@/components/rfp/RFPTeamStaffing";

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
  const { t } = useTranslation(['rfp', 'common']);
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

  const [questions, setQuestions] = useState<Question[]>([
    { id: "1", text: "", type: "text", required: true }
  ]);

  const [enableDEI, setEnableDEI] = useState(false);
  const [hasKanbanBoard, setHasKanbanBoard] = useState(false);
  const [kanbanTemplate, setKanbanTemplate] = useState<any>(null);
  const [teamStaffing, setTeamStaffing] = useState<TeamStaffingMember[]>([]);
  const [mandateWorkPackages, setMandateWorkPackages] = useState<{ id: string; title: string; bucket_id?: string }[]>([]);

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

      // Load team staffing
      if (data.teamStaffing) {
        setTeamStaffing(data.teamStaffing);
      }

      // Check for kanban board if mandate is selected
      checkForKanbanBoard();
      // Load mandate work packages for team staffing multi-select
      loadMandateWorkPackages();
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

  const loadMandateWorkPackages = async () => {
    if (!data?.selectedMandate?.id) return;

    try {
      const { data: wps, error } = await supabase
        .from("mandate_work_packages")
        .select("work_package_id, title, bucket_id")
        .eq("mandate_id", data.selectedMandate.id)
        .order("position");

      if (error) {
        console.error("Error loading mandate work packages:", error);
        return;
      }

      setMandateWorkPackages(
        (wps || []).map((wp) => ({
          id: wp.work_package_id,
          title: wp.title,
          bucket_id: wp.bucket_id || undefined,
        }))
      );
    } catch (error) {
      console.error("Error loading mandate work packages:", error);
    }
  };

  const deiQuestions = [
    t('deiQuestions.q1'),
    t('deiQuestions.q2'),
    t('deiQuestions.q3'),
    t('deiQuestions.q4'),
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

  // Questions are now handled by EnhancedQuestionEditor component

  const handleSaveAsDraft = () => {
    const structureData = {
      summary,
      pricingModel,
      phases,
      questions,
      enableDEI,
      deiQuestions: enableDEI ? deiQuestions : [],
      teamStaffing,
    };
    
    onSave?.(structureData);
    toast({
      title: t('structure.draftSaved'),
      description: t('structure.draftSavedDesc'),
    });
  };

  const handleNext = () => {
    const structureData = {
      summary,
      pricingModel,
      phases,
      questions,
      enableDEI,
      deiQuestions: enableDEI ? deiQuestions : [],
      teamStaffing,
    };
    onNext(structureData);
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="summary" className="w-full">
        <TabsList className={`grid w-full ${hasKanbanBoard ? 'grid-cols-5' : 'grid-cols-4'}`}>
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="pricing">Pricing</TabsTrigger>
          <TabsTrigger value="questions">Questions</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
          {hasKanbanBoard && (
            <TabsTrigger value="kanban">Kanban</TabsTrigger>
          )}
        </TabsList>

        {/* Summary Tab */}
        <TabsContent value="summary" className="space-y-6">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-legal-gray">{t('structure.mandateSummary')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {mandateTitle && (
                <div className="space-y-2">
                  <Label htmlFor="title">{t('structure.mandateTitle')}</Label>
                  <div className="flex items-center gap-2 p-3 bg-muted/50 border border-border rounded-md">
                    <span className="text-sm text-foreground font-medium">{mandateTitle}</span>
                    <Badge variant="secondary" className="text-xs">
                      {t('structure.editableOnlyInMandate')}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {t('structure.titleEditNote')}
                  </p>
                </div>
              )}


              <div className="space-y-2">
                <Label htmlFor="zusammenfassung">{t('structure.summary')}</Label>
                <RichTextEditor
                  value={summary.zusammenfassung}
                  onChange={(value) => setSummary(prev => ({ ...prev, zusammenfassung: value }))}
                  placeholder={t('structure.summaryPlaceholder')}
                  rows={3}
                />
              </div>

            <div className="space-y-2">
                <Label htmlFor="description">{t('structure.initialSituation')}</Label>
                <RichTextEditor
                  value={summary.description}
                  onChange={(value) => setSummary(prev => ({ ...prev, description: value }))}
                  placeholder={t('structure.initialSituationPlaceholder')}
                  rows={4}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="goals">{t('structure.objectives')}</Label>
                <RichTextEditor
                  value={summary.goals}
                  onChange={(value) => setSummary(prev => ({ ...prev, goals: value }))}
                  placeholder={t('structure.objectivesPlaceholder')}
                  rows={4}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="assumptions">{t('structure.assumptions')}</Label>
                <RichTextEditor
                  value={summary.assumptions}
                  onChange={(value) => setSummary(prev => ({ ...prev, assumptions: value }))}
                  placeholder={t('structure.assumptionsPlaceholder')}
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="inScope">{t('structure.inScope')}</Label>
                <RichTextEditor
                  value={summary.inScope}
                  onChange={(value) => setSummary(prev => ({ ...prev, inScope: value }))}
                  placeholder={t('structure.inScopePlaceholder')}
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="outOfScope">{t('structure.outOfScope')}</Label>
                <RichTextEditor
                  value={summary.outOfScope}
                  onChange={(value) => setSummary(prev => ({ ...prev, outOfScope: value }))}
                  placeholder={t('structure.outOfScopePlaceholder')}
                  rows={4}
                />
              </div>

              
              <div className="space-y-2">
                <Label>{t('structure.goalsAndExpectations')}</Label>
                {summary.objectives.map((objective, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={objective}
                      onChange={(e) => updateObjective(index, e.target.value)}
                      placeholder={t('structure.enterGoal')}
                      className="flex-1"
                    />
                    {summary.objectives.length > 1 && (
                      <Button variant="outline" size="icon" onClick={() => removeObjective(index)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button variant="outline" onClick={addObjective} className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  {t('structure.addGoal')}
                </Button>
              </div>

              <div className="space-y-2">
                <Label htmlFor="special">{t('structure.specialRequirements')}</Label>
                <RichTextEditor
                  value={summary.specialRequirements}
                  onChange={(value) => setSummary(prev => ({ ...prev, specialRequirements: value }))}
                  placeholder={t('structure.specialRequirementsPlaceholder')}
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
                <Euro className="h-5 w-5" />
                {t('structure.pricingModel')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <RadioGroup value={pricingModel} onValueChange={setPricingModel}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="gesamtpreis" id="gesamtpreis" />
                  <Label htmlFor="gesamtpreis">{t('structure.totalPrice')}</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="phasenbasiert" id="phasenbasiert" />
                  <Label htmlFor="phasenbasiert">{t('structure.phaseBased')}</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="stundenbasiert" id="stundenbasiert" />
                  <Label htmlFor="stundenbasiert">{t('structure.hourlyBased')}</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="afa" id="afa" />
                  <Label htmlFor="afa">{t('structure.afa')}</Label>
                </div>
              </RadioGroup>

              {pricingModel === "phasenbasiert" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-legal-gray">{t('structure.projectPhases')}</h4>
                    <Button variant="outline" onClick={addPhase}>
                      <Plus className="h-4 w-4 mr-2" />
                      {t('structure.addPhase')}
                    </Button>
                  </div>
                  
                  {phases.map((phase, index) => (
                    <Card key={index} className="p-4 border">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <GripVertical className="h-4 w-4 text-muted-foreground" />
                          <Input
                            placeholder={t('structure.phaseName')}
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
                          placeholder={t('structure.phaseDescription')}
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
                            <Label className="text-xs">{t('structure.duration')}</Label>
                            <Input
                              placeholder={t('structure.weeks')}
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
              <CardTitle className="text-legal-gray">{t('structure.questionsForFirms')}</CardTitle>
            </CardHeader>
            <CardContent>
              <EnhancedQuestionEditor
                questions={questions}
                onQuestionsChange={setQuestions}
                mode="edit"
              />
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
                    {t('structure.enableDEI')}
                  </Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    {t('structure.deiDescription')}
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

        {/* Team Staffing Tab */}
        <TabsContent value="team" className="space-y-6">
          <RFPTeamStaffing
            members={teamStaffing}
            onChange={setTeamStaffing}
            workPackages={mandateWorkPackages}
          />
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
                        Kanban Board {t('structure.openKanbanBoard')}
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
          <Button variant="outline" onClick={onPrev}>{t('common:back')}</Button>
        </Button>
        <Button variant="outline" onClick={handleSaveAsDraft}>
          Save as Draft
        </Button>
        <Button variant="professional" onClick={handleNext}>
          {t('common:next')}
        </Button>
      </div>
    </div>
  );
}