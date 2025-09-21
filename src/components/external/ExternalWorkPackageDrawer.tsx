import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { Euro, CheckCircle, Clock, HelpCircle, Plus, Trash2, Edit2, Check, X, ChevronUp, ChevronDown, Activity, User, Calendar } from "lucide-react";
import { formatGermanCurrency, parseGermanCurrency } from '@/utils/currencyUtils';
import { StandardWorkPackage, Question } from '@/types/workpackage';
import { useEnhancedWorkPackageState } from '@/hooks/useEnhancedWorkPackageState';
import { EnhancedQuestionEditor } from '@/components/shared/EnhancedQuestionEditor';
import { PRICING_TYPE_VALUES, PRICING_TYPE_LABELS, getPricingTypeEnglish } from '@/constants/pricingTypes';
import { PricingDataBridge } from '@/services/PricingDataBridge';
import { StatusMapper } from '@/services/StatusMapper';

// Auto-resizing textarea component for scope items
const AutoResizeTextarea = ({ value, onChange, placeholder, disabled, index, onMoveUp, onMoveDown, onDelete, canMoveUp, canMoveDown, readOnly }: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  index: number;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onDelete?: () => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
  readOnly?: boolean;
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [value]);

  return (
    <div className="flex items-start gap-2 group">
      <Textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled || readOnly}
        className="resize-none overflow-hidden flex-1 min-h-[40px]"
        rows={1}
      />
      {!readOnly && !disabled && (
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            variant="ghost"
            size="sm"
            onClick={onMoveUp}
            disabled={!canMoveUp}
            className="h-8 w-8 p-0"
          >
            <ChevronUp className="h-3 w-3" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onMoveDown}
            disabled={!canMoveDown}
            className="h-8 w-8 p-0"
          >
            <ChevronDown className="h-3 w-3" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onDelete}
            className="h-8 w-8 p-0 text-destructive"
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      )}
    </div>
  );
};

// Universal drawer mode types
type DrawerMode = 'external' | 'internal' | 'template' | 'ma-template' | 'view-only';

interface ExternalSubmission {
  id: string;
  work_package_id: string;
  pricing_data: any;
  question_answers: any;
  status: string;
  submitted_at: string;
}

// Enhanced universal interface supporting all use cases
interface ExternalWorkPackageDrawerProps {
  open: boolean;
  onClose: () => void;
  workPackage: StandardWorkPackage | null;
  
  // Mode determines behavior and UI layout
  mode?: DrawerMode;
  
  // External mode props (backward compatibility)
  submission?: ExternalSubmission | null;
  onPricingChange?: (workPackageId: string, data: Record<string, any>) => void;
  onSave?: (workPackageId: string, isFinal: boolean, status?: string) => void;
  saving?: boolean;
  
  // Universal mode props
  onUniversalSave?: (workPackage: StandardWorkPackage) => void;
  onSubmit?: (workPackage: StandardWorkPackage) => void;
  
  // Field visibility controls
  showOwnerField?: boolean;
  showDeadlineField?: boolean;
  showStatusField?: boolean;
  canEdit?: boolean;
  
  // External mode specific
  isExternal?: boolean;
  submissionStatus?: 'draft' | 'final';
  
  // Phase/context data
  phaseData?: {
    name?: string;
    assumptions?: string;
    in_scope?: string[];
    out_scope?: string[];
  };
  
  // Custom labels
  saveButtonText?: string;
  title?: string;
}

