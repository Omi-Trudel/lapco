import { useEffect, useMemo, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Edit2, Trash2, Plus, Check, X, FileText, CheckSquare, List, Copy, ArrowUp, ArrowDown } from "lucide-react";

interface WorkPackage {
  id?: string;
  phase_id: string;
  title: string;
  description: string | null;
  annahme?: string | null;
  owner_id: string | null;
  status: "open" | "in_progress" | "done";
  deadline: string | null;
  in_scope: string[];
  out_of_scope: string[];
  questions?: string[];
  pricing?: string;
  currency?: string;
  total_amount?: number | null;
  cap_amount?: number | null;
  pricing_details?: {
    currency?: string;
    hourly_rates?: {
      equity_partner?: number | string | null;
      partner?: number | string | null;
      associate_8?: number | string | null;
      associate_7?: number | string | null;
      associate_6?: number | string | null;
      associate_5?: number | string | null;
      associate_4?: number | string | null;
      associate_3?: number | string | null;
      associate_2?: number | string | null;
      associate_1?: number | string | null;
    };
    total_amount?: number | null;
    cap_amount?: number | null;
  };
  hourly_rates?: Array<{ role: string; rate: number }>;
}

interface Activity { id: string; work_package_id: string; description: string; status: "open" | "done"; }

interface Profile { user_id: string; display_name: string | null; }

interface Props {
  open: boolean;
  onClose: () => void;
  phaseId: string | null;
  workPackage: WorkPackage | null;
  onSaved: () => void;
  isTemplateMode?: boolean;
  isExternalMode?: boolean;
  onTemplateSave?: (updatedWorkPackage: Partial<WorkPackage>) => void;
}

const isValidUuid = (v?: string | null) => !!v && /^[0-9a-fA-F-]{36}$/.test(v);

