import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle,
  SheetFooter 
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Circle, FileText, List, Euro, Loader2, Clock, User, HelpCircle, TrendingUp, AlertTriangle } from "lucide-react";
import { formatGermanCurrency, parseGermanCurrency } from '@/utils/currencyUtils';
import { PRICING_TYPE_VALUES, PRICING_TYPE_LABELS } from '@/constants/pricingTypes';
import { StandardWorkPackage, Question } from '@/types/workpackage';
import { SENIORITY_LEVELS } from '@/constants/seniorityLevels';
import { useToast } from "@/hooks/use-toast";
import { AutoExpandingTextarea } from '@/components/ui/auto-expanding-textarea';
import { EnhancedQuestionEditor } from '@/components/shared/EnhancedQuestionEditor';
import { EditableScopeSection } from '@/components/ui/editable-scope-section';
import { generateTimesheetCode } from '@/utils/timesheetCodeGenerator';
import { TimesheetDetailModal } from '@/components/mandates/TimesheetDetailModal';
import { format } from 'date-fns';
import { de, enUS } from 'date-fns/locale';

interface EnhancedWorkPackageDrawerProps {
  workPackage: StandardWorkPackage | null;
  open: boolean;
  onClose: () => void;
  onSave?: (workPackage: StandardWorkPackage) => void;
  
  // External submission integration
  loadSubmissionData?: (workPackageId: string) => Promise<{
    pricing_data: Record<string, any>;
    question_answers: Record<string, any>;
    comments: string;
    status: string;
  }>;
  onExplicitSave?: (workPackageId: string, data: any, status: 'draft' | 'submitted') => Promise<{ success: boolean; error?: string }>;
  
  // Mode and context
  mode?: 'template' | 'external' | 'mandate' | 'view-only' | 'buyer' | 'bidder';
  submissionStatus?: 'draft' | 'final';
  canEdit?: boolean;
  
  // UI customization
  saveButtonText?: string;
  title?: string;
  buckets?: Array<{id: string; position: number; title: string; color: string}>;
  allWorkPackages?: StandardWorkPackage[];
  mandateId?: string; // For WIP tracking
}

// Use centralized seniority level definitions
const seniorityLevels = SENIORITY_LEVELS;

// Fee model and status options are defined inside the component to use i18n

