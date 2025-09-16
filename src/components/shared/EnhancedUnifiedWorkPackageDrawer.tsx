import React, { useState, useEffect } from 'react';
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle,
  SheetFooter 
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { 
  CheckCircle, 
  Circle, 
  FileText, 
  DollarSign, 
  List, 
  Calendar as CalendarIcon, 
  User,
  CheckSquare,
  Plus,
  X,
  Edit2,
  Trash2
} from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { StandardWorkPackage, Activity, Question } from '@/types/workpackage';
import { useEnhancedWorkPackageState } from '@/hooks/useEnhancedWorkPackageState';
import { formatGermanCurrency, parseGermanCurrency } from '@/utils/currencyUtils';

type DrawerMode = 'template' | 'external' | 'mandate' | 'ma-template' | 'view-only';

interface EnhancedUnifiedWorkPackageDrawerProps {
  workPackage: StandardWorkPackage | null;
  mode?: DrawerMode;
  open: boolean;
  onClose: () => void;
  onSave?: (workPackage: StandardWorkPackage) => void;
  onSubmit?: (workPackage: StandardWorkPackage) => void;
  
  // External mode props
  isExternal?: boolean;
  submissionStatus?: 'draft' | 'final';
  canEdit?: boolean;
  
  // Phase/context data
  phaseData?: {
    name?: string;
    assumptions?: string;
    in_scope?: string[];
    out_scope?: string[];
  };
  
  // Available users for owner selection
  availableUsers?: Array<{ id: string; name: string }>;
  
  // Custom labels
  saveButtonText?: string;
  title?: string;
}

const feeModelOptions = [
  { value: 'aufwand', label: 'Aufwand (Stundenbasiert)', color: 'bg-primary/10 text-primary' },
  { value: 'festpreis', label: 'Festpreis (Pauschale)', color: 'bg-accent/10 text-accent' },
  { value: 'cap', label: 'Cap (Budgetobergrenze)', color: 'bg-warning/10 text-warning' }
];

// Enhanced 10-level seniority structure from original implementation
const seniorityLevels = [
  { key: 'equity_partner', label: 'Equity Partner', defaultRate: 1000 },
  { key: 'partner', label: 'Partner', defaultRate: 750 },
  { key: 'counsel', label: 'Counsel', defaultRate: 600 },
  { key: 'senior_associate', label: 'Senior Associate', defaultRate: 450 },
  { key: 'associate', label: 'Associate', defaultRate: 350 },
  { key: 'junior_associate', label: 'Junior Associate', defaultRate: 250 },
  { key: 'associate_8', label: 'Associate 8+', defaultRate: 400 },
  { key: 'associate_7', label: 'Associate 7', defaultRate: 375 },
  { key: 'associate_6', label: 'Associate 6', defaultRate: 350 },
  { key: 'associate_5', label: 'Associate 5', defaultRate: 325 }
];

