/**
 * Hook for managing question state persistence with enhanced validation
 */

import { useState, useEffect, useCallback } from 'react';
import { Question } from '@/types/workpackage';
import { QuestionTypeValidator } from '@/utils/questionTypeValidator';

interface UseQuestionStatePersistenceOptions {
  onPersist?: (questions: Question[]) => Promise<void>;
  autoSave?: boolean;
  autoSaveDelay?: number;
}

export function useQuestionStatePersistence(
  initialQuestions: Question[] = [],
  options: UseQuestionStatePersistenceOptions = {}
) {
  const { onPersist, autoSave = false, autoSaveDelay = 2000 } = options;
  
  const [questions, setQuestions] = useState<Question[]>(() => 
    QuestionTypeValidator.fixQuestions(initialQuestions)
  );
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  // Update questions when external data changes
  useEffect(() => {
    const validated = QuestionTypeValidator.fixQuestions(initialQuestions);
    const hasChanges = JSON.stringify(validated) !== JSON.stringify(questions);
    
    if (hasChanges) {
      console.log('🔍 [useQuestionStatePersistence] External data changed, updating questions');
      setQuestions(validated);
      setIsDirty(false);
    }
  }, [initialQuestions]);

  // Auto-save functionality
  useEffect(() => {
    if (!autoSave || !isDirty || !onPersist) return;

    const timer = setTimeout(async () => {
      try {
        setIsSaving(true);
        await onPersist(questions);
        setIsDirty(false);
        setLastSaved(new Date());
        console.log('🔍 [useQuestionStatePersistence] Auto-saved questions');
      } catch (error) {
        console.error('🔍 [useQuestionStatePersistence] Auto-save failed:', error);
      } finally {
        setIsSaving(false);
      }
    }, autoSaveDelay);

    return () => clearTimeout(timer);
  }, [questions, isDirty, autoSave, autoSaveDelay, onPersist]);

  const updateQuestions = useCallback((newQuestions: Question[]) => {
    const validated = QuestionTypeValidator.fixQuestions(newQuestions);
    
    console.log('🔍 [useQuestionStatePersistence] Updating questions:', {
      originalCount: newQuestions.length,
      validatedCount: validated.length,
      typeDistribution: validated.reduce((acc, q) => {
        acc[q.type] = (acc[q.type] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
      detailedQuestions: validated.map(q => ({
        id: q.id,
        type: q.type,
        text: q.text.substring(0, 50) + '...',
        hasOptions: !!q.options,
        optionsCount: q.options?.length
      }))
    });

    setQuestions(validated);
    setIsDirty(true);
  }, []);

  const saveQuestions = useCallback(async () => {
    if (!onPersist || !isDirty) return;

    try {
      setIsSaving(true);
      await onPersist(questions);
      setIsDirty(false);
      setLastSaved(new Date());
      console.log('🔍 [useQuestionStatePersistence] Manual save completed');
    } catch (error) {
      console.error('🔍 [useQuestionStatePersistence] Manual save failed:', error);
      throw error;
    } finally {
      setIsSaving(false);
    }
  }, [questions, isDirty, onPersist]);

  const resetQuestions = useCallback(() => {
    const validated = QuestionTypeValidator.fixQuestions(initialQuestions);
    setQuestions(validated);
    setIsDirty(false);
  }, [initialQuestions]);

  return {
    questions,
    updateQuestions,
    saveQuestions,
    resetQuestions,
    isDirty,
    isSaving,
    lastSaved
  };
}