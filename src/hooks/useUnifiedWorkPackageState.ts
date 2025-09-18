/**
 * Unified Work Package State Hook - Phase 1 Implementation
 * 
 * This hook replaces the existing useWorkPackageState and useEnhancedWorkPackageState
 * with a unified interface that prevents race conditions and provides better error handling.
 * 
 * BACKWARD COMPATIBILITY: All existing APIs are preserved
 */

import { useState, useCallback, useEffect } from 'react';
import { StandardWorkPackage, Question } from '@/types/workpackage';
import { UnifiedWorkPackageService, WorkPackageContext } from '@/services/unified/UnifiedWorkPackageService';

export interface UnifiedWorkPackageState {
  workPackage: StandardWorkPackage | null;
  isLoading: boolean;
  hasChanges: boolean;
  canSave: boolean;
  error: string | null;
  conflicts: string[];
}

export interface UnifiedWorkPackageOperationParams {
  context: WorkPackageContext;
  contextId: string;
  additionalParams?: any;
}

export function useUnifiedWorkPackageState(
  initialWorkPackage?: StandardWorkPackage | null,
  operationParams?: UnifiedWorkPackageOperationParams
) {
  const [workPackage, setWorkPackage] = useState<StandardWorkPackage | null>(initialWorkPackage || null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [conflicts, setConflicts] = useState<string[]>([]);
  const [originalWorkPackage, setOriginalWorkPackage] = useState<StandardWorkPackage | null>(null);

  // Initialize state when workPackage changes
  useEffect(() => {
    if (initialWorkPackage) {
      const normalized = normalizeForState(initialWorkPackage);
      setWorkPackage(normalized);
      setOriginalWorkPackage(normalized);
      setHasChanges(false);
      setError(null);
      setConflicts([]);
    }
  }, [initialWorkPackage]);

  /**
   * Update work package with change detection and race condition prevention
   */
  const updateWorkPackage = useCallback((updates: Partial<StandardWorkPackage>) => {
    console.log('🔗 [UNIFIED_STATE] Updating work package:', { updates });

    setWorkPackage(current => {
      if (!current) return null;
      
      const updated = { 
        ...current, 
        ...updates,
        // Ensure arrays are properly cloned to prevent shared references
        in_scope: updates.in_scope ? [...updates.in_scope] : [...current.in_scope],
        out_of_scope: updates.out_of_scope ? [...updates.out_of_scope] : [...current.out_of_scope],
        questions: updates.questions ? 
          updates.questions.map(q => ({ ...q, options: q.options ? [...q.options] : undefined })) : 
          current.questions.map(q => ({ ...q, options: q.options ? [...q.options] : undefined }))
      };
      
      // Check if there are actual changes (deep comparison for key fields)
      const hasActualChanges = originalWorkPackage ? 
        JSON.stringify(updated) !== JSON.stringify(originalWorkPackage) : true;
      
      setHasChanges(hasActualChanges);
      
      return updated;
    });
  }, [originalWorkPackage]);

  /**
   * Update scope with array cloning to prevent shared references
   */
  const updateScope = useCallback((type: 'in_scope' | 'out_of_scope', items: string[]) => {
    console.log('🔗 [UNIFIED_STATE] Updating scope:', { type, items, itemsLength: items?.length });
    
    // Ensure we're working with a fresh array
    const freshItems = Array.from(new Set([...items])); // Remove duplicates and clone
    updateWorkPackage({ [type]: freshItems });
  }, [updateWorkPackage]);

  /**
   * Update questions with proper cloning and validation
   */
  const updateQuestions = useCallback((questions: Question[]) => {
    console.log('🔗 [UNIFIED_STATE] Updating questions:', { 
      questions, 
      questionsLength: questions?.length,
      questionTypes: questions?.reduce((acc, q) => {
        acc[q.type] = (acc[q.type] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    });
    
    // Deep clone questions to prevent shared references
    const clonedQuestions = questions.map(q => ({
      ...q,
      options: q.options ? [...q.options] : undefined
    }));
    
    updateWorkPackage({ questions: clonedQuestions });
  }, [updateWorkPackage]);

  /**
   * Update pricing with nested object handling
   */
  const updatePricing = useCallback((pricing: Partial<StandardWorkPackage['pricing_details']>) => {
    setWorkPackage(current => {
      if (!current) return null;
      
      const updated = {
        ...current,
        pricing_details: {
          ...current.pricing_details,
          ...pricing
        }
      };
      
      const hasActualChanges = originalWorkPackage ?
        JSON.stringify(updated) !== JSON.stringify(originalWorkPackage) : true;
      
      setHasChanges(hasActualChanges);
      return updated;
    });
  }, [originalWorkPackage]);

  /**
   * Save work package using unified service with race condition prevention
   */
  const saveWorkPackage = useCallback(async (): Promise<{ success: boolean; error?: string }> => {
    if (!workPackage || !operationParams) {
      const error = 'Cannot save: no work package or operation parameters';
      setError(error);
      return { success: false, error };
    }

    setIsLoading(true);
    setError(null);
    setConflicts([]);

    try {
      console.log('🔗 [UNIFIED_STATE] Saving work package:', { 
        workPackageId: workPackage.id,
        context: operationParams.context,
        contextId: operationParams.contextId
      });

      const result = await UnifiedWorkPackageService.saveWorkPackage(
        operationParams.context,
        operationParams.contextId,
        workPackage,
        operationParams.additionalParams
      );

      if (result.success) {
        setOriginalWorkPackage({ ...workPackage });
        setHasChanges(false);
        console.log('🔗 [UNIFIED_STATE] Successfully saved work package');
      } else {
        setError(result.error || 'Save failed');
        if (result.conflicts) {
          setConflicts(result.conflicts);
        }
      }

      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setError(errorMessage);
      console.error('🔗 [UNIFIED_STATE] Error saving work package:', error);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  }, [workPackage, operationParams]);

  /**
   * Reset work package to original or new state
   */
  const resetWorkPackage = useCallback((newWorkPackage?: StandardWorkPackage | null) => {
    const targetWP = newWorkPackage ? normalizeForState(newWorkPackage) : null;
    setWorkPackage(targetWP);
    setOriginalWorkPackage(targetWP);
    setHasChanges(false);
    setError(null);
    setConflicts([]);
  }, []);

  /**
   * Clear errors and conflicts
   */
  const clearErrors = useCallback(() => {
    setError(null);
    setConflicts([]);
  }, []);

  // Computed properties
  const canSave = Boolean(workPackage && hasChanges && !isLoading && operationParams);

  return {
    // State
    workPackage,
    isLoading,
    hasChanges,
    canSave,
    error,
    conflicts,

    // Actions
    updateWorkPackage,
    updateScope,
    updateQuestions,
    updatePricing,
    saveWorkPackage,
    resetWorkPackage,
    clearErrors,

    // For debugging
    originalWorkPackage
  };
}

/**
 * Normalize work package for state management (prevent shared references)
 */
function normalizeForState(wp: StandardWorkPackage): StandardWorkPackage {
  return {
    ...wp,
    in_scope: [...wp.in_scope],
    out_of_scope: [...wp.out_of_scope],
    questions: wp.questions.map(q => ({
      ...q,
      options: q.options ? [...q.options] : undefined
    })),
    pricing_details: { ...wp.pricing_details }
  };
}

/**
 * Backward compatibility hook - provides the old useWorkPackageState interface
 */
export function useWorkPackageState(initialWorkPackage?: StandardWorkPackage | null) {
  const unifiedState = useUnifiedWorkPackageState(initialWorkPackage);
  
  // Return only the methods that existed in the original hook
  return {
    workPackage: unifiedState.workPackage,
    updateWorkPackage: unifiedState.updateWorkPackage,
    updateScope: unifiedState.updateScope,
    updateQuestions: unifiedState.updateQuestions,
    updatePricing: unifiedState.updatePricing,
    resetWorkPackage: unifiedState.resetWorkPackage
  };
}

/**
 * Backward compatibility hook - provides the old useEnhancedWorkPackageState interface
 */
export function useEnhancedWorkPackageState(initialWorkPackage?: StandardWorkPackage | null) {
  const unifiedState = useUnifiedWorkPackageState(initialWorkPackage);
  
  // Return the enhanced interface
  return {
    workPackage: unifiedState.workPackage,
    isLoading: unifiedState.isLoading,
    hasChanges: unifiedState.hasChanges,
    canSave: unifiedState.canSave,
    updateWorkPackage: unifiedState.updateWorkPackage,
    updateScope: unifiedState.updateScope,
    updateQuestions: unifiedState.updateQuestions,
    updatePricing: unifiedState.updatePricing,
    resetWorkPackage: unifiedState.resetWorkPackage,
    setIsLoading: () => {}, // Deprecated - handled internally now
  };
}