import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { Euro, CheckCircle, Clock, HelpCircle, Loader2 } from "lucide-react";
import { formatGermanCurrency, parseGermanCurrency } from '@/utils/currencyUtils';
import { StandardWorkPackage, Question } from '@/types/workpackage';
import { EnhancedQuestionEditor } from '@/components/shared/EnhancedQuestionEditor';
import { EditableScopeSection } from '@/components/ui/editable-scope-section';
import { AutoExpandingTextarea } from '@/components/ui/auto-expanding-textarea';
import { PRICING_TYPE_VALUES, PRICING_TYPE_LABELS, getPricingTypeEnglish } from '@/constants/pricingTypes';
import { SENIORITY_LEVELS } from '@/constants/seniorityLevels';

/**
 * @deprecated This component is deprecated. Use UniversalWorkPackageDrawer instead.
 * 
 * ExternalWorkPackageDrawer - Legacy Bidder Work Package Editor
 * 
 * This component has been replaced by the unified UniversalWorkPackageDrawer 
 * which provides the same functionality with better consistency across the app.
 * 
 * Migration: Replace ExternalWorkPackageDrawer with UniversalWorkPackageDrawer
 * and set mode="external" and isExternal={true}
 */
interface ExternalWorkPackageDrawerProps {
  open: boolean;
  onClose: () => void;
  workPackage: StandardWorkPackage | null;
  mode?: 'buyer' | 'bidder';
  
  // Simple data loading and saving
  loadSubmissionData?: (workPackageId: string) => Promise<{
    pricing_data: Record<string, any>;
    question_answers: Record<string, any>;
    status: string;
    comments?: string;
  }>;
  onExplicitSave?: (workPackageId: string, data: any, status: 'draft' | 'submitted') => Promise<{ success: boolean; error?: string }>;
}

