import { useState } from "react";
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
import { Euro, CheckCircle, Clock, HelpCircle } from "lucide-react";
import { formatGermanCurrency, parseGermanCurrency } from '@/utils/currencyUtils';

interface WorkPackage {
  id: string;
  title: string;
  description: string;
  annahme?: string;
  pricing: string;
  pricing_type: string;
  pricing_details: any;
  total_amount: number;
  cap_amount: number;
  in_scope: string[];
  out_of_scope: string[];
  questions?: string[];
  external_comments: string;
  deadline: string;
  phase: {
    id: string;
    name: string;
  };
}

interface ExternalSubmission {
  id: string;
  work_package_id: string;
  pricing_data: any;
  question_answers: any;
  status: string;
  submitted_at: string;
}

interface ExternalWorkPackageDrawerProps {
  open: boolean;
  onClose: () => void;
  workPackage: WorkPackage | null;
  submission: ExternalSubmission | null;
  onPricingChange: (workPackageId: string, data: Record<string, any>) => void;
  onSave: (workPackageId: string, isFinal: boolean) => void;
  saving: boolean;
}

export function ExternalWorkPackageDrawer({ 
  open, 
  onClose, 
  workPackage, 
  submission, 
  onPricingChange, 
  onSave, 
  saving 
}: ExternalWorkPackageDrawerProps) {
  const { toast } = useToast();
  const [editingFields, setEditingFields] = useState<Record<string, string>>({});
  const [focusedField, setFocusedField] = useState<string | null>(null);

  if (!workPackage) return null;

  const currentStatus = submission?.status || 'open';
  const isOpen = currentStatus === 'open';
  const isDraft = currentStatus === 'draft';
  const isFinal = currentStatus === 'final';
  const isEditable = !isFinal;
  const pricingData = submission?.pricing_data || {};

  // Using shared currency utilities from @/utils/currencyUtils

  const handleCurrencyChange = (field: string, value: string) => {
    const numericValue = parseGermanCurrency(value);
    onPricingChange(workPackage.id, { [field]: numericValue?.toString() || '' });
  };

  const handleCurrencyFocus = (field: string) => {
    setFocusedField(field);
    // Set raw numeric value for editing, empty if no value exists
    const currentValue = pricingData[field] || '';
    setEditingFields(prev => ({ ...prev, [field]: currentValue }));
  };

  const handleCurrencyBlur = (field: string) => {
    setFocusedField(null);
    // Apply formatting and save the value
    const rawValue = editingFields[field] || '';
    if (rawValue === '') {
      // Keep field empty if user left it empty
      onPricingChange(workPackage.id, { [field]: '' });
    } else {
      const numericValue = parseFloat(rawValue) || 0;
      onPricingChange(workPackage.id, { [field]: numericValue.toString() });
    }
    // Clear the editing state
    setEditingFields(prev => {
      const newState = { ...prev };
      delete newState[field];
      return newState;
    });
  };

  const handleCurrencyInputChange = (field: string, value: string) => {
    // Only allow numbers, commas, and periods during editing
    const cleanValue = value.replace(/[^\d,.-]/g, '');
    setEditingFields(prev => ({ ...prev, [field]: cleanValue }));
  };

  const getCurrencyDisplayValue = (field: string): string => {
    if (focusedField === field) {
      // If we're focused but editingFields is empty, use the raw numeric value
      if (editingFields[field] !== undefined && editingFields[field] !== '') {
        return editingFields[field];
      }
      // Fallback to raw numeric value for smooth transition to edit mode
      const value = pricingData[field];
      return value ? value.toString() : '';
    }
    
    // Return formatted value when not editing
    const value = pricingData[field];
    if (!value || value === '') return '';
    const numericValue = parseFloat(value) || 0;
    return formatGermanCurrency(numericValue);
  };

  const handleQuestionChange = (questionKey: string, value: any) => {
    onPricingChange(workPackage.id, { [questionKey]: value });
  };

  // Exact seniority levels from original mandate board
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
    switch (workPackage.pricing_type) {
      case 'aufwand':
        return (
          <div className="space-y-4">
            <h4 className="font-medium">Hourly Rates</h4>
            {seniorityLevels.map((level) => (
              <div key={level.key} className="flex items-center space-x-2">
                <Label className="w-32">{level.label}:</Label>
                <Input
                  type="text"
                  placeholder="0,00"
                  value={getCurrencyDisplayValue(`rate_${level.key}`)}
                  onChange={(e) => handleCurrencyInputChange(`rate_${level.key}`, e.target.value)}
                  onFocus={() => handleCurrencyFocus(`rate_${level.key}`)}
                  onBlur={() => handleCurrencyBlur(`rate_${level.key}`)}
                  disabled={!isEditable}
                />
                <Euro className="w-4 h-4" />
              </div>
            ))}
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
                  disabled={!isEditable}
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
                    value={pricingData[`hours_${level.key}`] || ''}
                    onChange={(e) => onPricingChange(workPackage.id, { [`hours_${level.key}`]: e.target.value })}
                    disabled={!isEditable}
                  />
                  <span className="text-sm text-muted-foreground">hrs @</span>
                  <Input
                    type="text"
                    placeholder="0,00"
                    value={getCurrencyDisplayValue(`rate_${level.key}`)}
                    onChange={(e) => handleCurrencyInputChange(`rate_${level.key}`, e.target.value)}
                    onFocus={() => handleCurrencyFocus(`rate_${level.key}`)}
                    onBlur={() => handleCurrencyBlur(`rate_${level.key}`)}
                    disabled={!isEditable}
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
                  disabled={!isEditable}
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

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-[800px] sm:max-w-[800px] z-50 bg-background border-border" side="right">
        <SheetHeader>
          <SheetTitle className="text-legal-gray">{workPackage.title}</SheetTitle>
          <div className="flex items-center gap-2">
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
            <Badge variant="secondary" className="w-fit">
              {workPackage.pricing_type === 'aufwand' ? 'Hourly Rates' : 
               workPackage.pricing_type === 'festpreis' ? 'Fixed Price' : 'Capped Amount'}
            </Badge>
          </div>
        </SheetHeader>

        <div className="py-6 space-y-6 overflow-y-auto max-h-[calc(100vh-200px)]">
          {/* Read-only fields */}
          <div className="space-y-4">
            <div>
              <Label className="text-sm font-medium text-legal-gray">Beschreibung</Label>
              <div className="mt-1 p-3 bg-muted/30 rounded-md border min-h-[60px]">
                <p className="text-sm text-muted-foreground">
                  {(workPackage.description || '').replace('Zeitplan und Meilensteine definieren', '').trim() || '-'}
                </p>
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium text-legal-gray">Annahme</Label>
              <div className="mt-1 p-3 bg-muted/30 rounded-md border min-h-[60px]">
                <p className="text-sm text-muted-foreground">
                  {workPackage.annahme || '-'}
                </p>
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium text-legal-gray">In Scope</Label>
              <div className="mt-1 p-3 bg-muted/30 rounded-md border min-h-[60px]">
                {workPackage.in_scope && workPackage.in_scope.length > 0 ? (
                  <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                    {workPackage.in_scope.map((item: string, idx: number) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-sm text-muted-foreground">-</span>
                )}
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium text-legal-gray">Out of Scope</Label>
              <div className="mt-1 p-3 bg-muted/30 rounded-md border min-h-[60px]">
                {workPackage.out_of_scope && workPackage.out_of_scope.length > 0 ? (
                  <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                    {workPackage.out_of_scope.map((item: string, idx: number) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-sm text-muted-foreground">-</span>
                )}
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium text-legal-gray">Pricing Model (View Only)</Label>
              <div className="mt-1">
                <Select value={workPackage.pricing_type} disabled>
                  <SelectTrigger className="bg-muted/30">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="aufwand">Aufwand</SelectItem>
                    <SelectItem value="festpreis">Festpreis</SelectItem>
                    <SelectItem value="cap">Cap</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Questions section */}
          {workPackage.questions && workPackage.questions.length > 0 && (
            <div className="border-t pt-6">
              <h3 className="text-lg font-medium text-legal-gray mb-4 flex items-center gap-2">
                <HelpCircle className="w-5 h-5" />
                Questions
              </h3>
              <div className="space-y-4">
                {workPackage.questions.map((question, index) => {
                  const questionKey = `question_${index}`;
                  
                  if (question.startsWith('[CHECKBOX]')) {
                    const questionText = question.replace('[CHECKBOX] ', '');
                    return (
                      <div key={index} className="space-y-2">
                        <Label className="text-sm font-medium">{questionText}</Label>
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={questionKey}
                            checked={submission?.question_answers?.[questionKey] === "true" || submission?.question_answers?.[questionKey] === true}
                            onCheckedChange={(checked) => {
                              handleQuestionChange(questionKey, checked);
                            }}
                            disabled={!isEditable}
                          />
                          <Label htmlFor={questionKey} className="text-sm">Yes</Label>
                        </div>
                      </div>
                    );
                  } else if (question.startsWith('[MULTIPLE_CHOICE]')) {
                    const parts = question.replace('[MULTIPLE_CHOICE] ', '').split(' | ');
                    const questionText = parts[0];
                    const options = parts.slice(1);
                    return (
                      <div key={index} className="space-y-2">
                        <Label className="text-sm font-medium">{questionText}</Label>
                        <RadioGroup
                          value={submission?.question_answers?.[questionKey] || ''}
                          onValueChange={(value) => handleQuestionChange(questionKey, value)}
                          disabled={!isEditable}
                        >
                          {options.map((option, optIndex) => (
                            <div key={optIndex} className="flex items-center space-x-2">
                              <RadioGroupItem value={option} id={`${questionKey}_${optIndex}`} />
                              <Label htmlFor={`${questionKey}_${optIndex}`} className="text-sm">{option}</Label>
                            </div>
                          ))}
                        </RadioGroup>
                      </div>
                    );
                  } else {
                    // Text question
                    return (
                      <div key={index} className="space-y-2">
                        <Label className="text-sm font-medium">{question}</Label>
                        <Textarea
                          placeholder="Your answer..."
                          value={submission?.question_answers?.[questionKey] || ""}
                          onChange={(e) => {
                            handleQuestionChange(questionKey, e.target.value);
                          }}
                          disabled={!isEditable}
                          rows={3}
                        />
                      </div>
                    );
                  }
                })}
              </div>
            </div>
          )}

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
              onChange={(value) => onPricingChange(workPackage.id, { 'comments': value })}
              disabled={!isEditable}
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
          
          {isEditable && (
            <>
              <Button
                variant="outline"
                onClick={() => onSave(workPackage.id, false)}
                disabled={saving}
              >
                Save as Draft
              </Button>
              <Button
                onClick={() => onSave(workPackage.id, true)}
                disabled={saving}
                className="bg-green-600 hover:bg-green-700"
              >
                Mark as Final
              </Button>
            </>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}