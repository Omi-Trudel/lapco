/**
 * Enhanced Question Editor Component
 * Supports Text, Checkbox, and Multiple Choice questions
 * Reusable for templates, RFPs, and proposal submissions
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Plus, Trash2, GripVertical, Upload } from "lucide-react";
import { Question } from "@/types/workpackage";
import { QuestionTypeValidator } from "@/utils/questionTypeValidator";
import { QuestionDocumentUpload } from "./QuestionDocumentUpload";

interface EnhancedQuestionEditorProps {
  questions: Question[];
  onQuestionsChange: (questions: Question[]) => void;
  mode?: 'edit' | 'answer' | 'view';
  answers?: Record<string, any>;
  onAnswerChange?: (questionId: string, answer: any) => void;
  disabled?: boolean;
  rfpInvitationId?: string;
  workPackageId?: string;
}

export function EnhancedQuestionEditor({
  questions,
  onQuestionsChange,
  mode = 'edit',
  answers = {},
  onAnswerChange,
  disabled = false,
  rfpInvitationId,
  workPackageId
}: EnhancedQuestionEditorProps) {
  const { t } = useTranslation('mandates');
  
  // Validate and fix questions on component load with change detection
  const validatedQuestions = React.useMemo(() => {
    const fixed = QuestionTypeValidator.fixQuestions(questions);
    
    if (QuestionTypeValidator.detectQuestionCorruption(questions)) {
      console.warn('🔍 [EnhancedQuestionEditor] Detected corrupted questions, auto-fixing...');
    }
    
    const hasChanges = JSON.stringify(questions) !== JSON.stringify(fixed);
    if (hasChanges && fixed.length > 0) {
      console.log('🔍 [EnhancedQuestionEditor] Auto-correcting question data');
      setTimeout(() => onQuestionsChange(fixed), 0);
    }
    
    return fixed;
  }, [questions, onQuestionsChange]);

  console.log('🔍 [EnhancedQuestionEditor] Component rendered with:', {
    questionsCount: questions.length,
    validatedQuestionsCount: validatedQuestions.length,
    mode,
    disabled,
    hasAnswers: Object.keys(answers).length > 0,
    questionsData: validatedQuestions
  });
  
  const [newQuestionType, setNewQuestionType] = useState<'text' | 'checkbox' | 'multiple_choice' | null>(null);
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newQuestionOptions, setNewQuestionOptions] = useState<string[]>(['']);

  const addQuestion = () => {
    if (!newQuestionText.trim() || !newQuestionType) return;
    
    const newQuestion: Question = {
      id: `q_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      text: newQuestionText.trim(),
      type: newQuestionType,
      required: false,
      ...(newQuestionType === 'multiple_choice' && { options: newQuestionOptions.filter(opt => opt.trim()) })
    };
    
    const validatedQuestion = QuestionTypeValidator.fixQuestion(newQuestion);
    
    console.log('🔍 [EnhancedQuestionEditor.addQuestion] Adding new question:', {
      original: newQuestion,
      validated: validatedQuestion
    });
    
    onQuestionsChange([...validatedQuestions, validatedQuestion]);
    
    setNewQuestionText('');
    setNewQuestionType(null);
    setNewQuestionOptions(['']);
  };

  const cancelNewQuestion = () => {
    setNewQuestionText('');
    setNewQuestionType(null);
    setNewQuestionOptions(['']);
  };

  const addNewOption = () => {
    setNewQuestionOptions([...newQuestionOptions, '']);
  };

  const updateNewOption = (index: number, value: string) => {
    const updated = [...newQuestionOptions];
    updated[index] = value;
    setNewQuestionOptions(updated);
  };

  const removeNewOption = (index: number) => {
    if (newQuestionOptions.length > 1) {
      setNewQuestionOptions(newQuestionOptions.filter((_, i) => i !== index));
    }
  };

  const updateQuestion = (questionId: string, field: keyof Question, value: any) => {
    const updatedQuestions = validatedQuestions.map(q => {
      if (q.id === questionId) {
        const updated = { ...q, [field]: value };
        return QuestionTypeValidator.fixQuestion(updated);
      }
      return q;
    });
    
    console.log('🔍 [EnhancedQuestionEditor.updateQuestion] Updated question:', {
      questionId, field, value, updatedCount: updatedQuestions.length
    });
    
    onQuestionsChange(updatedQuestions);
  };

  const removeQuestion = (questionId: string) => {
    onQuestionsChange(validatedQuestions.filter(q => q.id !== questionId));
  };

  const addOption = (questionId: string) => {
    const question = validatedQuestions.find(q => q.id === questionId);
    if (question) {
      const newOptions = [...(question.options || []), ''];
      updateQuestion(questionId, 'options', newOptions);
    }
  };

  const updateOption = (questionId: string, optionIndex: number, value: string) => {
    const question = validatedQuestions.find(q => q.id === questionId);
    if (question) {
      const newOptions = [...(question.options || [])];
      newOptions[optionIndex] = value;
      updateQuestion(questionId, 'options', newOptions);
    }
  };

  const removeOption = (questionId: string, optionIndex: number) => {
    const question = validatedQuestions.find(q => q.id === questionId);
    if (question) {
      const newOptions = (question.options || []).filter((_, i) => i !== optionIndex);
      updateQuestion(questionId, 'options', newOptions);
    }
  };

  const handleAnswerChange = (questionId: string, answer: any) => {
    console.log('🔍 [EnhancedQuestionEditor.handleAnswerChange] Answer changed:', {
      questionId, answer, type: typeof answer, hasCallback: !!onAnswerChange
    });
    
    if (onAnswerChange) {
      onAnswerChange(questionId, answer);
    }
  };

  const renderQuestion = (question: Question, index: number) => {
    if (mode === 'answer' || mode === 'view') {
      return renderAnswerMode(question, index);
    }
    return renderEditMode(question, index);
  };

  const renderEditMode = (question: Question, index: number) => {
    console.log('🔍 [EnhancedQuestionEditor.renderEditMode] Rendering question in edit mode:', {
      questionId: question.id, questionType: question.type, hasOptions: !!question.options,
      optionsCount: question.options?.length, disabled, mode
    });
    
    return (
    <Card key={question.id} className="p-4 border">
      <div className="space-y-3">
        <div className="flex gap-2 items-start">
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <GripVertical className="h-4 w-4 text-muted-foreground" />
              <Label className="text-sm font-medium">{t('questionEditor.questionN', { n: index + 1 })}</Label>
            </div>
            <Textarea
              placeholder={t('questionEditor.enterQuestion')}
              value={question.text}
              onChange={(e) => updateQuestion(question.id, 'text', e.target.value)}
              disabled={disabled}
              rows={2}
              className="resize-none"
            />
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => removeQuestion(question.id)}
            disabled={disabled || questions.length === 1}
            className="text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Label className="text-xs">{t('questionEditor.type')}</Label>
            <Select
              value={question.type}
              onValueChange={(value: "text" | "checkbox" | "multiple_choice") => {
                console.log('🔍 [EnhancedQuestionEditor] Type change:', { questionId: question.id, from: question.type, to: value });
                if (value === 'multiple_choice' && (!question.options || question.options.length === 0)) {
                  const updatedQuestion = { ...question, type: value, options: ['Option 1', 'Option 2'] };
                  const validated = QuestionTypeValidator.fixQuestion(updatedQuestion);
                  const updatedQuestions = validatedQuestions.map(q => q.id === question.id ? validated : q);
                  onQuestionsChange(updatedQuestions);
                } else {
                  updateQuestion(question.id, 'type', value);
                }
              }}
              disabled={disabled}
            >
              <SelectTrigger className="w-36">
                <SelectValue placeholder={t('questionEditor.selectType')} />
              </SelectTrigger>
              <SelectContent className="bg-background border border-border shadow-lg z-50">
                <SelectItem value="text">{t('questionEditor.freeText')}</SelectItem>
                <SelectItem value="checkbox">{t('questionEditor.checkbox')}</SelectItem>
                <SelectItem value="multiple_choice">{t('questionEditor.multipleChoice')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex items-center space-x-2">
            <Switch
              checked={question.required || false}
              onCheckedChange={(checked) => updateQuestion(question.id, 'required', checked)}
              disabled={disabled}
            />
            <Label className="text-xs">{t('questionEditor.required')}</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id={`doc_upload_${question.id}`}
              checked={question.document_upload_enabled || false}
              onCheckedChange={(checked) => updateQuestion(question.id, 'document_upload_enabled', !!checked)}
              disabled={disabled}
            />
            <Label htmlFor={`doc_upload_${question.id}`} className="text-xs flex items-center gap-1">
              <Upload className="h-3 w-3" />
              {t('questionEditor.enableDocUpload')}
            </Label>
          </div>
        </div>

        {question.type === 'multiple_choice' && (
          <div className="space-y-2">
            <Label className="text-sm font-medium">{t('questionEditor.answerOptions')}</Label>
            {(question.options || []).map((option, optionIndex) => (
              <div key={optionIndex} className="flex gap-2">
                <Input
                  value={option}
                  onChange={(e) => updateOption(question.id, optionIndex, e.target.value)}
                  placeholder={`Option ${optionIndex + 1}`}
                  disabled={disabled}
                  className="flex-1"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeOption(question.id, optionIndex)}
                  disabled={disabled || (question.options?.length || 0) <= 1}
                  className="text-destructive"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            ))}
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                console.log('🔍 [EnhancedQuestionEditor] Add Option button clicked:', {
                  questionId: question.id, currentOptions: question.options, disabled
                });
                addOption(question.id);
              }}
              disabled={disabled}
              className="w-full"
            >
              <Plus className="h-3 w-3 mr-1" />
              {t('questionEditor.addOption')}
            </Button>
          </div>
        )}
      </div>
    </Card>
    );
  };

  const renderAnswerMode = (question: Question, index: number) => (
    <div key={question.id} className="space-y-2">
      <Label className="text-sm font-medium">
        {question.text}
        {question.required && <span className="text-destructive ml-1">*</span>}
      </Label>
      
      {question.type === 'text' && (
        <Textarea
          placeholder={t('questionEditor.yourAnswer')}
          value={answers[question.id] || ""}
          onChange={(e) => handleAnswerChange(question.id, e.target.value)}
          disabled={disabled || mode === 'view'}
          rows={3}
          data-testid={`question-${question.id}`}
          data-field-name={question.id}
          data-field-type="text"
        />
      )}
      
      {question.type === 'checkbox' && (
        <div className="flex items-center space-x-2">
          <Checkbox
            id={question.id}
            checked={answers[question.id] === true || answers[question.id] === "true"}
            onCheckedChange={(checked) => handleAnswerChange(question.id, checked)}
            disabled={disabled || mode === 'view'}
            data-testid={`question-${question.id}`}
            data-field-name={question.id}
            data-field-type="checkbox"
          />
          <Label htmlFor={question.id} className="text-sm">{t('questionEditor.yes')}</Label>
        </div>
      )}
      
      {question.type === 'multiple_choice' && (
        <RadioGroup
          value={answers[question.id] || ''}
          onValueChange={(value) => handleAnswerChange(question.id, value)}
          disabled={disabled || mode === 'view'}
          data-testid={`question-${question.id}`}
          data-field-name={question.id}
          data-field-type="radio"
        >
          {(question.options || []).map((option, optionIndex) => (
            <div key={optionIndex} className="flex items-center space-x-2">
              <RadioGroupItem value={option} id={`${question.id}_${optionIndex}`} />
              <Label htmlFor={`${question.id}_${optionIndex}`} className="text-sm">{option}</Label>
            </div>
          ))}
        </RadioGroup>
      )}

      {question.document_upload_enabled && rfpInvitationId && workPackageId && (
        <QuestionDocumentUpload
          questionId={question.id}
          workPackageId={workPackageId}
          rfpInvitationId={rfpInvitationId}
          mode={mode as 'answer' | 'view'}
          disabled={disabled || mode === 'view'}
        />
      )}
    </div>
  );

  const questionTypeLabel = (type: string) => {
    switch (type) {
      case 'text': return t('questionEditor.freeText');
      case 'checkbox': return t('questionEditor.checkbox');
      case 'multiple_choice': return t('questionEditor.multipleChoice');
      default: return type;
    }
  };

  return (
    <div className="space-y-4">
      {validatedQuestions.map((question, index) => renderQuestion(question, index))}
      
      {mode === 'edit' && !disabled && (
        <Card className="border-dashed">
          <CardContent className="pt-6">
            {!newQuestionType ? (
              <div className="space-y-3">
                <Label className="text-sm font-medium">{t('questionEditor.addQuestionPrompt')}</Label>
                <div className="grid grid-cols-1 gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setNewQuestionType('text')}
                    className="justify-start"
                  >
                    <div className="text-left">
                      <div className="font-medium">{t('questionEditor.freeText')}</div>
                      <div className="text-xs text-muted-foreground">{t('questionEditor.freeTextDesc')}</div>
                    </div>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setNewQuestionType('checkbox')}
                    className="justify-start"
                  >
                    <div className="text-left">
                      <div className="font-medium">{t('questionEditor.checkbox')}</div>
                      <div className="text-xs text-muted-foreground">{t('questionEditor.checkboxDesc')}</div>
                    </div>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setNewQuestionType('multiple_choice')}
                    className="justify-start"
                  >
                    <div className="text-left">
                      <div className="font-medium">{t('questionEditor.multipleChoice')}</div>
                      <div className="text-xs text-muted-foreground">{t('questionEditor.multipleChoiceDesc')}</div>
                    </div>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Label className="text-sm font-medium">
                    {t('questionEditor.newQuestion', { type: questionTypeLabel(newQuestionType) })}
                  </Label>
                </div>
                
                <div className="space-y-3">
                  <Textarea
                    placeholder={t('questionEditor.enterQuestion')}
                    value={newQuestionText}
                    onChange={(e) => setNewQuestionText(e.target.value)}
                    rows={2}
                    className="resize-none"
                  />
                  
                  {newQuestionType === 'multiple_choice' && (
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">{t('questionEditor.answerOptions')}</Label>
                      {newQuestionOptions.map((option, index) => (
                        <div key={index} className="flex gap-2">
                          <Input
                            value={option}
                            onChange={(e) => updateNewOption(index, e.target.value)}
                            placeholder={`Option ${index + 1}`}
                            className="flex-1"
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeNewOption(index)}
                            disabled={newQuestionOptions.length <= 1}
                            className="text-destructive"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={addNewOption}
                        className="w-full"
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        {t('questionEditor.addOption')}
                      </Button>
                    </div>
                  )}
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    onClick={cancelNewQuestion}
                    className="flex-1"
                  >
                    {t('questionEditor.cancelBtn')}
                  </Button>
                  <Button 
                    onClick={addQuestion}
                    disabled={!newQuestionText.trim() || (newQuestionType === 'multiple_choice' && !newQuestionOptions.some(opt => opt.trim()))}
                    className="flex-1"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    {t('questionEditor.addQuestion')}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