export function ExternalWorkPackageDrawer({ 
  open, 
  onClose, 
  workPackage, 
  loadSubmissionData,
  onExplicitSave,
  mode = 'bidder'
}: ExternalWorkPackageDrawerProps) {
  const { toast } = useToast();
  
  // Simple local state management
  const [localPricingData, setLocalPricingData] = useState<Record<string, any>>({});
  const [localAnswers, setLocalAnswers] = useState<Record<string, any>>({});
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [focusedValue, setFocusedValue] = useState<string>('');
  
  // Editable fields state for buyer mode
  const [description, setDescription] = useState(workPackage?.description || '');
  const [assumptions, setAssumptions] = useState(workPackage?.assumptions || '');
  const [inScope, setInScope] = useState<string[]>(workPackage?.in_scope || []);
  const [outOfScope, setOutOfScope] = useState<string[]>(workPackage?.out_of_scope || []);
  const [comments, setComments] = useState('');
  
  // Load data when drawer opens
  useEffect(() => {
    if (!open || !workPackage?.id || !loadSubmissionData) {
      setIsDataLoaded(true);
      return;
    }

    console.log('📥 [SIMPLE_LOAD] Loading data for:', workPackage.id);
    setIsDataLoaded(false);

    loadSubmissionData(workPackage.id)
      .then((data) => {
        console.log('📥 [SIMPLE_LOAD] Loaded:', data);
        setLocalPricingData(data.pricing_data || {});
        setLocalAnswers(data.question_answers || {});
        setComments(data.comments || '');
        setIsDataLoaded(true);
      })
      .catch((error) => {
        console.error('❌ [SIMPLE_LOAD] Failed:', error);
        setIsDataLoaded(true);
      });
  }, [open, workPackage?.id, loadSubmissionData]);

  // Clear data when work package changes
  useEffect(() => {
    if (!workPackage) return;
    setLocalAnswers({});
    setLocalPricingData({});
    setComments('');
    // Reset editable fields when work package changes
    setDescription(workPackage.description || '');
    setAssumptions(workPackage.assumptions || '');
    setInScope(workPackage.in_scope || []);
    setOutOfScope(workPackage.out_of_scope || []);
  }, [workPackage?.id]);

  if (!workPackage) return null;

  // Use centralized seniority level definitions
  const seniorityLevels = SENIORITY_LEVELS;

  // Currency handling
  const handleCurrencyChange = (field: string, value: string) => {
    const numericValue = parseGermanCurrency(value);
    const isHourlyRate = seniorityLevels.some(level => level.key === field);
    const saveField = isHourlyRate ? `rate_${field}` : field;
    
    setLocalPricingData(prev => ({
      ...prev,
      [saveField]: numericValue?.toString() || ''
    }));
  };

  const handleCurrencyFocus = (field: string) => {
    setFocusedField(field);
    const isHourlyRate = seniorityLevels.some(level => level.key === field);
    const currentValue = isHourlyRate ? localPricingData[`rate_${field}`] : localPricingData[field];
    setFocusedValue(currentValue ? currentValue.toString() : '');
  };

  const handleCurrencyBlur = () => {
    setFocusedField(null);
    setFocusedValue('');
  };

  const handleCurrencyInputChange = (field: string, value: string) => {
    const cleanValue = value.replace(/[^\d,.-]/g, '');
    setFocusedValue(cleanValue);
  };

  const getCurrencyDisplayValue = (field: string): string => {
    if (focusedField === field) {
      return focusedValue;
    }
    
    const isHourlyRate = seniorityLevels.some(level => level.key === field);
    let value;
    if (isHourlyRate) {
      value = localPricingData[`rate_${field}`] || localPricingData[field];
    } else {
      value = localPricingData[field];
    }
    
    if (!value || value === '') return '';
    const numericValue = typeof value === 'number' ? value : parseFloat(value) || 0;
    return formatGermanCurrency(numericValue);
  };

  // Question handling
  const handleQuestionChange = (questionKey: string, value: any) => {
    setLocalAnswers(prev => ({
      ...prev,
      [questionKey]: value
    }));
  };

  // Scan all form fields for save
  const scanAllFields = () => {
    const scannedData: any = {
      pricing_data: {},
      question_answers: {},
      comments
    };

    // Scan pricing fields
    if (workPackage.pricing_type === 'aufwand') {
      seniorityLevels.forEach(level => {
        const input = document.querySelector(`input[data-testid="rate-${level.key}"]`) as HTMLInputElement;
        if (input && input.value.trim()) {
          const cleanValue = input.value.replace(/[^\d,]/g, '').replace(',', '.');
          const numericValue = parseFloat(cleanValue) || 0;
          if (numericValue > 0) {
            scannedData.pricing_data[`rate_${level.key}`] = numericValue;
          }
        }
      });

      // Scan indicative amount (only for bidders)
      if (mode === 'bidder') {
        const indicativeInput = document.querySelector(`input[data-testid="indicative-amount"]`) as HTMLInputElement;
        if (indicativeInput && indicativeInput.value.trim()) {
          const parsedValue = parseGermanCurrency(indicativeInput.value);
          if (parsedValue && parsedValue > 0) {
            scannedData.pricing_data.indicative_amount = parsedValue;
          } else {
            scannedData.pricing_data.indicative_amount = null;
          }
        } else {
          scannedData.pricing_data.indicative_amount = null;
        }
      }
    } else if (workPackage.pricing_type === 'festpreis') {
      const fixedPriceInput = document.querySelector(`input[data-testid="fixed-price"]`) as HTMLInputElement;
      if (fixedPriceInput && fixedPriceInput.value.trim()) {
        const cleanValue = fixedPriceInput.value.replace(/[^\d,]/g, '').replace(',', '.');
        const numericValue = parseFloat(cleanValue) || 0;
        if (numericValue > 0) {
          scannedData.pricing_data.fixed_price = numericValue;
        }
      }
    }

    // Scan question answers
    workPackage.questions?.forEach(question => {
      const key = question.id || question.text;
      const localValue = localAnswers[key];
      if (localValue !== undefined && localValue !== '') {
        scannedData.question_answers[key] = localValue;
      }
    });

    // Include existing data
    Object.assign(scannedData.pricing_data, localPricingData);
    Object.assign(scannedData.question_answers, localAnswers);

    // Include buyer-editable fields if in buyer mode
    if (mode === 'buyer') {
      scannedData.description = description;
      scannedData.assumptions = assumptions;
      scannedData.in_scope = inScope;
      scannedData.out_of_scope = outOfScope;
    }

    return scannedData;
  };

  // Save handlers
  const handleSaveAsDraft = async () => {
    if (!onExplicitSave) return;
    
    setIsSaving(true);
    try {
      const allData = scanAllFields();
      const result = await onExplicitSave(workPackage.id, allData, 'draft');
      
      if (result.success) {
        toast({
          title: "Als Entwurf gespeichert",
          description: "Ihre Änderungen wurden gespeichert.",
        });
      } else {
        throw new Error(result.error || 'Save failed');
      }
    } catch (error) {
      console.error('❌ [SAVE_DRAFT] Failed:', error);
      toast({
        title: "Speichern fehlgeschlagen",
        description: "Fehler beim Speichern als Entwurf",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleMarkAsFinal = async () => {
    if (!onExplicitSave) return;
    
    setIsSaving(true);
    try {
      const allData = scanAllFields();
      const result = await onExplicitSave(workPackage.id, allData, 'submitted');
      
      if (result.success) {
        toast({
          title: "Als Final markiert",
          description: "Ihr Arbeitspaket wurde als final markiert.",
        });
        onClose();
      } else {
        throw new Error(result.error || 'Save failed');
      }
    } catch (error) {
      console.error('❌ [SAVE_FINAL] Failed:', error);
      toast({
        title: "Speichern fehlgeschlagen", 
        description: "Fehler beim Markieren als final",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Render pricing fields
  const renderPricingFields = () => {
    switch (workPackage.pricing_type) {
      case 'aufwand':
        return (
          <div className="space-y-6">
            {/* Hourly Rates Section */}
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-1">Stundensätze pro Seniority-Level</h4>
                <p className="text-sm text-muted-foreground">
                  Bitte geben Sie Ihre Stundensätze für die relevanten Seniority-Level ein.
                </p>
              </div>
              {seniorityLevels.map((level) => (
                <div key={level.key} className="space-y-2">
                  <Label htmlFor={`rate-${level.key}`}>{level.label}</Label>
                  <div className="relative">
                    <Euro className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id={`rate-${level.key}`}
                      data-testid={`rate-${level.key}`}
                      type="text"
                      value={getCurrencyDisplayValue(level.key)}
                      onChange={(e) => {
                        handleCurrencyInputChange(level.key, e.target.value);
                        handleCurrencyChange(level.key, e.target.value);
                      }}
                      onFocus={() => handleCurrencyFocus(level.key)}
                      onBlur={handleCurrencyBlur}
                      className="pl-10"
                      placeholder="0,00"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Indicative Amount Section - Only for Bidders */}
            {mode === 'bidder' && (
              <div className="space-y-3 pt-4 border-t">
                <div className="flex items-start gap-2">
                  <Label className="text-base font-semibold">
                    Indikativer Gesamtbetrag (optional)
                  </Label>
                  <HelpCircle className="h-4 w-4 text-muted-foreground mt-1" />
                </div>
                <p className="text-sm text-muted-foreground">
                  Sie können hier einen geschätzten Gesamtbetrag für dieses Arbeitspaket angeben. 
                  Dies dient dem Auftraggeber zur groben Orientierung und ist nicht bindend.
                </p>
                <div className="relative max-w-sm">
                  <Euro className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="indicative-amount"
                    data-testid="indicative-amount"
                    type="text"
                    value={getCurrencyDisplayValue('indicative_amount')}
                    onChange={(e) => {
                      handleCurrencyInputChange('indicative_amount', e.target.value);
                      handleCurrencyChange('indicative_amount', e.target.value);
                    }}
                    onFocus={() => handleCurrencyFocus('indicative_amount')}
                    onBlur={handleCurrencyBlur}
                    className="pl-10"
                    placeholder="z.B. 25.000,00"
                  />
                </div>
                <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 p-3 rounded-md border border-amber-200">
                  <Clock className="h-4 w-4 flex-shrink-0" />
                  <span>
                    Dieser Betrag ist eine unverbindliche Schätzung und dient nur zur Orientierung.
                  </span>
                </div>
              </div>
            )}
          </div>
        );

      case 'festpreis':
        return (
          <div className="space-y-2">
            <Label htmlFor="fixed-price">Fixed Price</Label>
            <div className="relative">
              <Euro className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="fixed-price"
                data-testid="fixed-price"
                type="text"
                value={getCurrencyDisplayValue('fixed_price')}
                onChange={(e) => {
                  handleCurrencyInputChange('fixed_price', e.target.value);
                  handleCurrencyChange('fixed_price', e.target.value);
                }}
                onFocus={() => handleCurrencyFocus('fixed_price')}
                onBlur={handleCurrencyBlur}
                className="pl-10"
                placeholder="0,00"
              />
            </div>
          </div>
        );

      default:
        return <p className="text-muted-foreground">No pricing fields for this type.</p>;
    }
  };

  return (
    <Sheet open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader>
          <div className="flex items-center justify-between">
            <SheetTitle className="text-xl font-semibold text-legal-gray pr-4">
              {workPackage.title}
            </SheetTitle>
            <div className="flex gap-2 flex-shrink-0">
              <Badge variant="secondary" className="w-fit">
                {getPricingTypeEnglish(workPackage.pricing_type)}
              </Badge>
            </div>
          </div>
        </SheetHeader>

        <div className="py-6 space-y-6 overflow-y-auto max-h-[calc(100vh-200px)]">
          {/* Loading state */}
          {!isDataLoaded && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span className="ml-2">Loading data...</span>
            </div>
          )}

          {isDataLoaded && (
            <>
              {/* Beschreibung */}
              <div>
                <h4 className="font-semibold text-legal-gray mb-2">Beschreibung</h4>
                {mode === 'buyer' ? (
                  <AutoExpandingTextarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Beschreibung des Arbeitspakets..."
                    minRows={2}
                    maxRows={8}
                  />
                ) : (
                  <div className="mt-1 p-3 bg-muted/30 rounded-md border min-h-[60px]">
                    <p className="text-sm text-muted-foreground">
                      {workPackage.description || 'Keine Beschreibung verfügbar'}
                    </p>
                  </div>
                )}
              </div>

              {/* Annahmen */}
              <div>
                <h4 className="font-semibold text-legal-gray mb-2">Annahmen</h4>
                {mode === 'buyer' ? (
                  <AutoExpandingTextarea
                    value={assumptions}
                    onChange={(e) => setAssumptions(e.target.value)}
                    placeholder="Annahmen für dieses Arbeitspaket..."
                    minRows={2}
                    maxRows={8}
                  />
                ) : (
                  <div className="mt-1 p-3 bg-muted/30 rounded-md border min-h-[60px]">
                    <p className="text-sm text-muted-foreground">
                      {workPackage.assumptions || 'Keine Annahmen definiert'}
                    </p>
                  </div>
                )}
              </div>

              {/* In Scope / Out of Scope */}
              <div className="space-y-4">
                <EditableScopeSection
                  title="In Scope"
                  items={mode === 'buyer' ? inScope : (workPackage.in_scope || [])}
                  onItemsChange={setInScope}
                  onMoveItem={mode === 'buyer' ? (index) => {
                    const moved = inScope[index];
                    setInScope(prev => prev.filter((_, i) => i !== index));
                    setOutOfScope(prev => [...prev, moved]);
                  } : undefined}
                  moveTooltip="Move to Out of Scope"
                  placeholder="Neuen In-Scope Punkt hinzufügen..."
                  readOnly={mode === 'bidder'}
                  icon={<CheckCircle className="h-4 w-4 text-success" />}
                />
                
                <EditableScopeSection
                  title="Out of Scope"
                  items={mode === 'buyer' ? outOfScope : (workPackage.out_of_scope || [])}
                  onItemsChange={setOutOfScope}
                  onMoveItem={mode === 'buyer' ? (index) => {
                    const moved = outOfScope[index];
                    setOutOfScope(prev => prev.filter((_, i) => i !== index));
                    setInScope(prev => [...prev, moved]);
                  } : undefined}
                  moveTooltip="Move to In Scope"
                  placeholder="Neuen Out-of-Scope Punkt hinzufügen..."
                  readOnly={mode === 'bidder'}
                  icon={<div className="h-4 w-4 rounded-full border-2 border-muted" />}
                />
              </div>

              {/* Questions */}
              {workPackage.questions && workPackage.questions.length > 0 && (
                <div className="border-t pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-legal-gray flex items-center gap-2">
                      <HelpCircle className="w-5 h-5" />
                      Questions
                    </h3>
                  </div>

                  <EnhancedQuestionEditor
                    questions={workPackage.questions}
                    onQuestionsChange={() => {}} // Read-only for structure
                    mode="answer"
                    answers={localAnswers}
                    onAnswerChange={handleQuestionChange}
                    disabled={false}
                  />
                </div>
              )}

              {/* Pricing Model */}
              <div className="border-t pt-6">
                <Label className="text-sm font-medium text-legal-gray">
                  Pricing Model (View Only)
                </Label>
                <div className="mt-1">
                  <Input 
                    value={PRICING_TYPE_LABELS[workPackage.pricing_type]}
                    disabled
                    className="bg-muted/30"
                  />
                </div>
              </div>

              {/* Pricing Fields */}
              <div>
                <h3 className="text-lg font-medium text-legal-gray mb-4">Your Pricing Proposal</h3>
                {renderPricingFields()}
              </div>

              {/* Kommentare */}
              <div>
                <h4 className="font-semibold text-legal-gray mb-2">Kommentare</h4>
                <AutoExpandingTextarea
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="Zusätzliche Kommentare oder Anmerkungen..."
                  minRows={3}
                  maxRows={10}
                />
              </div>
            </>
          )}
        </div>

        <SheetFooter className="border-t pt-4">
          <div className="flex gap-2 w-full">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveAsDraft}
              disabled={isSaving || !isDataLoaded}
              className="flex-1"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save as Draft'
              )}
            </Button>
            <Button
              onClick={handleMarkAsFinal}
              disabled={isSaving || !isDataLoaded}
              className="flex-1"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                'Mark as Final'
              )}
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}