export function EnhancedWorkPackageDrawer({ 
  workPackage,
  open, 
  onClose, 
  onSave,
  loadSubmissionData,
  onExplicitSave,
  mode = 'template',
  submissionStatus = 'draft',
  canEdit = true,
  saveButtonText = "Speichern",
  title,
  buckets,
  allWorkPackages,
  mandateId
}: EnhancedWorkPackageDrawerProps) {
  const { toast } = useToast();
  const { t, i18n } = useTranslation('mandates');

  const feeModelOptions = [
    { value: PRICING_TYPE_VALUES.AUFWAND, label: t('drawer.feeModelAufwand'), color: "bg-primary/10 text-primary" },
    { value: PRICING_TYPE_VALUES.FESTPREIS, label: t('drawer.feeModelFestpreis'), color: "bg-accent/10 text-accent" },
    { value: PRICING_TYPE_VALUES.CAP, label: t('drawer.feeModelCap'), color: "bg-warning/10 text-warning" },
    { value: PRICING_TYPE_VALUES.MONTHLY_RETAINER, label: t('drawer.feeModelMonthlyRetainer'), color: "bg-purple-100 text-purple-800" }
  ];

  const statusOptions = [
    { value: "open", label: t('drawer.statusOpen'), color: "bg-blue-100 text-blue-800" },
    { value: "in_progress", label: t('drawer.statusInProgress'), color: "bg-yellow-100 text-yellow-800" },
    { value: "done", label: t('drawer.statusDone'), color: "bg-green-100 text-green-800" }
  ];
  // Core work package state
  const [editedWorkPackage, setEditedWorkPackage] = useState<StandardWorkPackage | null>(null);
  
  // External submission state
  const [localPricingData, setLocalPricingData] = useState<Record<string, any>>({});
  const [localAnswers, setLocalAnswers] = useState<Record<string, any>>({});
  const [comments, setComments] = useState('');
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // Currency display state
  const [ratesDisplay, setRatesDisplay] = useState<{ [key: string]: string }>({});
  const [fixedFeeDisplay, setFixedFeeDisplay] = useState('');
  const [capAmountDisplay, setCapAmountDisplay] = useState('');
  const [monthlyRetainerDisplay, setMonthlyRetainerDisplay] = useState('');
  const [monthlyRetainerHoursDisplay, setMonthlyRetainerHoursDisplay] = useState('');
  
  // Focus state for currency inputs
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [focusedValue, setFocusedValue] = useState<string>('');
  
  // Timesheet modal state
  const [showTimesheetModal, setShowTimesheetModal] = useState(false);

  // Initialize work package data
  useEffect(() => {
    if (workPackage) {
      setEditedWorkPackage({ ...workPackage });
      
      // Initialize currency displays
      const initialRatesDisplay: { [key: string]: string } = {};
      seniorityLevels.forEach(level => {
        const storedRate = workPackage.pricing_details?.hourly_rates?.[level.key];
        const rate = storedRate !== null && storedRate !== undefined ? storedRate : level.defaultRate;
        initialRatesDisplay[level.key] = formatGermanCurrency(rate);
      });
      setRatesDisplay(initialRatesDisplay);
      
      const storedTotalAmount = workPackage.pricing_details?.total_amount;
      const storedCapAmount = workPackage.pricing_details?.cap_amount;
      const storedRetainerAmount = workPackage.pricing_details?.monthly_retainer_amount;
      const storedRetainerHours = workPackage.pricing_details?.monthly_retainer_hours;
      setFixedFeeDisplay(formatGermanCurrency(storedTotalAmount !== null && storedTotalAmount !== undefined ? storedTotalAmount : 50000));
      setCapAmountDisplay(formatGermanCurrency(storedCapAmount !== null && storedCapAmount !== undefined ? storedCapAmount : 100000));
      setMonthlyRetainerDisplay(storedRetainerAmount ? formatGermanCurrency(storedRetainerAmount) : '');
      setMonthlyRetainerHoursDisplay(storedRetainerHours ? storedRetainerHours.toString() : '');
    }
  }, [workPackage]);

  // Load external submission data
  useEffect(() => {
    if (!open || !workPackage?.id || !loadSubmissionData || mode !== 'external') {
      setIsDataLoaded(true);
      return;
    }

    console.log('📥 [SCHEMA_LOAD] Starting schema-driven load for WP:', workPackage.id);
    setIsDataLoaded(false);

    loadSubmissionData(workPackage.id)
      .then((data) => {
        console.log('📥 [SCHEMA_LOAD] Received separated data:', data);
        
        // Use the already-separated data structures from service
        const pricing_data = data.pricing_data || {};
        const question_answers = data.question_answers || {};
        
        console.log('✅ [SCHEMA_LOAD] Data already separated by service:', {
          pricing_keys: Object.keys(pricing_data),
          answer_keys: Object.keys(question_answers),
          pricing_data,
          question_answers
        });
        
        setLocalPricingData(pricing_data);
        setLocalAnswers(question_answers);
        setComments(data.comments || '');
        setIsDataLoaded(true);
      })
      .catch((error) => {
        console.error('❌ [ENHANCED_LOAD] Failed:', error);
        setIsDataLoaded(true);
      });
  }, [open, workPackage?.id, loadSubmissionData, mode]);

  if (!workPackage || !editedWorkPackage) return null;

  const handleSave = () => {
    console.log('🔘 [DRAWER] Save button clicked');
    console.log('🔘 [DRAWER] Current mode:', mode);
    console.log('🔘 [DRAWER] Work package ID:', editedWorkPackage?.id);
    console.log('🔘 [DRAWER] Pricing type:', editedWorkPackage?.pricing_type);
    console.log('🔘 [DRAWER] Local pricing data:', localPricingData);
    console.log('🔘 [DRAWER] Local answers:', localAnswers);
    
    try {
      if (mode === 'external' && onExplicitSave) {
        console.log('🔘 [DRAWER] Routing to handleExternalSave (draft)');
        handleExternalSave('draft');
      } else if (onSave) {
        console.log('🔘 [DRAWER] Routing to onSave callback');
        onSave(editedWorkPackage);
      } else {
        console.error('❌ [DRAWER] No save handler available!');
      }
    } catch (error) {
      console.error('❌ [DRAWER] Exception in handleSave:', error);
      toast({
        title: "Save Failed",
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: "destructive"
      });
    }
  };

  const handleSubmit = () => {
    if (mode === 'external' && onExplicitSave) {
      handleExternalSave('submitted');
    }
  };

  const handleExternalSave = async (status: 'draft' | 'submitted') => {
    console.log('💾 [DRAWER_EXTERNAL_SAVE] Starting external save');
    console.log('💾 [DRAWER_EXTERNAL_SAVE] Status:', status);
    console.log('💾 [DRAWER_EXTERNAL_SAVE] onExplicitSave available:', !!onExplicitSave);
    
    if (!onExplicitSave) {
      console.error('❌ [DRAWER_EXTERNAL_SAVE] No onExplicitSave handler!');
      return;
    }
    
    setIsSaving(true);
    try {
      console.log('💾 [DRAWER_EXTERNAL_SAVE] Calling scanAllFields...');
      const allData = scanAllFields();
      console.log('💾 [DRAWER_EXTERNAL_SAVE] Scanned data:', allData);
      console.log('💾 [DRAWER_EXTERNAL_SAVE] Pricing data keys:', Object.keys(allData.pricing_data || {}));
      console.log('💾 [DRAWER_EXTERNAL_SAVE] Question data keys:', Object.keys(allData.question_answers || {}));
      
      console.log('💾 [DRAWER_EXTERNAL_SAVE] Calling onExplicitSave...');
      const result = await onExplicitSave(workPackage.id, allData, status);
      console.log('💾 [DRAWER_EXTERNAL_SAVE] Save result:', result);
      
      if (result.success) {
        const savedDetails = [];
        if (Object.keys(allData.pricing_data || {}).length > 0) {
          savedDetails.push(`${Object.keys(allData.pricing_data).length} ${t('drawer.pricingFields')}`);
        }
        if (Object.keys(allData.question_answers || {}).length > 0) {
          savedDetails.push(`${Object.keys(allData.question_answers).length} ${t('drawer.answers')}`);
        }
        
        toast({
          title: status === 'draft' ? `✅ ${t('drawer.savedDraft')}` : `✅ ${t('drawer.savedFinal')}`,
          description: t('drawer.savedDetails', { details: savedDetails.join(' + ') || t('drawer.noData') }),
        });
        
        if (status === 'submitted') {
          onClose();
        }
      } else {
        throw new Error(result.error || 'Save failed');
      }
    } catch (error) {
      console.error('❌ [DRAWER_EXTERNAL_SAVE] Exception:', error);
      console.error('❌ [DRAWER_EXTERNAL_SAVE] Stack trace:', error instanceof Error ? error.stack : 'N/A');
      toast({
        title: `❌ ${t('drawer.saveFailed')}`,
        description: error instanceof Error ? error.message : t('drawer.unknownError'),
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
      console.log('💾 [DRAWER_EXTERNAL_SAVE] Save operation complete');
    }
  };

  const scanAllFields = () => {
    console.log('🔍 [SCAN_FIELDS] Starting schema-driven field scan');
    console.log('🔍 [SCAN_FIELDS] Work package pricing type:', workPackage.pricing_type);
    console.log('🔍 [SCAN_FIELDS] Work package questions:', workPackage.questions);
    console.log('🔍 [SCAN_FIELDS] localPricingData:', localPricingData);
    console.log('🔍 [SCAN_FIELDS] localAnswers:', localAnswers);
    
    // CRITICAL FIX: Capture currently focused field's uncommitted value
    let effectivePricingData = { ...localPricingData };
    if (focusedField && focusedValue) {
      const seniorityLevels = SENIORITY_LEVELS;
      const isHourlyRate = seniorityLevels.some(level => level.key === focusedField);
      const saveField = isHourlyRate ? `rate_${focusedField}` : focusedField;
      const numericValue = parseGermanCurrency(focusedValue);
      if (numericValue !== null) {
        effectivePricingData[saveField] = numericValue.toString();
        console.log(`🔍 [SCAN_FIELDS] Captured uncommitted focused field: ${saveField} = ${numericValue}`);
      }
    }
    console.log('🔍 [SCAN_FIELDS] effectivePricingData:', effectivePricingData);
    
    const questionAnswerData: Record<string, any> = {};
    const pricingFieldData: Record<string, any> = {};
    
    // 1. SCHEMA-DRIVEN: Extract question answers based on work package questions schema
    if (workPackage.questions && Array.isArray(workPackage.questions)) {
      console.log('🔍 [SCAN_FIELDS] Processing questions from schema');
      workPackage.questions.forEach((question: Question) => {
        const key = question.id;
        if (localAnswers[key] !== undefined && localAnswers[key] !== null && localAnswers[key] !== '') {
          questionAnswerData[key] = localAnswers[key];
          console.log(`🔍 [SCAN_FIELDS] Question (schema): ${key} = ${localAnswers[key]}`);
        }
      });
    } else {
      // Fallback: If no questions schema, process all localAnswers
      console.log('🔍 [SCAN_FIELDS] No questions schema, processing all localAnswers');
      Object.entries(localAnswers).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          questionAnswerData[key] = value;
          console.log(`🔍 [SCAN_FIELDS] Question (fallback): ${key} = ${value}`);
        }
      });
    }
    
    // 2. SCHEMA-DRIVEN: Extract pricing fields based on pricing_type
    const pricingType = workPackage.pricing_type;
    console.log(`🔍 [SCAN_FIELDS] Extracting pricing data for type: ${pricingType}`);
    
    switch (pricingType) {
      case 'festpreis':
        // Only extract fixed_price, total_amount
        console.log('🔍 [SCAN_FIELDS] Processing FESTPREIS fields');
        ['fixed_price', 'total_amount'].forEach(field => {
          if (effectivePricingData[field] !== undefined && effectivePricingData[field] !== null && effectivePricingData[field] !== '') {
            pricingFieldData[field] = effectivePricingData[field];
            console.log(`🔍 [SCAN_FIELDS] Festpreis: ${field} = ${effectivePricingData[field]}`);
          }
        });
        break;
        
      case 'aufwand':
        // Extract all rate_* fields + indicative_amount + hours_estimate
        console.log('🔍 [SCAN_FIELDS] Processing AUFWAND fields');
        Object.entries(effectivePricingData).forEach(([key, value]) => {
          if ((key.startsWith('rate_') || key === 'indicative_amount' || key === 'hours_estimate') && 
              value !== undefined && value !== null && value !== '') {
            pricingFieldData[key] = value;
            console.log(`🔍 [SCAN_FIELDS] Aufwand: ${key} = ${value}`);
          }
        });
        break;
        
      case 'cap':
        // Extract rate_* fields + cap_amount + hours fields
        console.log('🔍 [SCAN_FIELDS] Processing CAP fields');
        Object.entries(effectivePricingData).forEach(([key, value]) => {
          if ((key.startsWith('rate_') || key === 'cap_amount' || key.includes('hours')) && 
              value !== undefined && value !== null && value !== '') {
            pricingFieldData[key] = value;
            console.log(`🔍 [SCAN_FIELDS] Cap: ${key} = ${value}`);
          }
        });
        break;
        
      case 'monthly_retainer':
        console.log('🔍 [SCAN_FIELDS] Processing MONTHLY_RETAINER fields');
        ['monthly_retainer_amount', 'monthly_retainer_hours'].forEach(field => {
          if (effectivePricingData[field] !== undefined && effectivePricingData[field] !== null && effectivePricingData[field] !== '') {
            pricingFieldData[field] = effectivePricingData[field];
            console.log(`🔍 [SCAN_FIELDS] Monthly Retainer: ${field} = ${effectivePricingData[field]}`);
          }
        });
        break;
        
      default:
        // Fallback: Process all pricing data if pricing type is unknown
        console.warn(`⚠️ [SCAN_FIELDS] Unknown pricing type: ${pricingType}, processing all pricing data`);
        Object.entries(effectivePricingData).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== '') {
            pricingFieldData[key] = value;
            console.log(`🔍 [SCAN_FIELDS] Pricing (fallback): ${key} = ${value}`);
          }
        });
    }
    
    const result = {
      comments: comments || '',
      pricing_data: pricingFieldData,
      question_answers: questionAnswerData
    };
    
    console.log('🔍 [SCAN_FIELDS] Schema-driven scan complete:', {
      pricingType,
      questionSchemaCount: workPackage.questions?.length || 0,
      pricingFieldCount: Object.keys(pricingFieldData).length,
      questionFieldCount: Object.keys(questionAnswerData).length,
      pricingFields: Object.keys(pricingFieldData),
      questionFields: Object.keys(questionAnswerData)
    });
    
    return result;
  };

  const handleFeeModelChange = (value: string) => {
    setEditedWorkPackage(prev => prev ? { ...prev, pricing_type: value as any } : null);
  };

  const updateRate = (level: string, value: string) => {
    setRatesDisplay(prev => ({ ...prev, [level]: value }));
    const numValue = parseGermanCurrency(value);
    if (numValue !== null && editedWorkPackage) {
      setEditedWorkPackage(prev => prev ? {
        ...prev,
        pricing_details: {
          ...prev.pricing_details,
          hourly_rates: {
            ...prev.pricing_details?.hourly_rates,
            [level]: numValue
          }
        }
      } : null);
    }
  };

  const handleRateBlur = (level: string) => {
    const numValue = parseGermanCurrency(ratesDisplay[level]);
    if (numValue !== null) {
      const formatted = formatGermanCurrency(numValue);
      setRatesDisplay(prev => ({ ...prev, [level]: formatted }));
    }
  };

  const handleFixedFeeChange = (value: string) => {
    console.log('🔍 [FIXED_FEE_DEBUG] Fixed fee change:', {
      value,
      workPackageId: editedWorkPackage?.id,
      currentTotal: editedWorkPackage?.pricing_details?.total_amount,
      parsedValue: parseGermanCurrency(value)
    });
    
    setFixedFeeDisplay(value);
    const numValue = parseGermanCurrency(value);
    if (numValue !== null && editedWorkPackage) {
      setEditedWorkPackage(prev => prev ? {
        ...prev,
        pricing_details: {
          ...prev.pricing_details,
          total_amount: numValue
        }
      } : null);
      
      console.log('🔍 [FIXED_FEE_DEBUG] Updated work package:', {
        workPackageId: editedWorkPackage.id,
        newTotal: numValue === null ? 0 : numValue,
        updatedPricingDetails: {
          ...editedWorkPackage.pricing_details,
          total_amount: numValue === null ? 0 : numValue
        }
      });
    }
  };

  const handleFixedFeeBlur = () => {
    const numValue = parseGermanCurrency(fixedFeeDisplay);
    if (numValue !== null) {
      const formatted = formatGermanCurrency(numValue);
      setFixedFeeDisplay(formatted);
    }
  };

  const handleCapAmountChange = (value: string) => {
    setCapAmountDisplay(value);
    const numValue = parseGermanCurrency(value);
    if (numValue !== null && editedWorkPackage) {
      setEditedWorkPackage(prev => prev ? {
        ...prev,
        pricing_details: {
          ...prev.pricing_details,
          cap_amount: numValue
        }
      } : null);
    }
  };

  const handleCapAmountBlur = () => {
    const numValue = parseGermanCurrency(capAmountDisplay);
    if (numValue !== null) {
      const formatted = formatGermanCurrency(numValue);
      setCapAmountDisplay(formatted);
    }
  };

  const handleQuestionChange = (questionKey: string, value: any) => {
    console.log('🔍 [ENHANCED_DRAWER] Question answer changed:', {
      questionKey,
      value,
      type: typeof value
    });
    
    setLocalAnswers(prev => ({
      ...prev,
      [questionKey]: value
    }));
  };

  // Currency handling for both external and non-external modes
  const getCurrencyDisplayValue = (field: string): string => {
    // While focused: Show raw value for all modes
    if (focusedField === field) {
      return focusedValue;
    }
    
    const isHourlyRate = seniorityLevels.some(level => level.key === field);
    let value;
    
    if (isExternal) {
      // External mode: Use localPricingData
      if (isHourlyRate) {
        value = localPricingData[`rate_${field}`] || localPricingData[field];
      } else {
        value = localPricingData[field];
      }
    } else {
      // Non-external mode: Use editedWorkPackage
      if (isHourlyRate) {
        value = editedWorkPackage?.pricing_details?.[`rate_${field}`];
      } else if (field === 'indicative_amount') {
        value = editedWorkPackage?.pricing_details?.indicative_amount;
      } else if (field === 'fixed_price' || field === 'total_amount') {
        value = editedWorkPackage?.pricing_details?.total_amount;
      } else if (field === 'cap_amount') {
        value = editedWorkPackage?.pricing_details?.cap_amount;
      } else if (field === 'monthly_retainer_amount') {
        value = editedWorkPackage?.pricing_details?.monthly_retainer_amount;
      }
    }
    
    if (!value || value === '') return '';
    const numericValue = typeof value === 'number' ? value : parseFloat(value) || 0;
    return formatGermanCurrency(numericValue);
  };

  const handleCurrencyFocus = (field: string) => {
    setFocusedField(field);
    const isHourlyRate = seniorityLevels.some(level => level.key === field);
    let currentValue;
    
    if (isExternal) {
      currentValue = isHourlyRate ? localPricingData[`rate_${field}`] : localPricingData[field];
    } else {
      // Non-external: Get value from editedWorkPackage
      if (isHourlyRate) {
        currentValue = editedWorkPackage?.pricing_details?.[`rate_${field}`];
      } else if (field === 'indicative_amount') {
        currentValue = editedWorkPackage?.pricing_details?.indicative_amount;
      } else if (field === 'fixed_price' || field === 'total_amount') {
        currentValue = editedWorkPackage?.pricing_details?.total_amount;
      } else if (field === 'cap_amount') {
        currentValue = editedWorkPackage?.pricing_details?.cap_amount;
      } else if (field === 'monthly_retainer_amount') {
        currentValue = editedWorkPackage?.pricing_details?.monthly_retainer_amount;
      }
    }
    
    setFocusedValue(currentValue ? currentValue.toString() : '');
  };

  const handleCurrencyBlur = (field: string) => {
    if (focusedField !== field) return;
    
    // Parse and save the value on blur
    const numericValue = parseGermanCurrency(focusedValue);
    console.log(`💰 [CURRENCY_BLUR] Field: ${field}, FocusedValue: ${focusedValue}, Parsed: ${numericValue}`);
    
    if (isExternal) {
      // External mode: Save to localPricingData
      const isHourlyRate = seniorityLevels.some(level => level.key === field);
      const saveField = isHourlyRate ? `rate_${field}` : field;
      
      setLocalPricingData(prev => ({
        ...prev,
        [saveField]: numericValue?.toString() || ''
      }));
    } else {
      // Non-external mode: Save to editedWorkPackage
      if (numericValue !== null && editedWorkPackage) {
        const isHourlyRate = seniorityLevels.some(level => level.key === field);
        
        if (isHourlyRate) {
          setEditedWorkPackage(prev => prev ? {
            ...prev,
            pricing_details: {
              ...prev.pricing_details,
              [`rate_${field}`]: numericValue
            }
          } : null);
        } else if (field === 'fixed_price') {
          // Fixed price is stored as total_amount
          setEditedWorkPackage(prev => prev ? {
            ...prev,
            pricing_details: {
              ...prev.pricing_details,
              total_amount: numericValue
            }
          } : null);
        } else {
          setEditedWorkPackage(prev => prev ? {
            ...prev,
            pricing_details: {
              ...prev.pricing_details,
              [field]: numericValue
            }
          } : null);
        }
      }
    }
    
    setFocusedField(null);
    setFocusedValue('');
  };

  const handleCurrencyInputChange = (field: string, value: string) => {
    // Clean input: only allow digits, comma, dot, and minus
    const cleanValue = value.replace(/[^\d,.-]/g, '');
    setFocusedValue(cleanValue);
  };

  const handleCurrencyChange = (field: string, value: string) => {
    console.log(`💰 [CURRENCY_CHANGE] Field: ${field}, Value: ${value}`);
    handleCurrencyInputChange(field, value);
  };

  // Hours handling for Cap pricing mode
  const getHoursDisplayValue = (level: string): string => {
    const fieldName = `hours_${level}`;
    const value = localPricingData[fieldName];
    
    // Return empty string if undefined/null/0
    if (value === undefined || value === null || value === 0 || value === '0') {
      return '';
    }
    
    return String(value);
  };

  const handleHoursChange = (level: string, value: string) => {
    const fieldName = `hours_${level}`;
    
    // Allow empty string or valid numbers
    if (value === '') {
      setLocalPricingData(prev => ({
        ...prev,
        [fieldName]: ''
      }));
      return;
    }
    
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue >= 0) {
      setLocalPricingData(prev => ({
        ...prev,
        [fieldName]: value  // Store as string to preserve user input during typing
      }));
    }
  };

  const calculateCapIndicativeAmount = (): number => {
    let total = 0;
    seniorityLevels.forEach(level => {
      const hours = parseFloat(localPricingData[`hours_${level.key}`] || '0');
      const rate = parseFloat(localPricingData[`rate_${level.key}`] || '0');
      total += hours * rate;
    });
    return total;
  };

  const displayTitle = title || editedWorkPackage.title;
  const isExternal = mode === 'external';
  const isReadOnly = mode === 'view-only' || !canEdit;
  
  // For external bidders, pricing fields should always be editable
  const isPricingEditable = isExternal || !isReadOnly;

  // 🔍 DEBUGGING: Log drawer state for question editor mode calculation
  console.log('🔍 [ENHANCED_DRAWER] Drawer state calculated:', {
    workPackageId: workPackage?.id,
    mode,
    canEdit,
    isExternal,
    isReadOnly,
    questionEditorMode: mode === 'external' ? 'answer' : (canEdit ? 'edit' : 'view'),
    questionEditorDisabled: isReadOnly
  });

  return (
    <Sheet open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <SheetContent className="w-[700px] sm:max-w-[700px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="text-legal-gray">{displayTitle}</SheetTitle>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {editedWorkPackage.phase_id}
            </Badge>
            <Badge 
              variant="outline" 
              className={`text-xs ${
                editedWorkPackage.pricing_type === 'aufwand' ? 'bg-primary/10 text-primary' :
                editedWorkPackage.pricing_type === 'festpreis' ? 'bg-accent/10 text-accent' :
                editedWorkPackage.pricing_type === 'monthly_retainer' ? 'bg-purple-100 text-purple-800' :
                'bg-warning/10 text-warning'
              }`}
            >
              {PRICING_TYPE_LABELS[editedWorkPackage.pricing_type]}
            </Badge>
            {submissionStatus && (
              <Badge variant={submissionStatus === 'final' ? 'default' : 'secondary'} className="text-xs">
                {submissionStatus === 'final' ? 'Final' : t('drawer.draft')}
              </Badge>
            )}
          </div>
        </SheetHeader>

        <div className="py-6">
          {!isDataLoaded && isExternal && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span className="ml-2">{t('drawer.loadingData')}</span>
            </div>
          )}

          {(isDataLoaded || !isExternal) && (
            <Tabs defaultValue="description" className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="description" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  {t('drawer.description')}
                </TabsTrigger>
                <TabsTrigger value="scope" className="flex items-center gap-2">
                  <List className="h-4 w-4" />
                  Scope
                </TabsTrigger>
                <TabsTrigger value="pricing" className="flex items-center gap-2">
                  <Euro className="h-4 w-4" />
                  {t('drawer.feeModel')}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="description" className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">{t('drawer.title')}</Label>
                  <Input
                    id="title"
                    value={editedWorkPackage.title}
                    onChange={(e) => setEditedWorkPackage(prev => prev ? { ...prev, title: e.target.value } : null)}
                    disabled={isReadOnly}
                  />
                </div>

                {/* Timesheet Code - only for 'aufwand' pricing type */}
                {editedWorkPackage.pricing_type === 'aufwand' && buckets && allWorkPackages && (
                  <div className="space-y-2">
                    <Label htmlFor="timesheet-code">{t('drawer.timesheetCode')}</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="timesheet-code"
                        value={generateTimesheetCode(editedWorkPackage.id, buckets, allWorkPackages)}
                        readOnly
                        className="bg-muted/50 text-muted-foreground font-mono"
                      />
                      <Badge variant="secondary" className="text-xs">
                        {t('drawer.autoGenerated')}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {t('drawer.timesheetCodeHelp')}
                    </p>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="description">{t('drawer.descriptionLabel')}</Label>
                  <Textarea
                    id="description"
                    value={editedWorkPackage.description || ''}
                    onChange={(e) => setEditedWorkPackage(prev => prev ? { ...prev, description: e.target.value } : null)}
                    rows={4}
                    disabled={isReadOnly}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="owner">{t('drawer.owner')}</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="owner"
                        value={editedWorkPackage.owner_id || ''}
                        onChange={(e) => setEditedWorkPackage(prev => prev ? { ...prev, owner_id: e.target.value } : null)}
                        className="pl-10"
                        disabled={isReadOnly}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="deadline">{t('drawer.deadline')}</Label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="deadline"
                        type="date"
                        value={editedWorkPackage.deadline ? new Date(editedWorkPackage.deadline).toISOString().split('T')[0] : ''}
                        onChange={(e) => setEditedWorkPackage(prev => prev ? { ...prev, deadline: e.target.value ? new Date(e.target.value).toISOString() : null } : null)}
                        className="pl-10"
                        disabled={isReadOnly}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">{t('drawer.status')}</Label>
                  <Select 
                    value={editedWorkPackage.status} 
                    onValueChange={(value) => setEditedWorkPackage(prev => prev ? { ...prev, status: value as "open" | "in_progress" | "done" } : null)}
                    disabled={isReadOnly}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statusOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className={`text-xs ${option.color}`}>
                              {option.label}
                            </Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Questions Section - Available for all modes */}
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle className="text-base text-legal-gray">
                      {mode === 'external' ? t('drawer.questionsAnswer') : t('drawer.questions')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                     {(() => {
                       const calculatedMode = mode === 'external' ? 'answer' : (canEdit ? 'edit' : 'view');
                       console.log('🔍 [ENHANCED_DRAWER] Rendering EnhancedQuestionEditor with:', {
                         workPackageId: editedWorkPackage?.id,
                         mode,
                         canEdit,
                         isReadOnly,
                         calculatedMode,
                         disabled: isReadOnly,
                         questionsCount: editedWorkPackage?.questions?.length || 0
                       });
                       return (
                         <EnhancedQuestionEditor
                           questions={editedWorkPackage?.questions || []}
                           onQuestionsChange={(questions) => {
                             console.log('🔍 [ENHANCED_DRAWER] Questions structure changed:', questions);
                             setEditedWorkPackage(prev => 
                               prev ? { ...prev, questions } : null
                             );
                           }}
                           mode={calculatedMode}
                           answers={mode === 'external' ? localAnswers : undefined}
                           onAnswerChange={mode === 'external' ? handleQuestionChange : undefined}
                           disabled={isReadOnly}
                         />
                       );
                     })()}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="scope" className="space-y-4">
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle className="text-base text-legal-gray">{t('drawer.assumptions')}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {isReadOnly ? (
                      <p className="text-sm text-muted-foreground">{editedWorkPackage.assumptions || t('drawer.noAssumptions')}</p>
                    ) : (
                      <AutoExpandingTextarea
                        value={editedWorkPackage.assumptions || ''}
                        onChange={(e) => setEditedWorkPackage(prev => prev ? { ...prev, assumptions: e.target.value } : null)}
                        placeholder={t('drawer.assumptionsPlaceholder')}
                        minRows={2}
                        maxRows={6}
                      />
                    )}
                  </CardContent>
                </Card>

                <div className="space-y-4">
                  <Card className="shadow-card border-success/20">
                    <CardHeader>
                      <CardTitle className="text-base text-legal-gray">
                        In Scope
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <EditableScopeSection
                        title=""
                        items={editedWorkPackage.in_scope || []}
                        onItemsChange={(items) => setEditedWorkPackage(prev => prev ? { ...prev, in_scope: items } : null)}
                        onMoveItem={isReadOnly ? undefined : (index) => {
                          setEditedWorkPackage(prev => {
                            if (!prev) return null;
                            const inScope = [...(prev.in_scope || [])];
                            const [moved] = inScope.splice(index, 1);
                            return { ...prev, in_scope: inScope, out_of_scope: [...(prev.out_of_scope || []), moved] };
                          });
                        }}
                        moveTooltip="Move to Out of Scope"
                        placeholder={t('drawer.inScopePlaceholder')}
                        readOnly={isReadOnly}
                      />
                    </CardContent>
                  </Card>

                  <Card className="shadow-card border-muted/20">
                    <CardHeader>
                      <CardTitle className="text-base text-legal-gray">
                        Out of Scope
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <EditableScopeSection
                        title=""
                        items={editedWorkPackage.out_of_scope || []}
                        onItemsChange={(items) => setEditedWorkPackage(prev => prev ? { ...prev, out_of_scope: items } : null)}
                        onMoveItem={isReadOnly ? undefined : (index) => {
                          setEditedWorkPackage(prev => {
                            if (!prev) return null;
                            const outOfScope = [...(prev.out_of_scope || [])];
                            const [moved] = outOfScope.splice(index, 1);
                            return { ...prev, out_of_scope: outOfScope, in_scope: [...(prev.in_scope || []), moved] };
                          });
                        }}
                        moveTooltip="Move to In Scope"
                        placeholder={t('drawer.outScopePlaceholder')}
                        readOnly={isReadOnly}
                      />
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="pricing" className="space-y-4">
                <div className="space-y-2">
                  <Label>{t('drawer.feeModel')}</Label>
                  <Select 
                    value={editedWorkPackage.pricing_type} 
                    onValueChange={handleFeeModelChange}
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
                              {PRICING_TYPE_LABELS[option.value]}
                            </Badge>
                            <span>{option.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {editedWorkPackage.pricing_type === "aufwand" && (
                  <Card className="shadow-card">
                    <CardHeader>
                      <CardTitle className="text-base text-legal-gray">{t('drawer.hourlyRates')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 gap-4">
                        {seniorityLevels.map((level) => (
                          <div key={level.key} className="flex items-center gap-2">
                            <Label className="text-sm font-medium w-28 text-left">{level.label}:</Label>
                            <span className="text-sm text-muted-foreground">€</span>
                            <Input
                              type="text"
                              data-testid={`rate-${level.key}`}
                              data-field-name={`rate_${level.key}`}
                              data-field-type="currency"
                              value={getCurrencyDisplayValue(level.key)}
                              onChange={(e) => handleCurrencyInputChange(level.key, e.target.value)}
                              onFocus={() => handleCurrencyFocus(level.key)}
                              onBlur={() => handleCurrencyBlur(level.key)}
                              className="w-24 text-right"
                              placeholder="0,00"
                              disabled={!isPricingEditable}
                            />
                            <span className="text-sm text-muted-foreground">/h</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Indicative Amount Field - For buyers (mandate/template) and bidders (external) */}
                {(mode === 'external' || mode === 'mandate' || mode === 'template') && editedWorkPackage.pricing_type === "aufwand" && (
                  <Card className="shadow-card mt-4">
                    <CardHeader>
                      <div className="flex items-start gap-2">
                        <CardTitle className="text-base text-legal-gray">
                          {t('drawer.indicativeAmount')}
                        </CardTitle>
                        <HelpCircle className="h-4 w-4 text-muted-foreground mt-1" />
                      </div>
                      <p className="text-sm text-muted-foreground mt-2">
                        {mode === 'external' 
                          ? t('drawer.indicativeHelpExternal')
                          : t('drawer.indicativeHelpInternal')
                        }
                      </p>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">€</span>
                        <Input
                          type="text"
                          data-testid="indicative-amount"
                          data-field-name="indicative_amount"
                          data-field-type="currency"
                          value={getCurrencyDisplayValue('indicative_amount')}
                          onChange={(e) => handleCurrencyInputChange('indicative_amount', e.target.value)}
                          onFocus={() => handleCurrencyFocus('indicative_amount')}
                          onBlur={() => handleCurrencyBlur('indicative_amount')}
                          className="text-right max-w-sm"
                          placeholder={t('drawer.indicativePlaceholder')}
                          disabled={!isPricingEditable}
                        />
                      </div>
                      <div className={`flex items-center gap-2 text-xs p-3 rounded-md border mt-3 ${
                        mode === 'external' 
                          ? 'text-amber-600 bg-amber-50 border-amber-200'
                          : 'text-blue-600 bg-blue-50 border-blue-200'
                      }`}>
                        <Clock className="h-4 w-4 flex-shrink-0" />
                        <span>
                          {mode === 'external'
                            ? t('drawer.indicativeNoteExternal')
                            : t('drawer.indicativeNoteInternal')
                          }
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* WIP Tracking Section - Only for hourly billed work packages */}
                {(mode === 'external' || mode === 'mandate' || mode === 'buyer') && 
                 editedWorkPackage.pricing_type === "aufwand" && 
                 (editedWorkPackage.wip_total_billed !== undefined || mode === 'mandate') && (
                  <Card className="shadow-card mt-4 border-l-4 border-l-primary">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <TrendingUp className="h-5 w-5 text-primary" />
                          <CardTitle className="text-base text-legal-gray">
                            {t('drawer.wipTitle')}
                          </CardTitle>
                        </div>
                        {editedWorkPackage.wip_last_updated_at && (
                          <Badge variant="outline" className="text-xs">
                            {t('drawer.wipLastImport')}: {format(new Date(editedWorkPackage.wip_last_updated_at), 'dd.MM.yyyy', { locale: i18n.language?.startsWith('en') ? enUS : de })}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-2">
                        {t('drawer.wipHelp')}
                      </p>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {/* WIP Total Display */}
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">€</span>
                          <Input
                            type="text"
                            value={formatGermanCurrency(editedWorkPackage.wip_total_billed || 0)}
                            className="text-right font-medium text-lg"
                            disabled
                            readOnly
                          />
                          {mandateId && workPackage?.id && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setShowTimesheetModal(true)}
                              disabled={!editedWorkPackage.wip_total_billed || editedWorkPackage.wip_total_billed === 0}
                            >
                              Details
                            </Button>
                          )}
                        </div>

                        {/* Budget Comparison - Only if indicative amount exists */}
                        {editedWorkPackage.pricing_details?.indicative_amount && 
                         editedWorkPackage.pricing_details.indicative_amount > 0 && (
                          <div className="border-t pt-4 mt-4">
                            <div className="text-sm font-medium mb-3">{t('drawer.budgetComparison')}</div>
                            <div className="grid grid-cols-2 gap-4 mb-3">
                              <div className="space-y-1">
                                <div className="text-xs text-muted-foreground">{t('drawer.indicativeBudget')}</div>
                                <div className="text-base font-medium">
                                  {formatGermanCurrency(editedWorkPackage.pricing_details.indicative_amount)}
                                </div>
                              </div>
                              <div className="space-y-1">
                                <div className="text-xs text-muted-foreground">{t('drawer.wipBilled')}</div>
                                <div className="text-base font-medium">
                                  {formatGermanCurrency(editedWorkPackage.wip_total_billed || 0)}
                                </div>
                              </div>
                            </div>
                            {(() => {
                              const indicative = editedWorkPackage.pricing_details.indicative_amount;
                              const wip = editedWorkPackage.wip_total_billed || 0;
                              const difference = indicative - wip;
                              const utilization = indicative > 0 ? Math.round((wip / indicative) * 100) : 0;
                              
                              let badgeVariant: "default" | "secondary" | "destructive" | "outline" = "outline";
                              let badgeColor = "text-green-600 bg-green-50 border-green-200";
                              let statusText = t('drawer.inBudget');
                              
                              if (utilization > 100) {
                                badgeColor = "text-red-600 bg-red-50 border-red-200";
                                statusText = t('drawer.overBudget');
                              } else if (utilization > 80) {
                                badgeColor = "text-amber-600 bg-amber-50 border-amber-200";
                                statusText = t('drawer.budgetWarning');
                              }
                              
                              return (
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm">{t('drawer.utilization')}: {utilization}%</span>
                                    <Badge variant="outline" className={badgeColor}>
                                      {statusText}
                                    </Badge>
                                  </div>
                                  <div className="w-full bg-muted rounded-full h-2">
                                    <div 
                                      className={`h-2 rounded-full transition-all ${
                                        utilization > 100 
                                          ? 'bg-red-500' 
                                          : utilization > 80 
                                            ? 'bg-amber-500' 
                                            : 'bg-green-500'
                                      }`}
                                      style={{ width: `${Math.min(utilization, 100)}%` }}
                                    />
                                  </div>
                                  <div className={`text-sm font-medium ${
                                    difference >= 0 ? 'text-green-600' : 'text-red-600'
                                  }`}>
                                    {difference >= 0 ? `${t('drawer.remaining')}: ` : `${t('drawer.exceeded')}: `}
                                    {formatGermanCurrency(Math.abs(difference))}
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        )}

                        {/* Info Message if no WIP data yet */}
                        {(!editedWorkPackage.wip_total_billed || editedWorkPackage.wip_total_billed === 0) && (
                          <div className="flex items-start gap-2 text-xs p-3 rounded-md border bg-muted/50 text-muted-foreground">
                            <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                            <span>
                              {t('drawer.wipNoData')}
                            </span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {editedWorkPackage.pricing_type === "festpreis" && (
                  <Card className="shadow-card">
                    <CardHeader>
                      <CardTitle className="text-base text-legal-gray">{t('drawer.fixedFee')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">€</span>
                        <Input
                          type="text"
                          data-testid="fixed-price"
                          data-field-name="fixed_price"
                          data-field-type="currency"
                          value={getCurrencyDisplayValue('fixed_price')}
                          onChange={(e) => handleCurrencyInputChange('fixed_price', e.target.value)}
                          onFocus={() => handleCurrencyFocus('fixed_price')}
                          onBlur={() => handleCurrencyBlur('fixed_price')}
                          className="text-right"
                          placeholder="0,00"
                          disabled={!isPricingEditable}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">
                        {t('drawer.fixedFeeHelp')}
                      </p>
                    </CardContent>
                  </Card>
                )}

                {editedWorkPackage.pricing_type === "monthly_retainer" && (
                  <>
                    <Card className="shadow-card">
                      <CardHeader>
                        <CardTitle className="text-base text-legal-gray">{t('drawer.monthlyRetainer')}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">€</span>
                          <Input
                            type="text"
                            data-testid="monthly-retainer-amount"
                            data-field-name="monthly_retainer_amount"
                            data-field-type="currency"
                            value={getCurrencyDisplayValue('monthly_retainer_amount')}
                            onChange={(e) => handleCurrencyInputChange('monthly_retainer_amount', e.target.value)}
                            onFocus={() => handleCurrencyFocus('monthly_retainer_amount')}
                            onBlur={() => handleCurrencyBlur('monthly_retainer_amount')}
                            className="text-right"
                            placeholder="0,00"
                            disabled={!isPricingEditable}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          {t('drawer.monthlyRetainerHelp')}
                        </p>
                      </CardContent>
                    </Card>

                    <Card className="shadow-card">
                      <CardHeader>
                        <CardTitle className="text-base text-legal-gray">{t('drawer.monthlyRetainerHours')}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            data-testid="monthly-retainer-hours"
                            data-field-name="monthly_retainer_hours"
                            data-field-type="number"
                            value={monthlyRetainerHoursDisplay}
                            onChange={(e) => {
                              const val = e.target.value;
                              setMonthlyRetainerHoursDisplay(val);
                              const numVal = parseFloat(val);
                              if (!isNaN(numVal) && editedWorkPackage) {
                                setEditedWorkPackage(prev => prev ? {
                                  ...prev,
                                  pricing_details: {
                                    ...prev.pricing_details,
                                    monthly_retainer_hours: numVal
                                  }
                                } : null);
                              }
                            }}
                            className="text-right max-w-[200px]"
                            placeholder="0"
                            min="0"
                            step="1"
                            disabled={!isPricingEditable}
                          />
                          <span className="text-sm text-muted-foreground">h</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          {t('drawer.monthlyRetainerHoursHelp')}
                        </p>
                      </CardContent>
                    </Card>
                  </>
                )}

                {editedWorkPackage.pricing_type === "cap" && (
                  <Card className="shadow-card">
                    <CardHeader>
                      <CardTitle className="text-base text-legal-gray">{t('drawer.capBudget')}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-3">
                        {seniorityLevels.map((level) => (
                          <div key={level.key} className="flex items-center gap-2 text-sm">
                            <span className="w-32 text-left font-medium">{level.label}:</span>
                            <Input
                              type="number"
                              placeholder={t('drawer.hours')}
                              className="w-20"
                              min="0"
                              step="0.5"
                              data-field-name={`hours_${level.key}`}
                              data-field-type="number"
                              value={getHoursDisplayValue(level.key)}
                              onChange={(e) => handleHoursChange(level.key, e.target.value)}
                              disabled={!isPricingEditable}
                            />
                            <span className="text-sm text-muted-foreground whitespace-nowrap">hrs @</span>
                            <Input
                              type="text"
                              placeholder="0,00"
                              className="w-28"
                              data-field-name={`rate_${level.key}`}
                              data-field-type="currency"
                              value={getCurrencyDisplayValue(level.key)}
                              onChange={(e) => handleCurrencyInputChange(level.key, e.target.value)}
                              onFocus={() => handleCurrencyFocus(level.key)}
                              onBlur={() => handleCurrencyBlur(level.key)}
                              disabled={!isPricingEditable}
                            />
                            <span className="text-sm text-muted-foreground">/h</span>
                          </div>
                        ))}
                      </div>
                      
                      <div className="border-t pt-4">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-legal-gray">{t('drawer.totalCapAmount')}:</span>
                          <span className="text-sm text-muted-foreground">€</span>
                          <Input
                            type="text"
                            data-testid="cap-amount"
                            data-field-name="cap_amount"
                            data-field-type="currency"
                            value={getCurrencyDisplayValue('cap_amount')}
                            onChange={(e) => handleCurrencyInputChange('cap_amount', e.target.value)}
                            onFocus={() => handleCurrencyFocus('cap_amount')}
                            onBlur={() => handleCurrencyBlur('cap_amount')}
                            className="w-32 text-right font-medium"
                            placeholder="0,00"
                            disabled={!isPricingEditable}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          {t('drawer.capHelp')}
                        </p>
                        <div className="text-xs text-muted-foreground mt-2">
                          {t('drawer.indicativeSum')}: {formatGermanCurrency(calculateCapIndicativeAmount())}
                          {calculateCapIndicativeAmount() > parseFloat(localPricingData.cap_amount || '0') && (
                            <span className="text-amber-600 ml-2">
                              ⚠️ {t('drawer.exceedsCap')}
                            </span>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}


                {/* Comments for external mode */}
                {isExternal && (
                  <Card className="shadow-card">
                    <CardHeader>
                      <CardTitle className="text-base text-legal-gray">{t('drawer.comments')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <AutoExpandingTextarea
                        value={comments}
                        onChange={(e) => setComments(e.target.value)}
                        placeholder={t('drawer.commentsPlaceholder')}
                        minRows={3}
                        maxRows={8}
                        disabled={isReadOnly}
                        data-field-name="comments"
                        data-field-type="text"
                      />
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          )}
        </div>

        <SheetFooter>
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            {t('drawer.cancel')}
          </Button>
          {!isReadOnly && (
            <>
              {isExternal && submissionStatus !== 'final' && (
                <Button variant="outline" onClick={handleSave} disabled={isSaving}>
                  {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  {t('drawer.saveDraft')}
                </Button>
              )}
              <Button variant="professional" onClick={isExternal ? handleSubmit : handleSave} disabled={isSaving}>
                {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                {isExternal ? t('drawer.markFinal') : (saveButtonText === 'Speichern' ? t('drawer.save') : saveButtonText)}
              </Button>
            </>
          )}
        </SheetFooter>
      </SheetContent>
      
      {/* Timesheet Detail Modal */}
      {showTimesheetModal && mandateId && workPackage && (
        <TimesheetDetailModal
          open={showTimesheetModal}
          onClose={() => setShowTimesheetModal(false)}
          mandateId={mandateId}
          workPackageId={workPackage.id}
          workPackageTitle={workPackage.title}
          timesheetCode={workPackage.timesheet_code || ''}
        />
      )}
    </Sheet>
  );
}