export function ExternalWorkPackageDrawer({ 
  open, 
  onClose, 
  workPackage, 
  mode = 'external',
  submission, 
  onPricingChange, 
  onSave, 
  saving = false,
  onUniversalSave,
  onSubmit,
  showOwnerField = false,
  showDeadlineField = false,
  showStatusField = false,
  canEdit = true,
  isExternal = false,
  submissionStatus = 'draft',
  phaseData,
  saveButtonText,
  title
}: ExternalWorkPackageDrawerProps) {
  // Early return before any hooks to avoid hook count mismatch
  if (!workPackage) return null;

  const { toast } = useToast();
  
  // DEBUG: Log all props received by the drawer
  console.log('🔍 [DRAWER_PROPS] ExternalWorkPackageDrawer received props:', {
    open,
    mode,
    workPackageId: workPackage?.id,
    questionsCount: workPackage?.questions?.length || 0,
    questions: workPackage?.questions,
    hasOnPricingChange: !!onPricingChange,
    onPricingChangeType: typeof onPricingChange,
    hasOnSave: !!onSave,
    hasOnUniversalSave: !!onUniversalSave,
    hasOnSubmit: !!onSubmit,
    canEdit,
    isExternal,
    submissionStatus,
    hasPropSubmission: !!submission,
    timestamp: new Date().toISOString()
  });
  
  // Enhanced state management using the unified hook
  const { 
    workPackage: editedWorkPackage, 
    updateWorkPackage, 
    updateScope, 
    updateQuestions,
    updatePricing,
    resetWorkPackage,
    hasChanges
  } = useEnhancedWorkPackageState(workPackage);
  
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [focusedValue, setFocusedValue] = useState<string>('');
  const [newScopeItem, setNewScopeItem] = useState({ in_scope: '', out_of_scope: '' });
  
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState('');
  
  // Local state for immediate question answer updates
  const [localAnswers, setLocalAnswers] = useState<Record<string, any>>({});
  
  // Use ref to track work package ID changes and prevent circular dependencies
  const workPackageIdRef = useRef<string | null>(null);

  // Initialize when workPackage changes - removed resetWorkPackage from deps to break circular dependency
  useEffect(() => {
    if (!workPackage) return;
    resetWorkPackage(workPackage);
  }, [workPackage]);

  // Initialize local answers when submission changes (but don't reset after saves)
  useEffect(() => {
    if (!workPackage || !submission) return;
    
    // Only reset when switching to a different work package or when we have fresh submission data
    const isDifferentWorkPackage = workPackageIdRef.current !== workPackage.id;
    const hasNewSubmissionData = submission?.question_answers && Object.keys(submission.question_answers).length > 0;
    const hasEmptyLocalAnswers = Object.keys(localAnswers).length === 0;
    
    // Update ref to current work package ID
    workPackageIdRef.current = workPackage.id;
    
    if (isDifferentWorkPackage && hasNewSubmissionData) {
      console.log('🔍 [LOCAL_ANSWERS] Switching work package, loading submission data:', workPackage.id);
      setLocalAnswers(submission.question_answers);
    } else if (hasEmptyLocalAnswers && hasNewSubmissionData) {
      console.log('🔍 [LOCAL_ANSWERS] Initializing empty local state with submission data');
      setLocalAnswers(submission.question_answers);
    } else if (hasEmptyLocalAnswers && !hasNewSubmissionData) {
      console.log('🔍 [LOCAL_ANSWERS] Initializing truly empty state');
      setLocalAnswers({});
    }
    // Don't reset if we already have local data - preserve user input
  }, [submission?.question_answers, workPackage?.id]);


  if (!editedWorkPackage) return null;

  // Determine edit state based on mode and props
  const currentStatus = submission?.status || 'open';
  const isOpen = currentStatus === 'open';
  const isDraft = currentStatus === 'draft';
  const isFinal = currentStatus === 'final';
  const isReadOnly = mode === 'view-only' || !canEdit || (mode === 'external' && isFinal);
  const pricingData = submission?.pricing_data || {};


  // Using shared currency utilities from @/utils/currencyUtils

  // FIXED: Single save path with consistent field naming and complete data structure
  const handleCurrencyChange = (field: string, value: string) => {
    console.log('🔍 [CURRENCY CHANGE] Called with:', { field, value });
    console.log('🔍 [CURRENCY CHANGE] Prerequisites check:', {
      hasOnPricingChange: !!onPricingChange,
      editedWorkPackageId: editedWorkPackage?.id,
      mode,
      currentPricingData: pricingData
    });
    
    const numericValue = parseGermanCurrency(value);
    console.log('🔍 [CURRENCY CHANGE] Parsed value:', { original: value, numeric: numericValue });
    
    if (onPricingChange && editedWorkPackage?.id) {
      // ALWAYS save with rate_ prefix for hourly rates
      const isHourlyRate = ['equity_partner', 'partner', 'counsel', 'senior_associate', 'associate', 'junior_associate', 
                           'associate_8', 'associate_7', 'associate_6', 'associate_5', 'associate_4', 'associate_3', 'associate_2', 'associate_1'].includes(field);
      
      const saveField = isHourlyRate ? `rate_${field}` : field;
      
      // Build complete pricing data object with the updated field
      const updatedPricingData = {
        ...pricingData,
        [saveField]: numericValue?.toString() || ''
      };
      
      console.log('🔍 [CURRENCY CHANGE] About to save complete pricing data:', {
        originalField: field,
        saveField: saveField,
        value: numericValue?.toString() || '',
        isHourlyRate,
        workPackageId: editedWorkPackage.id,
        completePricingData: updatedPricingData
      });
      
      // Pass complete data structure expected by ExternalAnbieterBoard
      onPricingChange(editedWorkPackage.id, { 
        pricing_data: updatedPricingData,
        question_answers: submission?.question_answers || {}
      });
      
      console.log('💾 [CURRENCY_SAVE] Complete data structure saved successfully');
    } else {
      console.log('🔍 [CURRENCY CHANGE] Skipping save - missing prerequisites');
    }
  };

  const handleCurrencyFocus = (field: string) => {
    console.log('🔍 [FOCUS_DEBUG] handleCurrencyFocus called:', { 
      field, 
      directValue: pricingData[field],
      rateValue: pricingData[`rate_${field}`]
    });
    
    setFocusedField(field);
    
    // Use the same logic as getCurrencyDisplayValue for consistency
    let currentValue;
    if (seniorityLevels.some(level => level.key === field)) {
      // For hourly rates, prioritize rate_ prefix format
      currentValue = pricingData[`rate_${field}`] !== undefined ? pricingData[`rate_${field}`] : pricingData[field];
    } else {
      // For other fields (fixed_price, cap_amount), use direct field name
      currentValue = pricingData[field];
    }
    
    console.log('🔍 [FOCUS_VALUE] Final value for focus:', { field, currentValue });
    setFocusedValue(currentValue ? currentValue.toString() : '');
  };

  const handleCurrencyBlur = (field: string) => {
    // SIMPLIFIED: Only clear focus states - saving is handled by keystroke for consistency
    setFocusedField(null);
    setFocusedValue('');
    
    console.log('💾 [BLUR_ONLY] Clearing focus (no duplicate save):', {
      field: field,
      note: 'Saving is handled consistently by keystroke only'
    });
  };

  const handleCurrencyInputChange = (field: string, value: string) => {
    console.log('🔍 [CURRENCY INPUT] Called with:', { field, value, mode });
    
    // Special debug for equity_partner
    if (field === 'equity_partner') {
      console.log('🔍 [EQUITY_PARTNER_DEBUG] Special tracking:', {
        value,
        mode,
        hasOnPricingChange: !!onPricingChange,
        editedWorkPackageId: editedWorkPackage?.id
      });
    }
    
    // Only allow numbers, commas, and periods during editing
    const cleanValue = value.replace(/[^\d,.-]/g, '');
    setFocusedValue(cleanValue);
    
    console.log('🔍 [CURRENCY INPUT] Debug state:', {
      mode,
      hasOnPricingChange: !!onPricingChange,
      editedWorkPackageId: editedWorkPackage?.id,
      cleanValue
    });
    
    // CRITICAL FIX: Actually save the data as the user types
    if (mode === 'external') {
      console.log('🔍 [CURRENCY INPUT] Calling handleCurrencyChange...');
      handleCurrencyChange(field, cleanValue);
    } else {
      console.log('🔍 [CURRENCY INPUT] Mode is not external, skipping save');
    }
  };

  // FIXED: Get display value with consistent field reading (prioritize rate_ prefix format)
  const getCurrencyDisplayValue = (field: string): string => {
    // Special debug for equity_partner
    if (field === 'equity_partner') {
      console.log('🔍 [EQUITY_PARTNER_GET_VALUE] Called getCurrencyDisplayValue for equity_partner:', {
        field,
        focusedField,
        focusedValue,
        isFocused: focusedField === field,
        pricingDataValue: pricingData[field],
        rateFieldValue: pricingData[`rate_${field}`]
      });
    }
    
    // If this field is focused, show the raw editing value
    if (focusedField === field) {
      return focusedValue;
    }
    
    // For hourly rates, check BOTH formats and prioritize rate_ prefix format
    const isHourlyRate = ['equity_partner', 'partner', 'counsel', 'senior_associate', 'associate', 'junior_associate', 
                         'associate_8', 'associate_7', 'associate_6', 'associate_5', 'associate_4', 'associate_3', 'associate_2', 'associate_1'].includes(field);
    
    let value;
    if (isHourlyRate) {
      // Check new format first (rate_ prefix)
      value = pricingData[`rate_${field}`];
      if (!value || value === '') {
        // Fallback to old format (no prefix) for migration
        value = pricingData[field];
      }
    } else {
      // For non-hourly fields, use direct field name
      value = pricingData[field];
    }
    
    if (!value || value === '') return '';
    const numericValue = typeof value === 'number' ? value : parseFloat(value) || 0;
    return formatGermanCurrency(numericValue);
  };

  // Debounced question change handler to prevent rapid-fire saves
  const handleQuestionChange = (questionKey: string, value: any) => {
    // Immediately update local state for instant UI feedback
    const updatedLocalAnswers = {
      ...localAnswers,
      [questionKey]: value
    };
    setLocalAnswers(updatedLocalAnswers);
    
    console.log('🔍 [QUESTION_CHANGE] Updated local answers:', { questionKey, value, mode });
    
    // Enhanced debouncing for external mode to prevent rapid-fire saves and race conditions
    if (mode === 'external' && onPricingChange && editedWorkPackage?.id) {
      // Clear any existing timeout
      clearTimeout(questionSaveTimeout.current);
      
      // Increased debounce delay to prevent race conditions
      questionSaveTimeout.current = setTimeout(() => {
        console.log('🔍 [QUESTION_CHANGE] Debounced save triggered with anti-race protection');
        
        // Only save if the local state hasn't changed in the meantime (anti-race condition check)
        if (localAnswers[questionKey] === value || updatedLocalAnswers[questionKey] === value) {
          onPricingChange(editedWorkPackage.id, { 
            pricing_data: submission?.pricing_data || {},
            question_answers: updatedLocalAnswers 
          });
        } else {
          console.log('🔍 [QUESTION_CHANGE] Save cancelled due to state change during debounce');
        }
      }, 800); // Increased to 800ms to prevent race conditions
    }
  };
  
  // Add timeout ref for debouncing
  const questionSaveTimeout = useRef<NodeJS.Timeout | null>(null);

  // FIXED: Enhanced save handler with proper status management and data persistence
  const handleSave = (isFinal: boolean = false) => {
    console.log('💾 [DRAWER_SAVE] Save triggered:', {
      mode,
      isFinal,
      workPackageId: editedWorkPackage.id,
      hasOnSave: !!onSave,
      hasOnUniversalSave: !!onUniversalSave,
      hasOnSubmit: !!onSubmit,
      currentPricingData: submission?.pricing_data,
      currentAnswers: Object.keys(localAnswers).length,
      timestamp: new Date().toISOString()
    });

    try {
      if (mode === 'external' && onPricingChange && editedWorkPackage?.id) {
        // Collect all current pricing data from the form fields
        const currentPricingData = { ...submission?.pricing_data };
        
        // Get all current form values for pricing
        const pricingFields = ['fixed_price', 'cap_amount', 'total_amount'];
        const seniorityLevels = ['equity_partner', 'partner', 'counsel', 'senior_associate', 'associate', 'junior_associate'];
        
        pricingFields.forEach(field => {
          const value = getCurrencyDisplayValue(field);
          if (value) {
            const numericValue = parseGermanCurrency(value);
            if (numericValue !== null) {
              currentPricingData[field] = numericValue.toString();
            }
          }
        });
        
        seniorityLevels.forEach(level => {
          const value = getCurrencyDisplayValue(level);
          if (value) {
            const numericValue = parseGermanCurrency(value);
            if (numericValue !== null) {
              currentPricingData[`rate_${level}`] = numericValue.toString();
            }
          }
        });
        
        // Save with the correct status
        const status = isFinal ? 'final' : 'draft';
        
        // First save the data via onPricingChange
        const normalizedPricingData = PricingDataBridge.normalizePricingData(currentPricingData);
        
        // Log for debugging
        PricingDataBridge.logPricingFormats(normalizedPricingData, 'ExternalWorkPackageDrawer Save');
        
        onPricingChange(editedWorkPackage.id, { 
          pricing_data: normalizedPricingData,
          question_answers: localAnswers,
          status: status
        });
        
        // Then call the save handler with the correct status
        if (onSave) {
          onSave(editedWorkPackage.id, isFinal, status);
        }
        
        // CRITICAL: Keep localAnswers intact to prevent UI data loss
        console.log('💾 [DRAWER_SAVE] Data preserved in local state for persistent UI:', {
          localAnswersCount: Object.keys(localAnswers).length,
          pricingDataKeys: Object.keys(currentPricingData).length
        });
        
        toast({
          title: isFinal ? "Als Final markiert" : "Als Entwurf gespeichert",
          description: `Status: ${status} - Ihre Daten bleiben erhalten`,
        });
      } else if (onUniversalSave) {
        onUniversalSave(editedWorkPackage);
      } else if (onSubmit) {
        onSubmit(editedWorkPackage);
      } else {
        console.warn('💾 [DRAWER_SAVE] No save handler available');
        toast({
          title: "Speichern nicht verfügbar",
          description: "Kein Speicher-Handler verfügbar",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('💾 [DRAWER_SAVE_ERROR] Save handler failed:', error);
      toast({
        title: "Speichern fehlgeschlagen",
        description: "Fehler beim Ausführen des Speicher-Vorgangs",
        variant: "destructive"
      });
    }
  };

  // Scope management functions for non-external modes
  const addScopeItem = (type: 'in_scope' | 'out_of_scope') => {
    const item = newScopeItem[type].trim();
    if (item) {
      const currentItems = editedWorkPackage[type] || [];
      updateScope(type, [...currentItems, item]);
      setNewScopeItem(prev => ({ ...prev, [type]: '' }));
    }
  };

  const removeScopeItem = (type: 'in_scope' | 'out_of_scope', index: number) => {
    const currentItems = editedWorkPackage[type] || [];
    updateScope(type, currentItems.filter((_, i) => i !== index));
  };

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


  // Standard seniority levels - using standardized keys (no rate_ prefix)
  const seniorityLevels = [
    { key: 'equity_partner', label: 'Equity Partner' },
    { key: 'partner', label: 'Partner' },
    { key: 'associate_8', label: 'Associate 8' },
    { key: 'associate_7', label: 'Associate 7' },
    { key: 'associate_6', label: 'Associate 6' },
    { key: 'associate_5', label: 'Associate 5' },
    { key: 'associate_4', label: 'Associate 4' },
    { key: 'associate_3', label: 'Associate 3' },
    { key: 'associate_2', label: 'Associate 2' },
    { key: 'associate_1', label: 'Associate 1' },
  ];

  const renderPricingFields = () => {
    if (!editedWorkPackage) return null;
    
    switch (editedWorkPackage.pricing_type) {
      case 'aufwand':
        return (
          <div className="space-y-4">
            <h4 className="font-medium">Hourly Rates</h4>
            {seniorityLevels.map((level) => {
              // Special debug logging for equity_partner input rendering
              if (level.key === 'equity_partner') {
                console.log('🔍 [EQUITY_PARTNER_RENDER] Rendering equity_partner input:', {
                  levelKey: level.key,
                  levelLabel: level.label,
                  value: getCurrencyDisplayValue(level.key),
                  isReadOnly,
                  mode,
                  isFinal,
                  disabled: isReadOnly || (mode === 'external' && isFinal),
                  hasOnChange: typeof handleCurrencyInputChange === 'function',
                  hasOnFocus: typeof handleCurrencyFocus === 'function',
                  hasOnBlur: typeof handleCurrencyBlur === 'function'
                });
              }
              
              return (
                <div key={level.key} className="flex items-center space-x-2">
                  <Label className="w-32">{level.label}:</Label>
                  <Input
                    type="text"
                    placeholder="0,00"
                    value={getCurrencyDisplayValue(level.key)}
                    onChange={(e) => {
                      // Special debug for equity_partner onChange
                      if (level.key === 'equity_partner') {
                        console.log('🔍 [EQUITY_PARTNER_ONCHANGE] onChange event fired:', {
                          field: level.key,
                          value: e.target.value,
                          eventType: e.type,
                          targetValue: e.target.value,
                          aboutToCallHandler: true
                        });
                      }
                      handleCurrencyInputChange(level.key, e.target.value);
                    }}
                    onFocus={() => {
                      if (level.key === 'equity_partner') {
                        console.log('🔍 [EQUITY_PARTNER_FOCUS] onFocus event fired:', { field: level.key });
                      }
                      handleCurrencyFocus(level.key);
                    }}
                    onBlur={() => {
                      if (level.key === 'equity_partner') {
                        console.log('🔍 [EQUITY_PARTNER_BLUR] onBlur event fired:', { field: level.key });
                      }
                      handleCurrencyBlur(level.key);
                    }}
                    disabled={isReadOnly || (mode === 'external' && isFinal)}
                    // Add these debug attributes for equity_partner
                    {...(level.key === 'equity_partner' ? {
                      'data-testid': 'equity-partner-input',
                      onInput: (e) => {
                        console.log('🔍 [EQUITY_PARTNER_ONINPUT] onInput event fired:', {
                          field: level.key,
                          value: (e.target as HTMLInputElement).value,
                          eventType: e.type
                        });
                      },
                      onKeyDown: (e) => {
                        console.log('🔍 [EQUITY_PARTNER_KEYDOWN] onKeyDown event fired:', {
                          field: level.key,
                          key: e.key,
                          value: (e.target as HTMLInputElement).value
                        });
                      }
                    } : {})}
                  />
                  <Euro className="w-4 h-4" />
                </div>
              );
            })}
          </div>
        );
      
      case 'festpreis':
        return (
          <div className="space-y-2">
            <Label>Fixed Price</Label>
              <div className="flex items-center space-x-2">
                <Input
                  type="text"
                  placeholder="0,00"
                  value={getCurrencyDisplayValue('fixed_price')}
            onChange={(e) => handleCurrencyInputChange('fixed_price', e.target.value)}
            onFocus={() => handleCurrencyFocus('fixed_price')}
            onBlur={() => handleCurrencyBlur('fixed_price')}
            disabled={isReadOnly || (mode === 'external' && isFinal)}
                />
                <Euro className="w-4 h-4" />
              </div>
          </div>
        );
      
      case 'cap':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Estimated Hours by Role</Label>
              {seniorityLevels.map((level) => (
                <div key={level.key} className="flex items-center space-x-2">
                  <Label className="w-32">{level.label}:</Label>
                  <Input
                    type="number"
                    placeholder="Hours"
                    className="w-20"
                  value={pricingData[`hours_${level.key}`] || ''}
                  onChange={(e) => onPricingChange && editedWorkPackage?.id && onPricingChange(editedWorkPackage.id, { [`hours_${level.key}`]: e.target.value })}
                  disabled={isReadOnly || (mode === 'external' && isFinal)}
                  />
                  <span className="text-sm text-muted-foreground whitespace-nowrap">hrs @</span>
                  <Input
                    type="text"
                    placeholder="0,00"
                    className="w-28"
                    value={getCurrencyDisplayValue(level.key)}
                    onChange={(e) => {
                      // Special debug for equity_partner in cap pricing
                      if (level.key === 'equity_partner') {
                        console.log('🔍 [EQUITY_PARTNER_CAP_ONCHANGE] onChange event fired in cap pricing:', {
                          field: level.key,
                          value: e.target.value,
                          eventType: e.type,
                          targetValue: e.target.value,
                          aboutToCallHandler: true
                        });
                      }
                      handleCurrencyInputChange(level.key, e.target.value);
                    }}
                    onFocus={() => {
                      if (level.key === 'equity_partner') {
                        console.log('🔍 [EQUITY_PARTNER_CAP_FOCUS] onFocus event fired in cap pricing:', { field: level.key });
                      }
                      handleCurrencyFocus(level.key);
                    }}
                    onBlur={() => {
                      if (level.key === 'equity_partner') {
                        console.log('🔍 [EQUITY_PARTNER_CAP_BLUR] onBlur event fired in cap pricing:', { field: level.key });
                      }
                      handleCurrencyBlur(level.key);
                    }}
                    disabled={isReadOnly || (mode === 'external' && isFinal)}
                  />
                  <Euro className="w-4 h-4" />
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <Label>Cap Amount</Label>
              <div className="flex items-center space-x-2">
                <Input
                  type="text"
                  placeholder="0,00"
                  value={getCurrencyDisplayValue('cap_amount')}
              onChange={(e) => handleCurrencyInputChange('cap_amount', e.target.value)}
              onFocus={() => handleCurrencyFocus('cap_amount')}
              onBlur={() => handleCurrencyBlur('cap_amount')}
              disabled={isReadOnly || (mode === 'external' && isFinal)}
                />
                <Euro className="w-4 h-4" />
              </div>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  const getDrawerTitle = () => {
    if (title) return title;
    if (mode === 'external') return `Angebot: ${editedWorkPackage.title}`;
    return editedWorkPackage.title;
  };

  const getSaveButtonText = () => {
    if (saveButtonText) return saveButtonText;
    if (mode === 'external') return submissionStatus === 'final' ? 'Final einreichen' : 'Als Entwurf speichern';
    return 'Speichern';
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-[800px] sm:max-w-[800px] z-50 bg-background border-border" side="right">
        <SheetHeader>
          <SheetTitle className="text-legal-gray">{getDrawerTitle()}</SheetTitle>
          <div className="flex items-center gap-2">
            {phaseData?.name && (
              <Badge variant="outline" className="text-xs">
                {phaseData.name}
              </Badge>
            )}
            
            {mode === 'external' && (
              <>
                {isFinal && (
                  <Badge variant="default" className="bg-green-600 hover:bg-green-700">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Final
                  </Badge>
                )}
                {isDraft && (
                  <Badge variant="outline" className="border-yellow-500 text-yellow-700">
                    <Clock className="w-3 h-3 mr-1" />
                    Draft
                  </Badge>
                )}
                {isOpen && (
                  <Badge variant="secondary" className="bg-gray-100 text-gray-700">
                    Open
                  </Badge>
                )}
              </>
            )}
            
            <Badge variant="secondary" className="w-fit">
              {getPricingTypeEnglish(editedWorkPackage.pricing_type)}
            </Badge>
            
            {hasChanges && (
              <Badge variant="outline" className="border-orange-500 text-orange-700">
                Unsaved Changes
              </Badge>
            )}
          </div>
        </SheetHeader>

        <div className="py-6 space-y-6 overflow-y-auto max-h-[calc(100vh-200px)]">
          {/* Basic fields section */}
          <div className="space-y-4">
            {/* Title field - editable for non-external modes */}
            {(mode !== 'external' && !isReadOnly) ? (
              <div className="space-y-2">
                <Label htmlFor="title">Titel</Label>
                <Input
                  id="title"
                  value={editedWorkPackage.title}
                  onChange={(e) => updateWorkPackage({ title: e.target.value })}
                  disabled={isReadOnly}
                />
              </div>
            ) : (
              <div>
                <Label className="text-sm font-medium text-legal-gray">Titel</Label>
                <div className="mt-1 p-3 bg-muted/30 rounded-md border">
                  <p className="text-sm text-muted-foreground">
                    {editedWorkPackage.title || '-'}
                  </p>
                </div>
              </div>
            )}

            {/* Description field */}
            {(mode !== 'external' && !isReadOnly) ? (
              <div className="space-y-2">
                <Label htmlFor="description">Beschreibung</Label>
                <Textarea
                  id="description"
                  value={editedWorkPackage.description || ''}
                  onChange={(e) => updateWorkPackage({ description: e.target.value })}
                  placeholder="Beschreibung des Arbeitspakets"
                  rows={4}
                  disabled={isReadOnly}
                />
              </div>
            ) : (
              <div>
                <Label className="text-sm font-medium text-legal-gray">Beschreibung</Label>
                <div className="mt-1 p-3 bg-muted/30 rounded-md border min-h-[60px]">
                  <p className="text-sm text-muted-foreground">
                    {(editedWorkPackage.description || '').replace('Zeitplan und Meilensteine definieren', '').trim() || '-'}
                  </p>
                </div>
              </div>
            )}

            {/* Owner field */}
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

            {/* Deadline field */}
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

            {/* Status field */}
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

            {/* Assumptions field */}
            {(mode !== 'external' && !isReadOnly) ? (
              <div className="space-y-2">
                <Label htmlFor="assumptions">Annahme</Label>
                <Textarea
                  id="assumptions"
                  value={editedWorkPackage.assumptions || ''}
                  onChange={(e) => updateWorkPackage({ assumptions: e.target.value })}
                  placeholder="Annahmen für dieses Arbeitspaket"
                  rows={3}
                  disabled={isReadOnly}
                />
              </div>
            ) : (
              <div>
                <Label className="text-sm font-medium text-legal-gray">Annahme</Label>
                <div className="mt-1 p-3 bg-muted/30 rounded-md border min-h-[60px]">
                  <p className="text-sm text-muted-foreground">
                    {editedWorkPackage.assumptions || '-'}
                  </p>
                </div>
              </div>
            )}

            {/* In Scope section */}
            <div>
              <Label className="text-sm font-medium text-legal-gray">In Scope</Label>
              
              {mode !== 'external' && !isReadOnly && (
                <div className="flex items-center gap-2 mt-2 mb-3">
                  <Input
                    placeholder="Add new in-scope item..."
                    value={newScopeItem.in_scope}
                    onChange={(e) => setNewScopeItem(prev => ({ ...prev, in_scope: e.target.value }))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addScopeItem('in_scope');
                      }
                    }}
                    className="flex-1"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => addScopeItem('in_scope')}
                    disabled={!newScopeItem.in_scope.trim()}
                    className="px-3 h-10"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              )}

              {editedWorkPackage.in_scope && editedWorkPackage.in_scope.length > 0 && (
                <div className="mt-1 p-3 bg-muted/30 rounded-md border min-h-[60px]">
                  <div className="space-y-2">
                    {editedWorkPackage.in_scope.map((item: string, idx: number) => (
                      <AutoResizeTextarea
                        key={idx}
                        value={item}
                        onChange={(value) => {
                          const newInScope = [...editedWorkPackage.in_scope];
                          newInScope[idx] = value;
                          updateWorkPackage({ in_scope: newInScope });
                        }}
                        placeholder="In-scope item..."
                        index={idx}
                        onMoveUp={() => moveItemUp('in_scope', idx)}
                        onMoveDown={() => moveItemDown('in_scope', idx)}
                        onDelete={() => removeScopeItem('in_scope', idx)}
                        canMoveUp={idx > 0}
                        canMoveDown={idx < editedWorkPackage.in_scope.length - 1}
                        readOnly={mode === 'external' || isReadOnly}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Out of Scope section */}
            <div>
              <Label className="text-sm font-medium text-legal-gray">Out of Scope</Label>
              
              {mode !== 'external' && !isReadOnly && (
                <div className="flex items-center gap-2 mt-2 mb-3">
                  <Input
                    placeholder="Add new out-of-scope item..."
                    value={newScopeItem.out_of_scope}
                    onChange={(e) => setNewScopeItem(prev => ({ ...prev, out_of_scope: e.target.value }))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addScopeItem('out_of_scope');
                      }
                    }}
                    className="flex-1"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => addScopeItem('out_of_scope')}
                    disabled={!newScopeItem.out_of_scope.trim()}
                    className="px-3 h-10"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              )}

              {editedWorkPackage.out_of_scope && editedWorkPackage.out_of_scope.length > 0 && (
                <div className="mt-1 p-3 bg-muted/30 rounded-md border min-h-[60px]">
                  <div className="space-y-2">
                    {editedWorkPackage.out_of_scope.map((item: string, idx: number) => (
                      <AutoResizeTextarea
                        key={idx}
                        value={item}
                        onChange={(value) => {
                          const newOutScope = [...editedWorkPackage.out_of_scope];
                          newOutScope[idx] = value;
                          updateWorkPackage({ out_of_scope: newOutScope });
                        }}
                        placeholder="Out-of-scope item..."
                        index={idx}
                        onMoveUp={() => moveItemUp('out_of_scope', idx)}
                        onMoveDown={() => moveItemDown('out_of_scope', idx)}
                        onDelete={() => removeScopeItem('out_of_scope', idx)}
                        canMoveUp={idx > 0}
                        canMoveDown={idx < editedWorkPackage.out_of_scope.length - 1}
                        readOnly={mode === 'external' || isReadOnly}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* Questions section */}
          <div className="border-t pt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-legal-gray flex items-center gap-2">
                <HelpCircle className="w-5 h-5" />
                Questions
              </h3>
            </div>

            <EnhancedQuestionEditor
              questions={editedWorkPackage.questions || []}
              onQuestionsChange={updateQuestions}
              mode={mode === 'external' ? 'answer' : (isReadOnly ? 'view' : 'edit')}
              answers={localAnswers}
              onAnswerChange={(questionId, answer) => {
                handleQuestionChange(questionId, answer);
              }}
              disabled={isReadOnly || (mode === 'external' && isFinal)}
            />
          </div>

          {/* Pricing Model section - moved below Questions and made editable for matter templates */}
          <div className="border-t pt-6">
            <Label className="text-sm font-medium text-legal-gray">
              Pricing Model {mode === 'external' ? '(View Only)' : ''}
            </Label>
            <div className="mt-1">
              <Select 
                value={editedWorkPackage.pricing_type} 
                disabled={mode === 'external' || isReadOnly}
                onValueChange={(value) => updateWorkPackage({ pricing_type: value as "aufwand" | "festpreis" | "cap" })}
              >
                <SelectTrigger className={mode === 'external' || isReadOnly ? "bg-muted/30" : ""}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={PRICING_TYPE_VALUES.AUFWAND}>{PRICING_TYPE_LABELS[PRICING_TYPE_VALUES.AUFWAND]}</SelectItem>
                  <SelectItem value={PRICING_TYPE_VALUES.FESTPREIS}>{PRICING_TYPE_LABELS[PRICING_TYPE_VALUES.FESTPREIS]}</SelectItem>
                  <SelectItem value={PRICING_TYPE_VALUES.CAP}>{PRICING_TYPE_LABELS[PRICING_TYPE_VALUES.CAP]}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Editable pricing section */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-medium text-legal-gray mb-4">Your Pricing Proposal</h3>
            {renderPricingFields()}
          </div>

          {/* Comments section */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-legal-gray">Comments (Optional)</Label>
            <RichTextEditor
              placeholder="Add any comments or clarifications..."
              value={pricingData.comments || ''}
              onChange={(value) => onPricingChange && editedWorkPackage?.id && onPricingChange(editedWorkPackage.id, { 'comments': value })}
              disabled={isReadOnly || (mode === 'external' && isFinal)}
              rows={4}
            />
          </div>

          {submission?.submitted_at && (
            <div className="text-xs text-muted-foreground bg-muted/30 p-3 rounded border">
              Submitted: {new Date(submission.submitted_at).toLocaleString()}
            </div>
          )}
        </div>

        <SheetFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          
          {isFinal && (
            <Button
              variant="outline"
              onClick={() => onSave(workPackage.id, false)}
              disabled={saving}
            >
              Reopen for Editing
            </Button>
          )}
          
          {!isReadOnly && !(mode === 'external' && isFinal) && (
            <>
              <Button
                variant="outline"
                onClick={() => handleSave(false)}
                disabled={saving}
                className={currentStatus === 'draft' ? 'bg-yellow-50 border-yellow-300' : ''}
              >
                Save as Draft
                {currentStatus === 'draft' && (
                  <Badge variant="secondary" className="ml-2 text-xs">Current</Badge>
                )}
              </Button>
              <Button
                onClick={() => handleSave(true)}
                disabled={saving}
                className={currentStatus === 'final' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-green-600 hover:bg-green-700'}
              >
                Mark as Final
                {currentStatus === 'final' && (
                  <Badge variant="outline" className="ml-2 text-xs">Current</Badge>
                )}
              </Button>
            </>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}