export function EnhancedUnifiedWorkPackageDrawer({
  workPackage,
  mode = 'template',
  open,
  onClose,
  onSave,
  onSubmit,
  isExternal = false,
  submissionStatus = 'draft',
  canEdit = true,
  phaseData,
  availableUsers = [],
  saveButtonText,
  title
}: EnhancedUnifiedWorkPackageDrawerProps) {
  const { 
    workPackage: editedWorkPackage, 
    updateWorkPackage, 
    updateScope, 
    updateQuestions,
    updatePricing,
    resetWorkPackage,
    hasChanges,
    canSave
  } = useEnhancedWorkPackageState(workPackage);

  // Currency display states for German formatting
  const [ratesDisplay, setRatesDisplay] = useState<{ [key: string]: string }>({});
  const [fixedFeeDisplay, setFixedFeeDisplay] = useState('');
  const [capAmountDisplay, setCapAmountDisplay] = useState('');

  // Form input states
  const [newScopeItem, setNewScopeItem] = useState({ in_scope: '', out_of_scope: '' });
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newQuestionType, setNewQuestionType] = useState<Question['type']>('text');
  const [newQuestionOptions, setNewQuestionOptions] = useState<string[]>([]);
  const [newQuestionOption, setNewQuestionOption] = useState('');
  const [newActivityDescription, setNewActivityDescription] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date>();

  // Initialize currency displays when workPackage changes
  useEffect(() => {
    if (!editedWorkPackage) return;
    
    // Initialize currency displays
    if (editedWorkPackage.pricing_details?.hourly_rates) {
      const displays: { [key: string]: string } = {};
      Object.entries(editedWorkPackage.pricing_details.hourly_rates).forEach(([key, value]) => {
        displays[key] = value ? formatGermanCurrency(value) : '';
      });
      setRatesDisplay(displays);
    }
    
    if (editedWorkPackage.pricing_details?.total_amount) {
      setFixedFeeDisplay(formatGermanCurrency(editedWorkPackage.pricing_details.total_amount));
    }
    
    if (editedWorkPackage.pricing_details?.cap_amount) {
      setCapAmountDisplay(formatGermanCurrency(editedWorkPackage.pricing_details.cap_amount));
    }
  }, [editedWorkPackage]);

  if (!editedWorkPackage) return null;

  const isReadOnly = !canEdit || mode === 'view-only';
  const currentPricingType = editedWorkPackage.pricing_type || 'aufwand';
  const showOwnerField = mode === 'mandate' || mode === 'ma-template';
  const showDeadlineField = mode === 'mandate' || mode === 'ma-template';
  const showActivitiesTab = mode === 'mandate' || mode === 'ma-template';
  const showExternalComments = mode === 'external';

  const handleSave = () => {
    console.log('🔍 [EnhancedUnifiedWorkPackageDrawer.handleSave] About to save work package:', {
      id: editedWorkPackage.id,
      title: editedWorkPackage.title,
      in_scope: editedWorkPackage.in_scope,
      out_of_scope: editedWorkPackage.out_of_scope,
      questions: editedWorkPackage.questions,
      activities: editedWorkPackage.activities,
      hasChanges,
      timestamp: new Date().toISOString()
    });
    
    if (isExternal && onSubmit) {
      onSubmit(editedWorkPackage);
    } else if (onSave) {
      onSave(editedWorkPackage);
    }
  };

  const updateRate = (level: string, value: string) => {
    setRatesDisplay(prev => ({ ...prev, [level]: value }));
    const numValue = parseGermanCurrency(value);
    if (numValue !== null) {
      updatePricing({
        hourly_rates: {
          ...editedWorkPackage.pricing_details.hourly_rates,
          [level]: numValue
        }
      });
    }
  };

  const handleRateBlur = (level: string) => {
    const numValue = parseGermanCurrency(ratesDisplay[level]);
    if (numValue !== null) {
      const formatted = formatGermanCurrency(numValue);
      setRatesDisplay(prev => ({ ...prev, [level]: formatted }));
    }
  };

  const handleAddQuestion = () => {
    if (!newQuestionText.trim()) return;
    
    const currentQuestions = Array.isArray(editedWorkPackage?.questions) ? 
      editedWorkPackage.questions.map(q => typeof q === 'string' ? q : q.text) : 
      [];
    
    updateQuestions([...currentQuestions, newQuestionText.trim()]);
    setNewQuestionText('');
    setNewQuestionType('text');
    setNewQuestionOptions([]);
  };

  const addScopeItem = (type: 'in_scope' | 'out_of_scope', item: string) => {
    if (!editedWorkPackage || !item.trim()) return;
    
    const currentItems = editedWorkPackage[type] || [];
    const newItems = [...currentItems, item.trim()];
    updateScope(type, newItems);
  };

  const removeScopeItem = (type: 'in_scope' | 'out_of_scope', index: number) => {
    if (!editedWorkPackage) return;
    
    const currentItems = editedWorkPackage[type] || [];
    const newItems = currentItems.filter((_, i) => i !== index);
    updateScope(type, newItems);
  };

  const removeQuestion = (index: number) => {
    if (!editedWorkPackage) return;
    
    const currentQuestions = Array.isArray(editedWorkPackage.questions) ? 
      editedWorkPackage.questions.map(q => typeof q === 'string' ? q : q.text) : 
      [];
    const newQuestions = currentQuestions.filter((_, i) => i !== index);
    updateQuestions(newQuestions);
  };

  const addActivity = (description: string) => {
    if (!editedWorkPackage || !description.trim()) return;
    
    const newActivity: Activity = {
      id: crypto.randomUUID(),
      work_package_id: editedWorkPackage.id,
      description: description.trim(),
      status: 'open',
      created_at: new Date().toISOString()
    };
    
    const currentActivities = editedWorkPackage.activities || [];
    const newActivities = [...currentActivities, newActivity];
    updateWorkPackage({ activities: newActivities });
  };

  const toggleActivity = (activityId: string) => {
    if (!editedWorkPackage) return;
    
    const currentActivities = editedWorkPackage.activities || [];
    const newActivities = currentActivities.map(activity => 
      activity.id === activityId 
        ? { ...activity, status: activity.status === 'open' ? 'done' : 'open' as const }
        : activity
    );
    updateWorkPackage({ activities: newActivities });
  };

  const getDrawerTitle = () => {
    if (title) return title;
    if (isExternal) return `Angebot: ${editedWorkPackage.title}`;
    return editedWorkPackage.title;
  };

  const getSaveButtonText = () => {
    if (saveButtonText) return saveButtonText;
    if (isExternal) return submissionStatus === 'final' ? 'Final einreichen' : 'Als Entwurf speichern';
    return 'Speichern';
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-[700px] sm:max-w-[700px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="text-legal-gray">{getDrawerTitle()}</SheetTitle>
          <div className="flex items-center gap-2">
            {phaseData?.name && (
              <Badge variant="outline" className="text-xs">
                {phaseData.name}
              </Badge>
            )}
            <Badge 
              variant="outline" 
              className={`text-xs ${
                currentPricingType === 'aufwand' ? 'bg-primary/10 text-primary' :
                currentPricingType === 'festpreis' ? 'bg-accent/10 text-accent' :
                'bg-warning/10 text-warning'
              }`}
            >
              {currentPricingType}
            </Badge>
            {isExternal && (
              <Badge variant={submissionStatus === 'final' ? 'default' : 'secondary'}>
                {submissionStatus === 'final' ? 'Final eingereicht' : 'Entwurf'}
              </Badge>
            )}
            {hasChanges && (
              <Badge variant="outline" className="text-xs bg-warning/10 text-warning">
                Ungespeichert
              </Badge>
            )}
          </div>
        </SheetHeader>

        <div className="py-6">
          <Tabs defaultValue="description" className="space-y-6">
            <TabsList className={cn(
              "grid w-full",
              showActivitiesTab ? "grid-cols-4" : "grid-cols-3"
            )}>
              <TabsTrigger value="description" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Details
              </TabsTrigger>
              <TabsTrigger value="scope" className="flex items-center gap-2">
                <List className="h-4 w-4" />
                Scope
              </TabsTrigger>
              <TabsTrigger value="pricing" className="flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Vergütung
              </TabsTrigger>
              {showActivitiesTab && (
                <TabsTrigger value="activities" className="flex items-center gap-2">
                  <CheckSquare className="h-4 w-4" />
                  Aktivitäten
                </TabsTrigger>
              )}
            </TabsList>

            <TabsContent value="description" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Titel</Label>
                <Input
                  id="title"
                  value={editedWorkPackage.title}
                  onChange={(e) => updateWorkPackage({ title: e.target.value })}
                  disabled={isReadOnly}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Beschreibung</Label>
                <Textarea
                  id="description"
                  value={editedWorkPackage.description || ''}
                  onChange={(e) => updateWorkPackage({ description: e.target.value })}
                  rows={4}
                  disabled={isReadOnly}
                />
              </div>

              <div className="grid grid-cols-1 gap-4">
                {showOwnerField && (
                  <div className="space-y-2">
                    <Label htmlFor="owner">Verantwortlicher</Label>
                    <Select 
                      value={editedWorkPackage.owner_id || ''} 
                      onValueChange={(value) => updateWorkPackage({ owner_id: value })}
                      disabled={isReadOnly}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Verantwortlichen auswählen" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableUsers.map((user) => (
                          <SelectItem key={user.id} value={user.id}>
                            {user.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {showDeadlineField && (
                  <div className="space-y-2">
                    <Label>Fälligkeit</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !editedWorkPackage.deadline && "text-muted-foreground"
                          )}
                          disabled={isReadOnly}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {editedWorkPackage.deadline ? 
                            format(new Date(editedWorkPackage.deadline), "PPP") : 
                            "Datum auswählen"
                          }
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={editedWorkPackage.deadline ? new Date(editedWorkPackage.deadline) : undefined}
                          onSelect={(date) => updateWorkPackage({ deadline: date?.toISOString() || null })}
                          initialFocus
                          className="p-3 pointer-events-auto"
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                )}
              </div>

              {showExternalComments && (
                <div className="space-y-2">
                  <Label htmlFor="external_comments">Anmerkungen</Label>
                  <Textarea
                    id="external_comments"
                    value={editedWorkPackage.external_comments || ''}
                    onChange={(e) => updateWorkPackage({ external_comments: e.target.value })}
                    rows={3}
                    placeholder="Ihre Anmerkungen zu diesem Arbeitspaket..."
                    disabled={isReadOnly}
                  />
                </div>
              )}
            </TabsContent>

            {/* Scope Tab - Enhanced with individual item management */}
            <TabsContent value="scope" className="space-y-4">
              {phaseData?.assumptions && (
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle className="text-base text-legal-gray">Annahmen</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{phaseData.assumptions}</p>
                  </CardContent>
                </Card>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* In Scope */}
                <Card className="shadow-card border-success/20">
                  <CardHeader>
                    <CardTitle className="text-base text-legal-gray flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-success" />
                      In Scope ({editedWorkPackage.in_scope?.length || 0})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ul className="space-y-2">
                      {(editedWorkPackage.in_scope || []).map((item, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm group">
                          <CheckCircle className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                          <span className="flex-1">{item}</span>
                          {!isReadOnly && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0 text-destructive opacity-0 group-hover:opacity-100"
                              onClick={() => removeScopeItem('in_scope', index)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          )}
                        </li>
                      ))}
                    </ul>
                    
                    {!isReadOnly && (
                      <div className="flex gap-2">
                        <Input
                          value={newScopeItem.in_scope}
                          onChange={(e) => setNewScopeItem(prev => ({ ...prev, in_scope: e.target.value }))}
                          placeholder="Neuen Punkt hinzufügen..."
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              addScopeItem('in_scope', newScopeItem.in_scope);
                              setNewScopeItem(prev => ({ ...prev, in_scope: '' }));
                            }
                          }}
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            addScopeItem('in_scope', newScopeItem.in_scope);
                            setNewScopeItem(prev => ({ ...prev, in_scope: '' }));
                          }}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Out of Scope */}
                <Card className="shadow-card border-muted/20">
                  <CardHeader>
                    <CardTitle className="text-base text-legal-gray flex items-center gap-2">
                      <Circle className="h-4 w-4 text-muted-foreground" />
                      Out of Scope ({editedWorkPackage.out_of_scope?.length || 0})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ul className="space-y-2">
                      {(editedWorkPackage.out_of_scope || []).map((item, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm group">
                          <Circle className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                          <span className="flex-1">{item}</span>
                          {!isReadOnly && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0 text-destructive opacity-0 group-hover:opacity-100"
                              onClick={() => removeScopeItem('out_of_scope', index)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          )}
                        </li>
                      ))}
                    </ul>
                    
                    {!isReadOnly && (
                      <div className="flex gap-2">
                        <Input
                          value={newScopeItem.out_of_scope}
                          onChange={(e) => setNewScopeItem(prev => ({ ...prev, out_of_scope: e.target.value }))}
                          placeholder="Neuen Punkt hinzufügen..."
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              addScopeItem('out_of_scope', newScopeItem.out_of_scope);
                              setNewScopeItem(prev => ({ ...prev, out_of_scope: '' }));
                            }
                          }}
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            addScopeItem('out_of_scope', newScopeItem.out_of_scope);
                            setNewScopeItem(prev => ({ ...prev, out_of_scope: '' }));
                          }}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Enhanced Questions Section */}
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle className="text-base text-legal-gray">
                    Rückfragen ({editedWorkPackage.questions?.length || 0})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-3">
                    {(editedWorkPackage.questions || []).map((question, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm group">
                        <div className="flex-1">
                          {typeof question === 'string' ? (
                            <p>{question}</p>
                          ) : (
                            <div>
                              <p className="font-medium">{question.text}</p>
                              <Badge variant="outline" className="text-xs mt-1">
                                {question.type === 'text' ? 'Text' : 
                                 question.type === 'checkbox' ? 'Checkbox' : 'Multiple Choice'}
                              </Badge>
                              {question.options && (
                                <ul className="text-xs text-muted-foreground mt-1 ml-4">
                                  {question.options.map((option, i) => (
                                    <li key={i}>• {option}</li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          )}
                        </div>
                        {!isReadOnly && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 text-destructive opacity-0 group-hover:opacity-100"
                            onClick={() => removeQuestion(index)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        )}
                      </li>
                    ))}
                  </ul>
                  
                  {!isReadOnly && (
                    <div className="space-y-3 border-t pt-4">
                      <div className="flex gap-2">
                        <Input
                          value={newQuestionText}
                          onChange={(e) => setNewQuestionText(e.target.value)}
                          placeholder="Neue Frage hinzufügen..."
                          className="flex-1"
                        />
                        <Select 
                          value={newQuestionType} 
                          onValueChange={(value: Question['type']) => setNewQuestionType(value)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="text">Text</SelectItem>
                            <SelectItem value="checkbox">Checkbox</SelectItem>
                            <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleAddQuestion}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      {newQuestionType === 'multiple_choice' && (
                        <div className="space-y-2">
                          <Label className="text-sm">Antwortoptionen:</Label>
                          <ul className="space-y-1">
                            {newQuestionOptions.map((option, index) => (
                              <li key={index} className="flex items-center gap-2 text-sm">
                                <span className="flex-1">{option}</span>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 w-6 p-0"
                                  onClick={() => setNewQuestionOptions(prev => prev.filter((_, i) => i !== index))}
                                >
                                  <X className="h-3 w-3" />
                                </Button>
                              </li>
                            ))}
                          </ul>
                          <div className="flex gap-2">
                            <Input
                              value={newQuestionOption}
                              onChange={(e) => setNewQuestionOption(e.target.value)}
                              placeholder="Option hinzufügen..."
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' && newQuestionOption.trim()) {
                                  setNewQuestionOptions(prev => [...prev, newQuestionOption.trim()]);
                                  setNewQuestionOption('');
                                }
                              }}
                            />
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                if (newQuestionOption.trim()) {
                                  setNewQuestionOptions(prev => [...prev, newQuestionOption.trim()]);
                                  setNewQuestionOption('');
                                }
                              }}
                            >
                              +
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Enhanced Pricing Tab - Full 10 seniority levels */}
            <TabsContent value="pricing" className="space-y-4">
              <div className="space-y-2">
                <Label>Vergütungsmodell</Label>
                <Select 
                  value={currentPricingType} 
                  onValueChange={(value: any) => updateWorkPackage({ pricing_type: value })}
                  disabled={isReadOnly}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {feeModelOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className={`text-xs ${option.color}`}>
                            {option.value}
                          </Badge>
                          <span>{option.label}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {currentPricingType === "aufwand" && (
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle className="text-base text-legal-gray">Stundensätze (EUR/h)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 gap-4">
                      {seniorityLevels.map((level) => (
                        <div key={level.key} className="flex items-center justify-between">
                          <Label className="text-sm font-medium min-w-[140px]">{level.label}:</Label>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">€</span>
                            <Input
                              type="text"
                              value={ratesDisplay[level.key] || ''}
                              onChange={(e) => updateRate(level.key, e.target.value)}
                              onBlur={() => handleRateBlur(level.key)}
                              className="w-28 text-right"
                              placeholder="0,00"
                              disabled={isReadOnly}
                            />
                            <span className="text-sm text-muted-foreground">/h</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {currentPricingType === "festpreis" && (
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle className="text-base text-legal-gray">Pauschalbetrag</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">€</span>
                      <Input
                        type="text"
                        value={fixedFeeDisplay}
                        onChange={(e) => {
                          setFixedFeeDisplay(e.target.value);
                          const numValue = parseGermanCurrency(e.target.value);
                          if (numValue !== null) {
                            updatePricing({ total_amount: numValue });
                          }
                        }}
                        onBlur={() => {
                          const numValue = parseGermanCurrency(fixedFeeDisplay);
                          if (numValue !== null) {
                            setFixedFeeDisplay(formatGermanCurrency(numValue));
                          }
                        }}
                        className="text-right"
                        placeholder="0,00"
                        disabled={isReadOnly}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      Fester Betrag für das gesamte Arbeitspaket, unabhängig vom tatsächlichen Zeitaufwand.
                    </p>
                  </CardContent>
                </Card>
              )}

              {currentPricingType === "cap" && (
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle className="text-base text-legal-gray">Budgetobergrenze</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">€</span>
                      <Input
                        type="text"
                        value={capAmountDisplay}
                        onChange={(e) => {
                          setCapAmountDisplay(e.target.value);
                          const numValue = parseGermanCurrency(e.target.value);
                          if (numValue !== null) {
                            updatePricing({ cap_amount: numValue });
                          }
                        }}
                        onBlur={() => {
                          const numValue = parseGermanCurrency(capAmountDisplay);
                          if (numValue !== null) {
                            setCapAmountDisplay(formatGermanCurrency(numValue));
                          }
                        }}
                        className="text-right"
                        placeholder="0,00"
                        disabled={isReadOnly}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Maximale Kostenbegrenzung bei stundenbasierter Abrechnung. Über diese Grenze hinaus fallen keine weiteren Kosten an.
                    </p>
                    
                    {/* Also show hourly rates for cap */}
                    <div className="border-t pt-4">
                      <Label className="text-sm font-medium mb-3 block">Zugrunde liegende Stundensätze:</Label>
                      <div className="grid grid-cols-1 gap-3">
                        {seniorityLevels.slice(0, 6).map((level) => (
                          <div key={level.key} className="flex items-center justify-between">
                            <Label className="text-sm">{level.label}:</Label>
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-muted-foreground">€</span>
                              <Input
                                type="text"
                                value={ratesDisplay[level.key] || ''}
                                onChange={(e) => updateRate(level.key, e.target.value)}
                                onBlur={() => handleRateBlur(level.key)}
                                className="w-24 text-right"
                                placeholder="0,00"
                                disabled={isReadOnly}
                              />
                              <span className="text-sm text-muted-foreground">/h</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Activities Tab - New */}
            {showActivitiesTab && (
              <TabsContent value="activities" className="space-y-4">
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle className="text-base text-legal-gray">
                      Aktivitäten ({editedWorkPackage.activities?.length || 0})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ul className="space-y-2">
                      {(editedWorkPackage.activities || []).map((activity) => (
                        <li key={activity.id} className="flex items-center gap-2 text-sm group">
                          <Checkbox
                            checked={activity.status === 'done'}
                            onCheckedChange={() => toggleActivity(activity.id)}
                            disabled={isReadOnly}
                          />
                          <span className={cn(
                            "flex-1",
                            activity.status === 'done' && "line-through text-muted-foreground"
                          )}>
                            {activity.description}
                          </span>
                          <Badge 
                            variant={activity.status === 'done' ? 'default' : 'secondary'}
                            className="text-xs"
                          >
                            {activity.status === 'done' ? 'Erledigt' : 'Offen'}
                          </Badge>
                        </li>
                      ))}
                    </ul>
                    
                    {!isReadOnly && (
                      <div className="flex gap-2 border-t pt-4">
                        <Input
                          value={newActivityDescription}
                          onChange={(e) => setNewActivityDescription(e.target.value)}
                          placeholder="Neue Aktivität hinzufügen..."
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && newActivityDescription.trim()) {
                              addActivity(newActivityDescription);
                              setNewActivityDescription('');
                            }
                          }}
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            if (newActivityDescription.trim()) {
                              addActivity(newActivityDescription);
                              setNewActivityDescription('');
                            }
                          }}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            )}
          </Tabs>
        </div>

        <SheetFooter>
          <Button variant="outline" onClick={onClose}>
            Abbrechen
          </Button>
          <Button 
            variant="default" 
            onClick={handleSave}
            disabled={!canSave}
          >
            {getSaveButtonText()}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}