export default function WorkPackageDrawer({ open, onClose, phaseId, workPackage, onSaved, isTemplateMode = false, isExternalMode = false, onTemplateSave }: Props) {
  const { user } = useAuth();
  const { toast } = useToast();
  const sb: any = supabase;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState<string | null>("");
  const [annahme, setAnnahme] = useState<string>("");
  const [status, setStatus] = useState<WorkPackage["status"]>("open");
  const [deadline, setDeadline] = useState<string | null>(null);
  const [ownerId, setOwnerId] = useState<string | null>(null);
  const [pricing, setPricing] = useState<string>("Aufwand");
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [newActivity, setNewActivity] = useState("");
  const [saving, setSaving] = useState(false);
  const [inScope, setInScope] = useState<string[]>([]);
  const [newInScopeItem, setNewInScopeItem] = useState("");
  const [editingInScope, setEditingInScope] = useState<number | null>(null);
  const [editInScopeValue, setEditInScopeValue] = useState("");
  const [outOfScope, setOutOfScope] = useState<string[]>([]);
  const [newOutOfScopeItem, setNewOutOfScopeItem] = useState("");
  const [editingOutOfScope, setEditingOutOfScope] = useState<number | null>(null);
  const [editOutOfScopeValue, setEditOutOfScopeValue] = useState("");
  const [pricingDetails, setPricingDetails] = useState({
    currency: "EUR",
    hourly_rates: {
      equity_partner: null as number | null,
      partner: null as number | null,
      associate_8: null as number | null,
      associate_7: null as number | null,
      associate_6: null as number | null,
      associate_5: null as number | null,
      associate_4: null as number | null,
      associate_3: null as number | null,
      associate_2: null as number | null,
      associate_1: null as number | null,
    },
    total_amount: null as number | null,
    cap_amount: null as number | null,
  });

  const [hourlyRatesData, setHourlyRatesData] = useState<Array<{ role: string; rate: number }>>([]);
  const [totalAmountDisplay, setTotalAmountDisplay] = useState("");
  const [capAmountDisplay, setCapAmountDisplay] = useState("");
  const [hourlyRatesDisplay, setHourlyRatesDisplay] = useState<Record<string, string>>({});
  
  // Questions state with persistence tracking
  const [questions, setQuestions] = useState<string[]>([]);
  const [questionsInitialized, setQuestionsInitialized] = useState(false);
  const [newQuestion, setNewQuestion] = useState("");
  const [questionType, setQuestionType] = useState<"text" | "checkbox" | "multiple_choice">("text");
  const [editingQuestion, setEditingQuestion] = useState<number | null>(null);
  const [editQuestionValue, setEditQuestionValue] = useState("");
  const [multipleChoiceOptions, setMultipleChoiceOptions] = useState("");
  const [multipleChoiceOptionsList, setMultipleChoiceOptionsList] = useState<string[]>([]);
  const [newMCOption, setNewMCOption] = useState("");

  useEffect(() => {
    const loadProfiles = async () => {
      const { data } = await sb.from("profiles").select("user_id,display_name");
      setProfiles(data || []);
    };
    loadProfiles();
  }, []);

  // Normalize questions from potentially malformed data
  const normalizeQuestions = (questionsData: any): string[] => {
    if (Array.isArray(questionsData)) {
      return questionsData;
    }
    if (typeof questionsData === 'string' && questionsData.trim()) {
      return [questionsData];
    }
    if (questionsData && typeof questionsData === 'object' && questionsData.value) {
      if (Array.isArray(questionsData.value)) {
        return questionsData.value;
      }
      if (typeof questionsData.value === 'string' && questionsData.value.trim()) {
        return [questionsData.value];
      }
    }
    return [];
  };

  useEffect(() => {
    if (workPackage) {
      console.log('Loading workPackage data, questions:', workPackage.questions);
      setTitle(workPackage.title || "");
      setDescription(workPackage.description || "");
      setAnnahme(workPackage.annahme || "");
      setStatus(workPackage.status || "open");
      setDeadline(workPackage.deadline || null);
      setOwnerId(workPackage.owner_id || user?.id || null);
      setPricing(workPackage.pricing || "Aufwand");
      setInScope(workPackage.in_scope || []);
      setOutOfScope(workPackage.out_of_scope || []);
      
      // Normalize and set questions
      const normalizedQuestions = normalizeQuestions(workPackage.questions);
      if (!questionsInitialized || JSON.stringify(questions) !== JSON.stringify(normalizedQuestions)) {
        console.log('Setting normalized questions from workPackage:', normalizedQuestions);
        setQuestions(normalizedQuestions);
        setQuestionsInitialized(true);
      }

      // Use normalized columns if available, fall back to JSONB
      const currency = workPackage.currency || workPackage.pricing_details?.currency || "EUR";
      const totalAmount = workPackage.total_amount || workPackage.pricing_details?.total_amount || null;
      const capAmount = workPackage.cap_amount || workPackage.pricing_details?.cap_amount || null;

      setPricingDetails({
        currency,
        hourly_rates: {
          equity_partner: null,
          partner: null,
          associate_8: null,
          associate_7: null,
          associate_6: null,
          associate_5: null,
          associate_4: null,
          associate_3: null,
          associate_2: null,
          associate_1: null,
        },
        total_amount: totalAmount,
        cap_amount: capAmount,
      });

      // Initialize display states
      setTotalAmountDisplay(totalAmount ? formatCurrency(totalAmount) : "");
      setCapAmountDisplay(capAmount ? formatCurrency(capAmount) : "");
      
      // Initialize hourly rates display
      const initialHourlyDisplay: Record<string, string> = {};
      Object.keys(pricingDetails.hourly_rates).forEach(key => {
        initialHourlyDisplay[key] = "";
      });
      setHourlyRatesDisplay(initialHourlyDisplay);

      // Load related data only when we have a real UUID (DB-backed WP)
      if (workPackage.id && isValidUuid(workPackage.id)) {
        loadHourlyRates(workPackage.id);
        loadActivities(workPackage.id);
      } else {
        setHourlyRatesData([]);
        setActivities([]);
      }
    } else if (open) {
      // Only reset state when opening the drawer for a new work package
      console.log('Resetting form for new work package');
      setTitle("");
      setDescription("");
      setAnnahme("");
      setStatus("open");
      setDeadline(null);
      setOwnerId(user?.id || null);
      setPricing("Aufwand");
      setInScope([]);
      setOutOfScope([]);
      setQuestions([]);
      setQuestionsInitialized(false);
      setActivities([]);
      setPricingDetails({
        currency: "EUR",
        hourly_rates: {
          equity_partner: null,
          partner: null,
          associate_8: null,
          associate_7: null,
          associate_6: null,
          associate_5: null,
          associate_4: null,
          associate_3: null,
          associate_2: null,
          associate_1: null,
        },
        total_amount: null,
        cap_amount: null,
      });
      setTotalAmountDisplay("");
      setCapAmountDisplay("");
      setHourlyRatesDisplay({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workPackage, open]);

  const loadActivities = async (wpId: string) => {
    const { data, error } = await sb.from("activities").select("id,work_package_id,description,status").eq("work_package_id", wpId);
    if (!error) setActivities(data || []);
  };

  const loadHourlyRates = async (wpId: string) => {
    const { data, error } = await sb.from("work_package_hourly_rates").select("role,rate").eq("work_package_id", wpId);
    if (!error && data) {
      setHourlyRatesData(data);
      // Update pricingDetails.hourly_rates from normalized data
      const rates = { ...pricingDetails.hourly_rates };
      data.forEach(({ role, rate }) => {
        if (role in rates) {
          (rates as any)[role] = rate;
        }
      });
      setPricingDetails(prev => ({ ...prev, hourly_rates: rates }));
    }
  };

  const save = async () => {
    // Handle template mode separately
    if ((isTemplateMode || isExternalMode) && onTemplateSave) {
      const updatedWorkPackage = {
        title,
        description,
        assumptions: annahme,
        in_scope: inScope,
        out_of_scope: outOfScope,
        questions: questions,
        pricing: pricing as "Aufwand" | "Festpreis" | "Cap",
        pricing_details: pricingDetails,
        total_amount: pricingDetails.total_amount,
        cap_amount: pricingDetails.cap_amount,
      };
      console.log('Saving work package:', updatedWorkPackage);
      onTemplateSave(updatedWorkPackage);
      toast({ title: isExternalMode ? "Angebot gespeichert" : "Template gespeichert" });
      onSaved();
      return;
    }

    if (!phaseId) return;
    
    // Validate pricing details based on pricing model
    let validationError = "";
    console.log("Save function - current pricingDetails:", pricingDetails);
    if (pricing === "Festpreis" && (!pricingDetails.total_amount || pricingDetails.total_amount <= 0)) {
      validationError = "Bei Festpreis muss ein Gesamtbetrag > 0 eingegeben werden.";
    } else if (pricing === "Cap") {
      if (!pricingDetails.cap_amount || pricingDetails.cap_amount <= 0) {
        validationError = "Bei Cap muss ein Cap-Betrag > 0 eingegeben werden.";
      } else {
        const hasPositiveRate = Object.values(pricingDetails.hourly_rates || {}).some(rate => rate && rate > 0);
        if (!hasPositiveRate) {
          validationError = "Bei Cap muss mindestens ein Stundensatz > 0 eingegeben werden.";
        }
      }
    }

    if (validationError) {
      toast({ title: "Eingabe unvollständig", description: validationError, variant: "destructive" });
      setSaving(false);
      return;
    }

    setSaving(true);
    try {
      // Prepare pricing details for storage
      const formattedHourlyRates = (pricing === "Aufwand" || pricing === "Cap")
        ? Object.fromEntries(
            Object.entries(pricingDetails.hourly_rates).map(([k, v]) => [
              k,
              v != null
                ? new Intl.NumberFormat('de-DE', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                    useGrouping: true,
                  }).format(v as number)
                : null,
            ])
          )
        : {};

      const detailsToStore = {
        currency: pricingDetails.currency,
        hourly_rates: formattedHourlyRates,
        total_amount: pricing === "Festpreis" ? pricingDetails.total_amount : null,
        cap_amount: pricing === "Cap" ? pricingDetails.cap_amount : null,
      };

      if (workPackage && workPackage.id) {
        // Final validation before save
        console.log('FINAL SAVE VALIDATION - Questions to save:', questions);
        console.log('FINAL SAVE VALIDATION - Questions count:', questions.length);
        console.log('FINAL SAVE VALIDATION - Questions stringify:', JSON.stringify(questions));
        
        const { error } = await sb.from("work_packages").update({ 
          title, 
          description, 
          annahme,
          status, 
          deadline, 
          owner_id: ownerId, 
          in_scope: inScope,
          out_of_scope: outOfScope,
          questions: questions,
          pricing: pricing,
          currency: pricingDetails.currency,
          total_amount: pricing === "Festpreis" ? pricingDetails.total_amount : null,
          cap_amount: pricing === "Cap" ? pricingDetails.cap_amount : null,
          pricing_details: detailsToStore
        }).eq("id", workPackage.id);
        console.log('UPDATE RESULT - questions array sent:', questions);
        if (error) throw error;
        // Delete old hourly rates and upsert new ones
        await sb.from("work_package_hourly_rates").delete().eq("work_package_id", workPackage.id);
        if (pricing === "Aufwand" || pricing === "Cap") {
          const rates = Object.entries(pricingDetails.hourly_rates)
            .map(([role, rate]) => ({ work_package_id: workPackage.id, role, rate: (rate ?? 0) as number }))
            .filter((r) => r.rate !== null && r.rate > 0);
          if (rates.length) {
            await sb.from("work_package_hourly_rates").insert(rates);
          }
        }
      } else {
        // Final validation before insert
        console.log('FINAL INSERT VALIDATION - Questions to save:', questions);
        console.log('FINAL INSERT VALIDATION - Questions count:', questions.length);
        
        const { data, error } = await sb.from("work_packages").insert({
          title, 
          description, 
          annahme,
          status, 
          deadline, 
          owner_id: ownerId, 
          phase_id: phaseId,
          in_scope: inScope,
          out_of_scope: outOfScope,
          questions: questions,
          pricing: pricing,
          currency: pricingDetails.currency,
          total_amount: pricing === "Festpreis" ? pricingDetails.total_amount : null,
          cap_amount: pricing === "Cap" ? pricingDetails.cap_amount : null,
          pricing_details: detailsToStore
        }).select().single();
        console.log('INSERT RESULT - questions array sent:', questions);
        if (error) throw error;
        // create a starter checklist item to show progress quickly
        await sb.from("activities").insert({ work_package_id: data.id, description: "Erste Aktivität", status: "open" });
        // Insert hourly rates into normalized table
        if (pricing === "Aufwand" || pricing === "Cap") {
          const rates = Object.entries(pricingDetails.hourly_rates)
            .map(([role, rate]) => ({ work_package_id: data.id, role, rate: (rate ?? 0) as number }))
            .filter((r) => r.rate !== null && r.rate > 0);
          if (rates.length) {
            await sb.from("work_package_hourly_rates").insert(rates);
          }
        }
      }
      
      // Clear localStorage backup after successful save
      try {
        localStorage.removeItem('workpackage_questions_backup');
        console.log('Questions backup cleared after successful save');
      } catch (error) {
        console.warn('Failed to clear questions backup:', error);
      }
      
      toast({ 
        title: "Arbeitspaket gespeichert",
        description: `${questions.length} Frage(n) erfolgreich gespeichert`
      });
      onSaved();
    } catch (e: any) {
      toast({ title: "Speichern fehlgeschlagen", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const toggleActivity = async (a: Activity) => {
    const next = a.status === "open" ? "done" : "open";
    setActivities(prev => prev.map(x => x.id === a.id ? { ...x, status: next } : x));
    const { error } = await sb.from("activities").update({ status: next }).eq("id", a.id);
    if (error) toast({ title: "Aktualisierung fehlgeschlagen", description: error.message, variant: "destructive" });
  };

  const addActivity = async () => {
    if (!workPackage?.id || !newActivity.trim()) return;
    const { data, error } = await sb.from("activities").insert({ work_package_id: workPackage.id, description: newActivity.trim(), status: "open" }).select().single();
    if (error) return toast({ title: "Hinzufügen fehlgeschlagen", description: error.message, variant: "destructive" });
    setActivities(prev => [...prev, data]);
    setNewActivity("");
  };

  const addInScopeItem = () => {
    if (!newInScopeItem.trim()) return;
    setInScope(prev => [...prev, newInScopeItem.trim()]);
    setNewInScopeItem("");
  };

  const startEditInScope = (index: number) => {
    setEditingInScope(index);
    setEditInScopeValue(inScope[index]);
  };

  const saveEditInScope = () => {
    if (editingInScope !== null && editInScopeValue.trim()) {
      setInScope(prev => prev.map((item, i) => i === editingInScope ? editInScopeValue.trim() : item));
      setEditingInScope(null);
      setEditInScopeValue("");
    }
  };

  const cancelEditInScope = () => {
    setEditingInScope(null);
    setEditInScopeValue("");
  };

  const deleteInScopeItem = (index: number) => {
    setInScope(prev => prev.filter((_, i) => i !== index));
  };

  const addOutOfScopeItem = () => {
    if (!newOutOfScopeItem.trim()) return;
    setOutOfScope(prev => [...prev, newOutOfScopeItem.trim()]);
    setNewOutOfScopeItem("");
  };

  const startEditOutOfScope = (index: number) => {
    setEditingOutOfScope(index);
    setEditOutOfScopeValue(outOfScope[index]);
  };

  const saveEditOutOfScope = () => {
    if (editingOutOfScope !== null && editOutOfScopeValue.trim()) {
      setOutOfScope(prev => prev.map((item, i) => i === editingOutOfScope ? editOutOfScopeValue.trim() : item));
      setEditingOutOfScope(null);
      setEditOutOfScopeValue("");
    }
  };

  const cancelEditOutOfScope = () => {
    setEditingOutOfScope(null);
    setEditOutOfScopeValue("");
  };

  const deleteOutOfScopeItem = (index: number) => {
    setOutOfScope(prev => prev.filter((_, i) => i !== index));
  };

  // Question type configurations
  const questionTypeConfig = {
    text: { 
      icon: FileText, 
      label: "Text", 
      color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
      placeholder: "Geben Sie Ihre Textfrage ein..."
    },
    checkbox: { 
      icon: CheckSquare, 
      label: "Checkbox", 
      color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      placeholder: "Geben Sie Ihre Ja/Nein-Frage ein..."
    },
    multiple_choice: { 
      icon: List, 
      label: "Multiple Choice", 
      color: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
      placeholder: "Geben Sie Ihre Multiple-Choice-Frage ein..."
    }
  };

  // Questions management functions
  const addMCOption = () => {
    if (!newMCOption.trim()) return;
    setMultipleChoiceOptionsList(prev => [...prev, newMCOption.trim()]);
    setNewMCOption("");
  };

  const removeMCOption = (index: number) => {
    setMultipleChoiceOptionsList(prev => prev.filter((_, i) => i !== index));
  };

  const addQuestion = useCallback(() => {
    if (!newQuestion.trim()) {
      console.warn('Attempted to add empty question');
      return;
    }
    
    let questionText = newQuestion.trim();
    
    if (questionType === "checkbox") {
      questionText = `[CHECKBOX] ${questionText}`;
    } else if (questionType === "multiple_choice") {
      if (multipleChoiceOptionsList.length < 2) {
        toast({ title: "Mindestens 2 Optionen erforderlich", description: "Für Multiple-Choice-Fragen müssen mindestens 2 Optionen angegeben werden.", variant: "destructive" });
        return;
      }
      questionText = `[MULTIPLE_CHOICE] ${questionText} | ${multipleChoiceOptionsList.join(' | ')}`;
    }
    
    console.log('Adding question:', questionText);
    console.log('Current questions before add:', questions);
    
    setQuestions(prev => {
      const newQuestions = [...prev, questionText];
      console.log('New questions array after add:', newQuestions);
      
      // Store in localStorage as backup
      try {
        localStorage.setItem('workpackage_questions_backup', JSON.stringify(newQuestions));
        console.log('Questions backed up to localStorage');
      } catch (error) {
        console.warn('Failed to backup questions to localStorage:', error);
      }
      
      return newQuestions;
    });
    
    setNewQuestion("");
    setMultipleChoiceOptionsList([]);
    setMultipleChoiceOptions("");
    
    toast({
      title: "Frage hinzugefügt",
      description: `Frage "${questionText.substring(0, 50)}${questionText.length > 50 ? '...' : ''}" wurde hinzugefügt.`
    });
  }, [newQuestion, questionType, multipleChoiceOptionsList, questions]);

  const moveQuestion = (index: number, direction: 'up' | 'down') => {
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === questions.length - 1)) return;
    
    const newQuestions = [...questions];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newQuestions[index], newQuestions[targetIndex]] = [newQuestions[targetIndex], newQuestions[index]];
    setQuestions(newQuestions);
  };

  const duplicateQuestion = (index: number) => {
    const questionToDuplicate = questions[index];
    setQuestions(prev => {
      const newQuestions = [...prev];
      newQuestions.splice(index + 1, 0, questionToDuplicate);
      return newQuestions;
    });
  };

  const startEditQuestion = (index: number) => {
    setEditingQuestion(index);
    const question = questions[index];
    if (question.startsWith('[CHECKBOX]')) {
      setEditQuestionValue(question.replace('[CHECKBOX] ', ''));
    } else if (question.startsWith('[MULTIPLE_CHOICE]')) {
      const parts = question.replace('[MULTIPLE_CHOICE] ', '').split(' | ');
      setEditQuestionValue(parts[0]);
    } else {
      setEditQuestionValue(question);
    }
  };

  const saveEditQuestion = () => {
    if (editingQuestion !== null && editQuestionValue.trim()) {
      setQuestions(prev => prev.map((item, i) => i === editingQuestion ? editQuestionValue.trim() : item));
      setEditingQuestion(null);
      setEditQuestionValue("");
    }
  };

  const cancelEditQuestion = () => {
    setEditingQuestion(null);
    setEditQuestionValue("");
  };

  const deleteQuestion = (index: number) => {
    setQuestions(prev => prev.filter((_, i) => i !== index));
  };

  const getQuestionDisplayText = (question: string) => {
    if (question.startsWith('[CHECKBOX]')) {
      return question.replace('[CHECKBOX] ', '');
    } else if (question.startsWith('[MULTIPLE_CHOICE]')) {
      return question.replace('[MULTIPLE_CHOICE] ', '').split(' | ')[0];
    }
    return question;
  };

  const getQuestionType = (question: string) => {
    if (question.startsWith('[CHECKBOX]')) return 'checkbox';
    if (question.startsWith('[MULTIPLE_CHOICE]')) return 'multiple_choice';
    return 'text';
  };

  const ownerName = useMemo(() => profiles.find(p => p.user_id === ownerId)?.display_name || "Unbekannt", [profiles, ownerId]);

  const formatCurrency = (value: number | null) => {
    if (!value) return "";
    return new Intl.NumberFormat('de-DE', {
      minimumIntegerDigits: 1,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
      useGrouping: true
    }).format(value);
  };

  const parseCurrency = (value: string) => {
    if (!value) return null;
    // Handle German number format: thousands separator (.) and decimal separator (,)
    // Remove all non-numeric characters except periods and commas
    let cleaned = value.replace(/[^\d.,]/g, '');
    
    // If there's a comma, it's the decimal separator
    if (cleaned.includes(',')) {
      // Split by comma to separate integer and decimal parts
      const parts = cleaned.split(',');
      if (parts.length === 2) {
        // Remove periods from integer part (thousands separators)
        const integerPart = parts[0].replace(/\./g, '');
        const decimalPart = parts[1];
        cleaned = integerPart + '.' + decimalPart;
      }
    } else {
      // No comma means no decimal part, just remove periods (thousands separators)
      cleaned = cleaned.replace(/\./g, '');
    }
    
    const num = parseFloat(cleaned);
    return isNaN(num) ? null : num;
  };

  const updateHourlyRate = (level: keyof typeof pricingDetails.hourly_rates, value: string) => {
    const numValue = parseCurrency(value);
    setHourlyRatesDisplay(prev => ({
      ...prev,
      [level]: value
    }));
    setPricingDetails(prev => ({
      ...prev,
      hourly_rates: {
        ...prev.hourly_rates,
        [level]: numValue
      }
    }));
  };

  const updateTotalAmount = (value: string) => {
    console.log("updateTotalAmount called with:", value);
    const numValue = parseCurrency(value);
    console.log("parsed number value:", numValue);
    setPricingDetails(prev => {
      const updated = { ...prev, total_amount: numValue };
      console.log("updating pricingDetails.total_amount to:", updated.total_amount);
      return updated;
    });
  };

  const updateCapAmount = (value: string) => {
    const numValue = parseCurrency(value);
    setCapAmountDisplay(value);
    setPricingDetails(prev => ({
      ...prev,
      cap_amount: numValue
    }));
  };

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
  ] as const;

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-[560px] sm:max-w-[560px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="text-legal-gray">{workPackage ? "Arbeitspaket bearbeiten" : "Arbeitspaket anlegen"}</SheetTitle>
        </SheetHeader>

        <div className="py-6 space-y-6">
          <div className="space-y-2">
            <Label>Titel</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="z. B. Legal Due Diligence" />
          </div>

          <div className="space-y-2">
            <Label>Beschreibung</Label>
            <Textarea 
              value={(description || '').replace('Zeitplan und Meilensteine definieren', '').trim()} 
              onChange={(e) => setDescription(e.target.value)} 
              rows={4} 
              placeholder="Bitte ergänzen Sie weitere Informationen" 
            />
          </div>

          <div className="space-y-2">
            <Label>Annahme</Label>
            <Textarea value={annahme || ''} onChange={(e) => setAnnahme(e.target.value)} rows={4} placeholder="Annahmen für dieses Arbeitspaket" />
          </div>

          <div className="space-y-2">
            <Label>In Scope</Label>
            <div className="space-y-2">
              {inScope.map((item, index) => (
                <Card key={index} className="shadow-card">
                  <CardContent className="p-3 flex items-center justify-between">
                    {editingInScope === index ? (
                      <div className="flex-1 flex items-center gap-2">
                        <Input 
                          value={editInScopeValue} 
                          onChange={(e) => setEditInScopeValue(e.target.value)}
                          className="flex-1"
                        />
                        <Button size="sm" onClick={saveEditInScope}>
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={cancelEditInScope}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <>
                        <span className="text-sm text-legal-gray">{item}</span>
                        <div className="flex gap-1">
                          <Button size="sm" variant="outline" onClick={() => startEditInScope(index)}>
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => deleteInScopeItem(index)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              ))}
              <div className="flex gap-2">
                <Input 
                  value={newInScopeItem} 
                  onChange={(e) => setNewInScopeItem(e.target.value)} 
                  placeholder="Neuen Scope-Punkt hinzufügen" 
                />
                <Button onClick={addInScopeItem} disabled={!newInScopeItem.trim()}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Out of Scope</Label>
            <div className="space-y-2">
              {outOfScope.map((item, index) => (
                <Card key={index} className="shadow-card">
                  <CardContent className="p-3 flex items-center justify-between">
                    {editingOutOfScope === index ? (
                      <div className="flex-1 flex items-center gap-2">
                        <Input 
                          value={editOutOfScopeValue} 
                          onChange={(e) => setEditOutOfScopeValue(e.target.value)}
                          className="flex-1"
                        />
                        <Button size="sm" onClick={saveEditOutOfScope}>
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={cancelEditOutOfScope}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <>
                        <span className="text-sm text-legal-gray">{item}</span>
                        <div className="flex gap-1">
                          <Button size="sm" variant="outline" onClick={() => startEditOutOfScope(index)}>
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => deleteOutOfScopeItem(index)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              ))}
              <div className="flex gap-2">
                <Input 
                  value={newOutOfScopeItem} 
                  onChange={(e) => setNewOutOfScopeItem(e.target.value)} 
                  placeholder="Neuen Out-of-Scope-Punkt hinzufügen" 
                />
                <Button onClick={addOutOfScopeItem} disabled={!newOutOfScopeItem.trim()}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Questions</Label>
              {questions.length > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {questions.length} Frage{questions.length !== 1 ? 'n' : ''}
                </Badge>
              )}
            </div>
            <div className="space-y-2">
              {questions.map((question, index) => {
                const type = getQuestionType(question);
                const config = questionTypeConfig[type as keyof typeof questionTypeConfig] || questionTypeConfig.text;
                const IconComponent = config.icon;
                
                return (
                  <Card key={index} className="shadow-card">
                    <CardContent className="p-3">
                      {editingQuestion === index ? (
                        <div className="flex items-center gap-2">
                          <Input 
                            value={editQuestionValue} 
                            onChange={(e) => setEditQuestionValue(e.target.value)}
                            className="flex-1"
                          />
                          <Button size="sm" onClick={saveEditQuestion}>
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={cancelEditQuestion}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <div className="flex-1 flex items-center gap-2">
                            <Badge className={`${config.color} flex items-center gap-1`}>
                              <IconComponent className="h-3 w-3" />
                              <span className="text-xs">{config.label}</span>
                            </Badge>
                            <span className="text-sm text-foreground">{getQuestionDisplayText(question)}</span>
                          </div>
                          <div className="flex gap-1">
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              onClick={() => moveQuestion(index, 'up')}
                              disabled={index === 0}
                              title="Nach oben verschieben"
                            >
                              <ArrowUp className="h-4 w-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              onClick={() => moveQuestion(index, 'down')}
                              disabled={index === questions.length - 1}
                              title="Nach unten verschieben"
                            >
                              <ArrowDown className="h-4 w-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              onClick={() => duplicateQuestion(index)}
                              title="Duplizieren"
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => startEditQuestion(index)}>
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => deleteQuestion(index)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
              
              <Card className="border-2 border-dashed border-muted-foreground/25">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Select value={questionType} onValueChange={(value: "text" | "checkbox" | "multiple_choice") => setQuestionType(value)}>
                      <SelectTrigger className="w-48">
                        <SelectValue>
                          <div className="flex items-center gap-2">
                            {(() => {
                              const config = questionTypeConfig[questionType];
                              const IconComponent = config.icon;
                              return (
                                <>
                                  <IconComponent className="h-4 w-4" />
                                  <span>{config.label}</span>
                                </>
                              );
                            })()}
                          </div>
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(questionTypeConfig).map(([key, config]) => {
                          const IconComponent = config.icon;
                          return (
                            <SelectItem key={key} value={key}>
                              <div className="flex items-center gap-2">
                                <IconComponent className="h-4 w-4" />
                                <span>{config.label}</span>
                              </div>
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                    <Badge className={questionTypeConfig[questionType].color}>
                      Ausgewählt: {questionTypeConfig[questionType].label}
                    </Badge>
                  </div>
                  
                  <div className="flex gap-2">
                    <Input 
                      value={newQuestion} 
                      onChange={(e) => setNewQuestion(e.target.value)} 
                      placeholder={questionTypeConfig[questionType].placeholder}
                      className="flex-1"
                    />
                    <Button 
                      onClick={addQuestion} 
                      disabled={!newQuestion.trim() || (questionType === "multiple_choice" && multipleChoiceOptionsList.length < 2)}
                    >
                      <Plus className="h-4 w-4" />
                      <span className="ml-1">Hinzufügen</span>
                    </Button>
                  </div>
                  
                  {questionType === "multiple_choice" && (
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Antwortoptionen (mindestens 2)</Label>
                      <div className="space-y-2">
                        {multipleChoiceOptionsList.map((option, index) => (
                          <div key={index} className="flex items-center gap-2 p-2 bg-muted rounded-md">
                            <span className="flex-1 text-sm">{option}</span>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              onClick={() => removeMCOption(index)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                        <div className="flex gap-2">
                          <Input
                            value={newMCOption}
                            onChange={(e) => setNewMCOption(e.target.value)}
                            placeholder="Neue Option hinzufügen"
                            className="flex-1"
                          />
                          <Button 
                            size="sm" 
                            onClick={addMCOption} 
                            disabled={!newMCOption.trim()}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      {multipleChoiceOptionsList.length < 2 && (
                        <p className="text-xs text-muted-foreground">
                          Fügen Sie mindestens 2 Optionen hinzu, um die Frage zu erstellen.
                        </p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Pricing</Label>
            <Select value={pricing} onValueChange={setPricing}>
              <SelectTrigger>
                <SelectValue placeholder="Pricing-Modell wählen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Aufwand">Aufwand</SelectItem>
                <SelectItem value="Festpreis">Festpreis</SelectItem>
                <SelectItem value="Cap">Cap</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Dynamic pricing fields */}
          {pricing === "Aufwand" && (
            <div className="space-y-4">
              <Label>Stundensätze</Label>
              <div className="grid grid-cols-1 gap-3">
                {seniorityLevels.map(level => (
                  <div key={level.key} className="flex items-center gap-3">
                    <Label className="w-32 text-sm">{level.label}</Label>
                     <Input
                       type="text"
                       placeholder="0,00"
                       value={hourlyRatesDisplay[level.key] || ""}
                       onChange={(e) => updateHourlyRate(level.key, e.target.value)}
                       onBlur={() => {
                         const formatted = formatCurrency(pricingDetails.hourly_rates[level.key]);
                         setHourlyRatesDisplay(prev => ({ ...prev, [level.key]: formatted }));
                       }}
                       className="w-40"
                     />
                    <span className="text-sm text-muted-foreground">EUR</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {pricing === "Festpreis" && (
            <div className="space-y-2">
              <Label>Gesamtbetrag *</Label>
              <div className="flex items-center gap-3">
                <Input
                  type="text"
                  placeholder="0,00"
                  value={totalAmountDisplay}
                  onChange={(e) => {
                    setTotalAmountDisplay(e.target.value);
                    updateTotalAmount(e.target.value);
                  }}
                  onBlur={() => {
                    const formatted = formatCurrency(pricingDetails.total_amount);
                    setTotalAmountDisplay(formatted);
                  }}
                  className="w-40"
                />
                <span className="text-sm text-muted-foreground">EUR</span>
              </div>
            </div>
          )}

          {pricing === "Cap" && (
            <div className="space-y-4">
              <div className="space-y-4">
                <Label>Stundensätze *</Label>
                <div className="grid grid-cols-1 gap-3">
                  {seniorityLevels.map(level => (
                    <div key={level.key} className="flex items-center gap-3">
                      <Label className="w-32 text-sm">{level.label}</Label>
                       <Input
                         type="text"
                         placeholder="0,00"
                         value={hourlyRatesDisplay[level.key] || ""}
                         onChange={(e) => updateHourlyRate(level.key, e.target.value)}
                         onBlur={() => {
                           const formatted = formatCurrency(pricingDetails.hourly_rates[level.key]);
                           setHourlyRatesDisplay(prev => ({ ...prev, [level.key]: formatted }));
                         }}
                         className="w-40"
                       />
                      <span className="text-sm text-muted-foreground">EUR</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Cap *</Label>
                <div className="flex items-center gap-3">
                   <Input
                     type="text"
                     placeholder="0,00"
                     value={capAmountDisplay}
                     onChange={(e) => updateCapAmount(e.target.value)}
                     onBlur={() => {
                       const formatted = formatCurrency(pricingDetails.cap_amount);
                       setCapAmountDisplay(formatted);
                     }}
                     className="w-40"
                   />
                  <span className="text-sm text-muted-foreground">EUR</span>
                </div>
              </div>
            </div>
          )}

        </div>

        <SheetFooter className="flex-col gap-2">
          {questions.length > 0 && (
            <div className="text-sm text-muted-foreground text-center">
              {questions.length} Frage(n) werden gespeichert
            </div>
          )}
          <div className="flex gap-2 w-full">
            <Button variant="outline" onClick={onClose}>Abbrechen</Button>
            <Button onClick={save} disabled={saving || !title.trim()}>
              {saving ? 'Speichern…' : `Speichern${questions.length > 0 ? ` (${questions.length} Fragen)` : ''}`}
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
