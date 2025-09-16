import React, { useState, useEffect, useRef } from 'react';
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
import { CheckCircle, Circle, FileText, DollarSign, List, Calendar, User, Plus, Trash2, Activity, Check, Pencil, ChevronUp, ChevronDown } from 'lucide-react';
import { StandardWorkPackage } from '@/types/workpackage';
import { useEnhancedWorkPackageState } from '@/hooks/useEnhancedWorkPackageState';
import { formatGermanCurrency, parseGermanCurrency } from '@/utils/currencyUtils';

type DrawerMode = 'template' | 'external' | 'mandate' | 'ma-template' | 'view-only';

interface UnifiedWorkPackageDrawerProps {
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
  
  // Additional fields for different modes
  showOwnerField?: boolean;
  showDeadlineField?: boolean;
  showStatusField?: boolean;
  
  // Custom labels
  saveButtonText?: string;
  title?: string;
}

const feeModelOptions = [
  { value: 'aufwand', label: 'Aufwand (Stundenbasiert)', color: 'bg-primary/10 text-primary' },
  { value: 'festpreis', label: 'Festpreis (Pauschale)', color: 'bg-accent/10 text-accent' },
  { value: 'cap', label: 'Cap (Budgetobergrenze)', color: 'bg-warning/10 text-warning' }
];

const seniorityLevels = [
  { key: 'equity_partner', label: 'Equity Partner', defaultRate: 1000 },
  { key: 'partner', label: 'Partner', defaultRate: 750 },
  { key: 'counsel', label: 'Counsel', defaultRate: 600 },
  { key: 'associate_8', label: 'Associate 8', defaultRate: 400 },
  { key: 'associate_7', label: 'Associate 7', defaultRate: 375 },
  { key: 'associate_6', label: 'Associate 6', defaultRate: 350 },
  { key: 'associate_5', label: 'Associate 5', defaultRate: 325 },
  { key: 'associate_4', label: 'Associate 4', defaultRate: 300 },
  { key: 'associate_3', label: 'Associate 3', defaultRate: 275 },
  { key: 'associate_2', label: 'Associate 2', defaultRate: 250 },
  { key: 'associate_1', label: 'Associate 1', defaultRate: 225 }
];

