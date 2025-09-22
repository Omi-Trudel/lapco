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
import { Euro, CheckCircle, Clock, HelpCircle, Plus, Trash2, Edit2, Check, X, ChevronUp, ChevronDown, Activity, User, Calendar, Loader2 } from "lucide-react";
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
  onSave?: (workPackageId: string, isFinal: boolean, status?: string, directData?: Record<string, any>) => void;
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
  
  // New Load-Only-on-Open + Button-Only-Save props
  loadSubmissionData?: (workPackageId: string) => Promise<{
    pricing_data: Record<string, any>;
    question_answers: Record<string, any>;
    status: string;
  }>;
  onExplicitSave?: (workPackageId: string, data: any, status: 'draft' | 'submitted') => Promise<{ success: boolean; error?: string }>;
}

export function ExternalWorkPackageDrawer({ 
  open, 
  onClose, 
  workPackage, 
  mode = 'external',
  submission, 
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
  title,
  loadSubmissionData,
  onExplicitSave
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
  
  // Load-Only-on-Open: Local state management without automatic saves
  const [localPricingData, setLocalPricingData] = useState<Record<string, any>>({});
  const [localAnswers, setLocalAnswers] = useState<Record<string, any>>({});
  const [isDataLoaded, setIsDataLoaded] = useState(true); // Initialize as true to enable buttons immediately
  const [isSaving, setIsSaving] = useState(false);
  
  // Use ref to track work package ID changes and prevent circular dependencies
  const workPackageIdRef = useRef<string | null>(null);
  const initializedRef = useRef<string | null>(null);

  // Load-Only-on-Open: Load submission data when drawer opens with timeout protection
  useEffect(() => {
    if (!open || !workPackage?.id || !loadSubmissionData) {
      setIsDataLoaded(true); // If no loadSubmissionData, enable buttons immediately
      return;
    }

    console.log('📥 [LOAD_DATA] Loading submission data for:', workPackage.id);
    setIsDataLoaded(false);

    // Add timeout protection to prevent hanging promises
    const timeoutId = setTimeout(() => {
      console.warn('⚠️ [LOAD_DATA] Timeout reached, enabling buttons anyway');
      setIsDataLoaded(true);
    }, 5000); // 5 second timeout

    loadSubmissionData(workPackage.id)
      .then((data) => {
        clearTimeout(timeoutId);
        console.log('📥 [LOAD_DATA] Successfully loaded:', data);
        setLocalPricingData(data.pricing_data || {});
        setLocalAnswers(data.question_answers || {});
        setIsDataLoaded(true);
      })
      .catch((error) => {
        clearTimeout(timeoutId);
        console.error('❌ [LOAD_DATA] Failed to load:', error);
        // Still enable buttons on error to allow user interaction
        setIsDataLoaded(true);
      });

    // Cleanup timeout on unmount or dependency change
    return () => {
      clearTimeout(timeoutId);
    };
  }, [open, workPackage?.id, loadSubmissionData]);

  // Consolidated initialization effect to prevent cascading updates
  useEffect(() => {
    if (!workPackage) return;
    
    // Only initialize if this is a genuinely new work package
    const isDifferentWorkPackage = initializedRef.current !== workPackage.id;
    
    if (isDifferentWorkPackage) {
      console.log('🔧 [WP_INIT] Initializing work package:', workPackage.id);
      initializedRef.current = workPackage.id;
      workPackageIdRef.current = workPackage.id;
      resetWorkPackage(workPackage);
      
      // Initialize local state based on submission data
      if (submission) {
        const hasNewSubmissionData = submission?.question_answers && Object.keys(submission.question_answers).length > 0;
        const hasNewPricingData = submission?.pricing_data && Object.keys(submission.pricing_data).length > 0;
        
        if (hasNewSubmissionData) {
          console.log('🔍 [LOCAL_ANSWERS] Initializing with submission data:', workPackage.id);
          setLocalAnswers(submission.question_answers);
        } else {
          setLocalAnswers({});
        }
        
        if (hasNewPricingData) {
          console.log('🔍 [LOCAL_PRICING] Initializing with pricing data:', workPackage.id);
          setLocalPricingData(submission.pricing_data);
        } else {
          setLocalPricingData({});
        }
      } else {
        setLocalAnswers({});
        setLocalPricingData({});
      }
    }
  }, [workPackage?.id, submission]);


  if (!editedWorkPackage) return null;

  // Determine edit state based on mode and props
  const currentStatus = submission?.status || 'open';
  const isOpen = currentStatus === 'open';
  const isDraft = currentStatus === 'draft';
  const isFinal = currentStatus === 'final';
  const isReadOnly = mode === 'view-only' || !canEdit || (mode === 'external' && isFinal);
  
  // Use local pricing data for UI, fall back to submission data
  const pricingData = Object.keys(localPricingData).length > 0 ? localPricingData : (submission?.pricing_data || {});


  // Using shared currency utilities from @/utils/currencyUtils

  // LOCAL ONLY: Update pricing data in local state (NO AUTO-SAVE)
  const handleCurrencyChange = (field: string, value: string) => {
    console.log('🔍 [CURRENCY CHANGE] LOCAL ONLY - Called with:', { field, value });
    
    const numericValue = parseGermanCurrency(value);
    console.log('🔍 [CURRENCY CHANGE] Parsed value (LOCAL):', { original: value, numeric: numericValue });
    
    // Determine correct field name for storage
    const isHourlyRate = ['equity_partner', 'partner', 'counsel', 'senior_associate', 'associate', 'junior_associate', 
                         'associate_8', 'associate_7', 'associate_6', 'associate_5', 'associate_4', 'associate_3', 'associate_2', 'associate_1'].includes(field);
    
    const saveField = isHourlyRate ? `rate_${field}` : field;
    
    // ONLY update local pricing data - NO SAVE TO DATABASE
    const updatedPricingData = {
      ...localPricingData,
      [saveField]: numericValue?.toString() || ''
    };
    
    setLocalPricingData(updatedPricingData);
    
    console.log('🔍 [CURRENCY CHANGE] Updated LOCAL pricing data only (NO AUTO-SAVE):', {
      originalField: field,
      saveField: saveField,
      value: numericValue?.toString() || '',
      isHourlyRate,
      localPricingData: updatedPricingData
    });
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
    console.log('🔍 [CURRENCY INPUT] Called with (NO AUTO-SAVE):', { field, value, mode });
    
    // Only allow numbers, commas, and periods during editing
    const cleanValue = value.replace(/[^\d,.-]/g, '');
    setFocusedValue(cleanValue);
    
    // NO AUTO-SAVE - only update local state for UI feedback
    console.log('🔍 [CURRENCY INPUT] Updated local state only (NO SAVE)');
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

  // Fixed question change handler - only updates local state, no auto-save
  const handleQuestionChange = (questionKey: string, value: any) => {
    // ONLY update local state for instant UI feedback - NO auto-save
    const updatedLocalAnswers = {
      ...localAnswers,
      [questionKey]: value
    };
    setLocalAnswers(updatedLocalAnswers);
    
    console.log('🔍 [QUESTION_CHANGE] Updated local answers (NO AUTO-SAVE):', { questionKey, value, mode });
  };
  
  // Add timeout ref for debouncing
  const questionSaveTimeout = useRef<NodeJS.Timeout | null>(null);

  // Remove duplicate - using new handleSaveAsDraft below

  // Direct field scanning for all editable fields
  const scanEditableFields = () => {
    const scannedData: any = {
      pricing_data: {},
      question_answers: {}
    };

    // Scan pricing fields based on pricing type
    if (editedWorkPackage?.pricing_type === 'aufwand') {
      // Scan hourly rate inputs
      seniorityLevels.forEach(level => {
        const input = document.querySelector(`input[data-testid="rate-${level.key}"]`) as HTMLInputElement;
        if (input && input.value.trim()) {
          // Parse German currency format and store in rate_ prefix format
          const cleanValue = input.value.replace(/[^\d,]/g, '').replace(',', '.');
          const numericValue = parseFloat(cleanValue) || 0;
          if (numericValue > 0) {
            scannedData.pricing_data[`rate_${level.key}`] = numericValue;
          }
        }
      });
    } else if (editedWorkPackage?.pricing_type === 'festpreis') {
      // Scan fixed price input
      const fixedPriceInput = document.querySelector(`input[data-testid="fixed-price"]`) as HTMLInputElement;
      if (fixedPriceInput && fixedPriceInput.value.trim()) {
        const cleanValue = fixedPriceInput.value.replace(/[^\d,]/g, '').replace(',', '.');
        const numericValue = parseFloat(cleanValue) || 0;
        if (numericValue > 0) {
          scannedData.pricing_data.fixed_price = numericValue;
        }
      }
    } else if (editedWorkPackage?.pricing_type === 'cap') {
      // Scan cap pricing - both hours and rates
      seniorityLevels.forEach(level => {
        // Scan hours
        const hoursInput = document.querySelector(`input[data-testid="hours-${level.key}"]`) as HTMLInputElement;
        if (hoursInput && hoursInput.value.trim()) {
          const hoursValue = parseFloat(hoursInput.value) || 0;
          if (hoursValue > 0) {
            scannedData.pricing_data[`hours_${level.key}`] = hoursValue;
          }
        }
        
        // Scan hourly rates
        const rateInput = document.querySelector(`input[data-testid="rate-${level.key}"]`) as HTMLInputElement;
        if (rateInput && rateInput.value.trim()) {
          const cleanValue = rateInput.value.replace(/[^\d,]/g, '').replace(',', '.');
          const numericValue = parseFloat(cleanValue) || 0;
          if (numericValue > 0) {
            scannedData.pricing_data[`rate_${level.key}`] = numericValue;
          }
        }
      });

      // Scan cap amount
      const capInput = document.querySelector(`input[data-testid="cap-amount"]`) as HTMLInputElement;
      if (capInput && capInput.value.trim()) {
        const cleanValue = capInput.value.replace(/[^\d,]/g, '').replace(',', '.');
        const numericValue = parseFloat(cleanValue) || 0;
        if (numericValue > 0) {
          scannedData.pricing_data.cap_amount = numericValue;
        }
      }
    }

    // Scan comments field (RichTextEditor with Quill)
    const commentsEditor = document.querySelector('[data-testid="comments-editor"] .ql-editor') as HTMLElement;
    if (commentsEditor) {
      // For RichTextEditor with Quill, get innerHTML from .ql-editor
      const commentsValue = commentsEditor.innerHTML || '';
      if (commentsValue.trim() && commentsValue !== '<p><br></p>') {
        scannedData.pricing_data.comments = commentsValue;
      }
    }

    // Scan question answers
    const questionInputs = document.querySelectorAll('[data-testid^="question-"]');
    questionInputs.forEach(input => {
      const htmlInput = input as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
      const questionId = input.getAttribute('data-testid')?.replace('question-', '');
      
      if (questionId) {
        // Handle different input types correctly
        if (htmlInput.type === 'checkbox') {
          // For checkboxes: save boolean state (checked or unchecked)
          scannedData.question_answers[questionId] = (htmlInput as HTMLInputElement).checked;
          console.log(`🔍 [FIELD_SCAN] Checkbox ${questionId}: ${(htmlInput as HTMLInputElement).checked}`);
        } else if (htmlInput.value.trim()) {
          // For text/textarea/select: save string value only if not empty
          scannedData.question_answers[questionId] = htmlInput.value;
          console.log(`🔍 [FIELD_SCAN] Text input ${questionId}: "${htmlInput.value}"`);
        } else {
          console.log(`🔍 [FIELD_SCAN] Empty input ${questionId} (type: ${htmlInput.type})`);
        }
      }
    });

    console.log('🔍 [FIELD_SCAN] Scanned editable fields:', scannedData);
    return scannedData;
  };

  // Button-Only-Save: Direct field scanning approach
  const handleSaveAsDraft = async () => {
    if (!onExplicitSave || !editedWorkPackage?.id) return;
    
    console.log('💾 [SAVE_AS_DRAFT] Scanning fields and saving as draft');
    setIsSaving(true);
    
    try {
      const scannedData = scanEditableFields();
      const result = await onExplicitSave(editedWorkPackage.id, scannedData, 'draft');
      
      if (result.success) {
        toast({
          title: "Als Entwurf gespeichert",
          description: "Ihre Änderungen wurden erfolgreich gespeichert.",
        });
      }
    } catch (error) {
      console.error('❌ [SAVE_AS_DRAFT] Failed:', error);
      toast({
        title: "Speichern fehlgeschlagen",
        description: "Bitte versuchen Sie es erneut",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleMarkAsFinal = async () => {
    if (!onExplicitSave || !editedWorkPackage?.id) return;
    
    console.log('💾 [MARK_AS_FINAL] Scanning fields and marking as final');
    setIsSaving(true);
    
    try {
      const scannedData = scanEditableFields();
      const result = await onExplicitSave(editedWorkPackage.id, scannedData, 'submitted');
      
      if (result.success) {
        toast({
          title: "Als Final markiert",
          description: "Ihre Eingaben wurden erfolgreich eingereicht.",
        });
      }
    } catch (error) {
      console.error('❌ [MARK_AS_FINAL] Failed:', error);
      toast({
        title: "Einreichen fehlgeschlagen",
        description: "Bitte versuchen Sie es erneut",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Legacy save handler for backward compatibility with non-external modes
  const handleSave = (explicitStatus?: 'draft' | 'final') => {
    if (mode === 'external') {
      // For external mode, use the new explicit save handlers
      if (explicitStatus === 'final') {
        handleMarkAsFinal();
      } else {
        handleSaveAsDraft();
      }
      return;
    }

    // Legacy behavior for other modes
    console.log('💾 [LEGACY_SAVE] Save triggered for mode:', mode);

    try {
      if (onUniversalSave) {
        onUniversalSave(editedWorkPackage);
      } else if (onSubmit) {
        onSubmit(editedWorkPackage);
      } else {
        console.warn('💾 [LEGACY_SAVE] No save handler available');
        toast({
          title: "Speichern nicht verfügbar",
          description: "Kein Speicher-Handler verfügbar",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('💾 [LEGACY_SAVE_ERROR] Save handler failed:', error);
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
                    onChange={(e) => handleCurrencyInputChange(level.key, e.target.value)}
                    onFocus={() => handleCurrencyFocus(level.key)}
                    onBlur={() => handleCurrencyBlur(level.key)}
                    disabled={isReadOnly || (mode === 'external' && isFinal)}
                    data-testid={`rate-${level.key}`}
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
                  data-testid="fixed-price"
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
                    onChange={(e) => {
                      // Update local pricing data only
                      setLocalPricingData(prev => ({
                        ...prev,
                        [`hours_${level.key}`]: e.target.value
                      }));
                    }}
                    disabled={isReadOnly || (mode === 'external' && isFinal)}
                    data-testid={`hours-${level.key}`}
                  />
                  <span className="text-sm text-muted-foreground whitespace-nowrap">hrs @</span>
                   <Input
                     type="text"
                     placeholder="0,00"
                     className="w-28"
                     value={getCurrencyDisplayValue(level.key)}
                     onChange={(e) => handleCurrencyInputChange(level.key, e.target.value)}
                     onFocus={() => handleCurrencyFocus(level.key)}
                     onBlur={() => handleCurrencyBlur(level.key)}
                     disabled={isReadOnly || (mode === 'external' && isFinal)}
                     data-testid={`rate-${level.key}`}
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
                  data-testid="cap-amount"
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
              onChange={(value) => {
                // Update local pricing data only
                setLocalPricingData(prev => ({
                  ...prev,
                  comments: value
                }));
              }}
              disabled={isReadOnly || (mode === 'external' && isFinal)}
              rows={4}
              data-testid="comments-editor"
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
          
          {!isReadOnly && mode === 'external' && (
            <>
              <Button
                variant="outline"
                onClick={handleSaveAsDraft}
                disabled={isSaving || !isDataLoaded}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Clock className="w-4 h-4 mr-2" />
                    Save as Draft
                  </>
                )}
              </Button>
              
              <Button
                onClick={handleMarkAsFinal}
                disabled={isSaving || !isDataLoaded}
                className="bg-green-600 hover:bg-green-700"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Mark as Final
                  </>
                )}
              </Button>
            </>
          )}
          
          {!isReadOnly && mode !== 'external' && (
            <Button
              onClick={() => handleSave()}
              disabled={saving}
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}