export function UnifiedWorkPackageDrawer({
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
  showOwnerField = false,
  showDeadlineField = false,
  showStatusField = false,
  saveButtonText,
  title
}: UnifiedWorkPackageDrawerProps) {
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

  // Currency display states
  const [ratesDisplay, setRatesDisplay] = useState<{ [key: string]: string }>({});
  const [fixedFeeDisplay, setFixedFeeDisplay] = useState('');
  const [capAmountDisplay, setCapAmountDisplay] = useState('');

  const [newScopeItem, setNewScopeItem] = useState({ in_scope: '', out_of_scope: '' });
  const [newQuestion, setNewQuestion] = useState('');
  const [newActivity, setNewActivity] = useState('');
  
  // Editing state for scope items
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState('');
  
  // Refs for auto-expanding textareas
  const inScopeTextareaRef = useRef<HTMLTextAreaElement>(null);
  const outScopeTextareaRef = useRef<HTMLTextAreaElement>(null);

  // Initialize state when workPackage changes
  useEffect(() => {
    if (!workPackage) return;
    
    console.log('🔍 UnifiedWorkPackageDrawer - Received workPackage:', {
      id: workPackage.id,
      title: workPackage.title,
      pricing_details: workPackage.pricing_details,
      hourly_rates: workPackage.pricing_details?.hourly_rates
    });
    
    resetWorkPackage(workPackage);

    // Initialize currency displays - ONLY format non-null, non-zero values
    if (workPackage.pricing_details?.hourly_rates) {
      console.log('🔍 Processing hourly_rates for display:', workPackage.pricing_details.hourly_rates);
      const displays: { [key: string]: string } = {};
      Object.entries(workPackage.pricing_details.hourly_rates).forEach(([key, value]) => {
        // Only format if value exists and is not null/undefined
        if (value !== null && value !== undefined && value > 0) {
          displays[key] = formatGermanCurrency(value);
          console.log(`🔍 Formatting ${key}: ${value} -> ${displays[key]}`);
        } else {
          displays[key] = ''; // Keep empty fields empty
          console.log(`🔍 Skipping empty ${key}: ${value}`);
        }
      });
      console.log('🔍 Final ratesDisplay:', displays);
      setRatesDisplay(displays);
    } else {
      console.log('🔍 No hourly_rates found in pricing_details');
    }
    
    // Only format non-null, non-zero amounts
    if (workPackage.pricing_details?.total_amount && workPackage.pricing_details.total_amount > 0) {
      setFixedFeeDisplay(formatGermanCurrency(workPackage.pricing_details.total_amount));
    } else {
      setFixedFeeDisplay('');
    }
    
    if (workPackage.pricing_details?.cap_amount && workPackage.pricing_details.cap_amount > 0) {
      setCapAmountDisplay(formatGermanCurrency(workPackage.pricing_details.cap_amount));
    } else {
      setCapAmountDisplay('');
    }
  }, [workPackage, resetWorkPackage]);

  if (!editedWorkPackage) return null;

  const isReadOnly = !canEdit || mode === 'view-only';
  
  // Debug logging to trace prop values
  console.log('UnifiedWorkPackageDrawer debug:', {
    canEdit,
    mode,
    isReadOnly,
    workPackageTitle: workPackage?.title || 'No title',
    renderingIcons: !isReadOnly
  });
  const currentPricingType = editedWorkPackage.pricing_type || 'aufwand';

  const handleSave = () => {
    // DEBUG: Log what the drawer is sending
    console.log('🔍 [UnifiedWorkPackageDrawer.handleSave] About to save work package:', {
      id: editedWorkPackage.id,
      title: editedWorkPackage.title,
      in_scope: editedWorkPackage.in_scope,
      out_of_scope: editedWorkPackage.out_of_scope,
      questions: editedWorkPackage.questions,
      activities: editedWorkPackage.activities,
      in_scope_length: editedWorkPackage.in_scope?.length,
      out_of_scope_length: editedWorkPackage.out_of_scope?.length,
      questions_length: editedWorkPackage.questions?.length,
      activities_length: editedWorkPackage.activities?.length,
      timestamp: new Date().toISOString()
    });
    
    // All data is already in editedWorkPackage via the hook
    if (isExternal && onSubmit) {
      onSubmit(editedWorkPackage);
    } else if (onSave) {
      onSave(editedWorkPackage);
    }
  };

  const addScopeItem = (type: 'in_scope' | 'out_of_scope') => {
    const item = newScopeItem[type].trim();
    if (item) {
      const currentItems = editedWorkPackage[type] || [];
      updateScope(type, [...currentItems, item]);
      setNewScopeItem(prev => ({ ...prev, [type]: '' }));
      
      // Reset textarea height
      const textareaRef = type === 'in_scope' ? inScopeTextareaRef : outScopeTextareaRef;
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.rows = 2;
      }
    }
  };

  // Handle auto-expanding textarea
  const handleTextareaChange = (type: 'in_scope' | 'out_of_scope', value: string, textareaRef: React.RefObject<HTMLTextAreaElement>) => {
    setNewScopeItem(prev => ({ ...prev, [type]: value }));
    
    if (textareaRef.current) {
      // Reset height to auto to get the correct scrollHeight
      textareaRef.current.style.height = 'auto';
      // Calculate number of rows needed (minimum 2)
      const lineHeight = 20; // Approximate line height
      const padding = 16; // Approximate padding
      const scrollHeight = textareaRef.current.scrollHeight;
      const rows = Math.max(2, Math.ceil((scrollHeight - padding) / lineHeight));
      textareaRef.current.rows = rows;
    }
  };

  const removeScopeItem = (type: 'in_scope' | 'out_of_scope', index: number) => {
    const currentItems = editedWorkPackage[type] || [];
    updateScope(type, currentItems.filter((_, i) => i !== index));
  };

  // Edit scope item functions
  const editScopeItem = (type: 'in_scope' | 'out_of_scope', index: number, currentValue: string) => {
    setEditingItemId(`${type}-${index}`);
    setEditingValue(currentValue);
  };

  const saveScopeItem = (type: 'in_scope' | 'out_of_scope', index: number) => {
    if (editingValue.trim()) {
      const currentItems = editedWorkPackage[type] || [];
      const updatedItems = [...currentItems];
      updatedItems[index] = editingValue.trim();
      updateScope(type, updatedItems);
    }
    setEditingItemId(null);
    setEditingValue('');
  };

  const cancelEdit = () => {
    setEditingItemId(null);
    setEditingValue('');
  };

  const moveItemUp = (type: 'in_scope' | 'out_of_scope', index: number) => {
    if (index === 0) return;
    const currentItems = editedWorkPackage[type] || [];
    const updatedItems = [...currentItems];
    [updatedItems[index - 1], updatedItems[index]] = [updatedItems[index], updatedItems[index - 1]];
    updateScope(type, updatedItems);
  };

  const moveItemDown = (type: 'in_scope' | 'out_of_scope', index: number) => {
    const currentItems = editedWorkPackage[type] || [];
    if (index === currentItems.length - 1) return;
    const updatedItems = [...currentItems];
    [updatedItems[index], updatedItems[index + 1]] = [updatedItems[index + 1], updatedItems[index]];
    updateScope(type, updatedItems);
  };

  const addQuestion = () => {
    const question = newQuestion.trim();
    if (question) {
      const currentQuestions = editedWorkPackage.questions || [];
      updateQuestions([...currentQuestions, question]);
      setNewQuestion('');
    }
  };

  const removeQuestion = (index: number) => {
    const currentQuestions = editedWorkPackage.questions || [];
    updateQuestions(currentQuestions.filter((_, i) => i !== index));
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
      <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="text-legal-gray">{getDrawerTitle()}</SheetTitle>
          {/* Temporary debug indicator */}
          <div className="text-xs bg-yellow-100 p-2 rounded border mb-2">
            DEBUG: canEdit={String(canEdit)}, mode={mode}, isReadOnly={String(isReadOnly)}
          </div>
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
          </div>
        </SheetHeader>

        <div className="py-6">
          <Tabs defaultValue="description" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="description" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Details
              </TabsTrigger>
              <TabsTrigger value="activities" className="flex items-center gap-2">
                <Activity className="h-4 w-4" />
                Activities
              </TabsTrigger>
              <TabsTrigger value="scope" className="flex items-center gap-2">
                <List className="h-4 w-4" />
                Scope
              </TabsTrigger>
              <TabsTrigger value="pricing" className="flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Vergütung
              </TabsTrigger>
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
                  value={editedWorkPackage.description === '' ? undefined : editedWorkPackage.description || ''}
                  onChange={(e) => updateWorkPackage({ description: e.target.value })}
                  placeholder="Beschreibung des Arbeitspakets"
                  rows={4}
                  disabled={isReadOnly}
                />
              </div>

              <div className="grid grid-cols-1 gap-4">
                {showOwnerField && (
                  <div className="space-y-2">
                    <Label htmlFor="owner">Verantwortlicher</Label>
                    <Input
                      id="owner"
                      value={editedWorkPackage.owner_id || ''}
                      onChange={(e) => updateWorkPackage({ owner_id: e.target.value })}
                      disabled={isReadOnly}
                    />
                  </div>
                )}

                {showDeadlineField && (
                  <div className="space-y-2">
                    <Label htmlFor="deadline">Fälligkeit</Label>
                    <Input
                      id="deadline"
                      type="date"
                      value={editedWorkPackage.deadline || ''}
                      onChange={(e) => updateWorkPackage({ deadline: e.target.value })}
                      disabled={isReadOnly}
                    />
                  </div>
                )}

                {showStatusField && (
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select 
                      value={editedWorkPackage.status} 
                      onValueChange={(value: any) => updateWorkPackage({ status: value })}
                      disabled={isReadOnly}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="open">Offen</SelectItem>
                        <SelectItem value="in_progress">In Bearbeitung</SelectItem>
                        <SelectItem value="done">Erledigt</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

              {/* Questions section */}
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle className="text-base text-legal-gray">Rückfragen an Bieter</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-2">
                    {(editedWorkPackage.questions || []).map((question, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <span className="flex-1">{question}</span>
                        {!isReadOnly && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 text-destructive"
                            onClick={() => removeQuestion(index)}
                          >
                            ×
                          </Button>
                        )}
                      </li>
                    ))}
                  </ul>
                  
                  {!isReadOnly && (
                    <div className="flex gap-2">
                      <Input
                        value={newQuestion}
                        onChange={(e) => setNewQuestion(e.target.value)}
                        placeholder="Neue Frage hinzufügen..."
                        onKeyDown={(e) => e.key === 'Enter' && addQuestion()}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={addQuestion}
                      >
                        +
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="activities" className="space-y-4">
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle className="text-base text-legal-gray flex items-center gap-2">
                    <Activity className="h-4 w-4" />
                    Aktivitäten & Checkliste
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-2">
                    {(editedWorkPackage.activities || []).map((activity, index) => (
                      <li key={activity.id || index} className="flex items-start gap-2 text-sm">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={() => {
                            const updatedActivities = [...(editedWorkPackage.activities || [])];
                            updatedActivities[index] = {
                              ...activity,
                              status: activity.status === 'done' ? 'open' : 'done'
                            };
                            updateWorkPackage({ activities: updatedActivities });
                          }}
                          disabled={isReadOnly}
                        >
                          {activity.status === 'done' ? 
                            <CheckCircle className="h-4 w-4 text-success" /> : 
                            <Circle className="h-4 w-4 text-muted-foreground" />
                          }
                        </Button>
                        <span className={`flex-1 ${activity.status === 'done' ? 'line-through text-muted-foreground' : ''}`}>
                          {activity.description}
                        </span>
                        {!isReadOnly && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 text-destructive"
                            onClick={() => {
                              const updatedActivities = (editedWorkPackage.activities || []).filter((_, i) => i !== index);
                              updateWorkPackage({ activities: updatedActivities });
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </li>
                    ))}
                  </ul>
                  
                  {!isReadOnly && (
                    <div className="flex gap-2">
                      <Input
                        value={newActivity}
                        onChange={(e) => setNewActivity(e.target.value)}
                        placeholder="Neue Aktivität hinzufügen..."
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            if (newActivity.trim()) {
                              const newActivityObj = {
                                id: `activity_${Date.now()}`,
                                work_package_id: editedWorkPackage.id,
                                description: newActivity.trim(),
                                status: 'open' as const
                              };
                              const updatedActivities = [...(editedWorkPackage.activities || []), newActivityObj];
                              updateWorkPackage({ activities: updatedActivities });
                              setNewActivity('');
                            }
                          }
                        }}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (newActivity.trim()) {
                            const newActivityObj = {
                              id: `activity_${Date.now()}`,
                              work_package_id: editedWorkPackage.id,
                              description: newActivity.trim(),
                              status: 'open' as const
                            };
                            const updatedActivities = [...(editedWorkPackage.activities || []), newActivityObj];
                            updateWorkPackage({ activities: updatedActivities });
                            setNewActivity('');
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

              <div className="space-y-4">
                <Card className="shadow-card border-success/20">
                  <CardHeader>
                    <CardTitle className="text-base text-legal-gray flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-success" />
                      In Scope
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                     <ul className="space-y-2">
                       {(editedWorkPackage.in_scope || []).map((item, index) => (
                         <li key={index} className="flex items-start gap-2 text-sm">
                           <CheckCircle className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                           <div className="flex-1">
                             {editingItemId === `in_scope-${index}` ? (
                               <Input
                                 value={editingValue}
                                 onChange={(e) => setEditingValue(e.target.value)}
                                 onKeyDown={(e) => {
                                   if (e.key === 'Enter') saveScopeItem('in_scope', index);
                                   if (e.key === 'Escape') cancelEdit();
                                 }}
                                 onBlur={() => saveScopeItem('in_scope', index)}
                                 className="text-sm"
                                 autoFocus
                               />
                             ) : (
                               <span>{item}</span>
                             )}
                           </div>
                           {!isReadOnly && (
                             <div className="flex items-center gap-1">
                               <Button
                                 variant="ghost"
                                 size="sm"
                                 className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
                                 onClick={() => editScopeItem('in_scope', index, item)}
                                 title="Bearbeiten"
                               >
                                 <Pencil className="h-3 w-3" />
                               </Button>
                               <Button
                                 variant="ghost"
                                 size="sm"
                                 className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
                                 onClick={() => moveItemUp('in_scope', index)}
                                 disabled={index === 0}
                                 title="Nach oben"
                               >
                                 <ChevronUp className="h-3 w-3" />
                               </Button>
                               <Button
                                 variant="ghost"
                                 size="sm"
                                 className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
                                 onClick={() => moveItemDown('in_scope', index)}
                                 disabled={index === (editedWorkPackage.in_scope || []).length - 1}
                                 title="Nach unten"
                               >
                                 <ChevronDown className="h-3 w-3" />
                               </Button>
                               <Button
                                 variant="ghost"
                                 size="sm"
                                 className="h-6 w-6 p-0 text-destructive hover:text-destructive/80"
                                 onClick={() => removeScopeItem('in_scope', index)}
                                 title="Löschen"
                               >
                                 <Trash2 className="h-3 w-3" />
                               </Button>
                             </div>
                           )}
                         </li>
                       ))}
                     </ul>
                    
                    {!isReadOnly && (
                      <div className="flex gap-2">
                        <Textarea
                          ref={inScopeTextareaRef}
                          value={newScopeItem.in_scope}
                          onChange={(e) => handleTextareaChange('in_scope', e.target.value, inScopeTextareaRef)}
                          placeholder="Neuen Punkt hinzufügen..."
                          rows={2}
                          className="resize-none"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => addScopeItem('in_scope')}
                          className="self-start mt-2"
                        >
                          +
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className="shadow-card border-muted/20">
                  <CardHeader>
                    <CardTitle className="text-base text-legal-gray flex items-center gap-2">
                      <Circle className="h-4 w-4 text-muted-foreground" />
                      Out of Scope
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                     <ul className="space-y-2">
                       {(editedWorkPackage.out_of_scope || []).map((item, index) => (
                         <li key={index} className="flex items-start gap-2 text-sm">
                           <Circle className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                           <div className="flex-1">
                             {editingItemId === `out_of_scope-${index}` ? (
                               <Input
                                 value={editingValue}
                                 onChange={(e) => setEditingValue(e.target.value)}
                                 onKeyDown={(e) => {
                                   if (e.key === 'Enter') saveScopeItem('out_of_scope', index);
                                   if (e.key === 'Escape') cancelEdit();
                                 }}
                                 onBlur={() => saveScopeItem('out_of_scope', index)}
                                 className="text-sm"
                                 autoFocus
                               />
                             ) : (
                               <span>{item}</span>
                             )}
                           </div>
                           {!isReadOnly && (
                             <div className="flex items-center gap-1">
                               <Button
                                 variant="ghost"
                                 size="sm"
                                 className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
                                 onClick={() => editScopeItem('out_of_scope', index, item)}
                                 title="Bearbeiten"
                               >
                                 <Pencil className="h-3 w-3" />
                               </Button>
                               <Button
                                 variant="ghost"
                                 size="sm"
                                 className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
                                 onClick={() => moveItemUp('out_of_scope', index)}
                                 disabled={index === 0}
                                 title="Nach oben"
                               >
                                 <ChevronUp className="h-3 w-3" />
                               </Button>
                               <Button
                                 variant="ghost"
                                 size="sm"
                                 className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
                                 onClick={() => moveItemDown('out_of_scope', index)}
                                 disabled={index === (editedWorkPackage.out_of_scope || []).length - 1}
                                 title="Nach unten"
                               >
                                 <ChevronDown className="h-3 w-3" />
                               </Button>
                               <Button
                                 variant="ghost"
                                 size="sm"
                                 className="h-6 w-6 p-0 text-destructive hover:text-destructive/80"
                                 onClick={() => removeScopeItem('out_of_scope', index)}
                                 title="Löschen"
                               >
                                 <Trash2 className="h-3 w-3" />
                               </Button>
                             </div>
                           )}
                         </li>
                       ))}
                     </ul>
                    
                    {!isReadOnly && (
                      <div className="flex gap-2">
                        <Textarea
                          ref={outScopeTextareaRef}
                          value={newScopeItem.out_of_scope}
                          onChange={(e) => handleTextareaChange('out_of_scope', e.target.value, outScopeTextareaRef)}
                          placeholder="Neuen Punkt hinzufügen..."
                          rows={2}
                          className="resize-none"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => addScopeItem('out_of_scope')}
                          className="self-start mt-2"
                        >
                          +
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

            </TabsContent>

            <TabsContent value="pricing" className="space-y-4">
              <div className="space-y-2">
                <Label>Vergütungsmodell</Label>
                <Select 
                  value={currentPricingType} 
                  onValueChange={(value) => updateWorkPackage({ pricing_type: value as any })}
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

              {currentPricingType === 'aufwand' && (
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle className="text-base text-legal-gray">Stundensätze (EUR/h)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 gap-4">
                      {seniorityLevels.map((level) => (
                        <div key={level.key} className="flex items-center justify-between">
                          <Label className="text-sm font-medium">{level.label}:</Label>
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
                  </CardContent>
                </Card>
              )}

              {currentPricingType === 'festpreis' && (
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
                            const formatted = formatGermanCurrency(numValue);
                            setFixedFeeDisplay(formatted);
                          }
                        }}
                        className="text-right"
                        placeholder="0,00"
                        disabled={isReadOnly}
                      />
                    </div>
                  </CardContent>
                </Card>
              )}

              {currentPricingType === 'cap' && (
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle className="text-base text-legal-gray">Budgetobergrenze</CardTitle>
                  </CardHeader>
                  <CardContent>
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
                            const formatted = formatGermanCurrency(numValue);
                            setCapAmountDisplay(formatted);
                          }
                        }}
                        className="text-right"
                        placeholder="0,00"
                        disabled={isReadOnly}
                      />
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>

        <SheetFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>
            {isReadOnly ? 'Schließen' : 'Abbrechen'}
          </Button>
          {!isReadOnly && (
            <Button 
              variant="professional" 
              onClick={handleSave}
              disabled={!canSave}
            >
              {getSaveButtonText()}
            </Button>
          )}
          {hasChanges && (
            <div className="text-xs text-muted-foreground">
              Nicht gespeicherte Änderungen
            </div>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}