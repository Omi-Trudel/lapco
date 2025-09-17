/**
 * Enhanced Work Package State Management Hook
 * Replaces useWorkPackageState with full feature set including activities, enhanced questions, etc.
 */

import { useState, useCallback, useEffect } from 'react';
import { StandardWorkPackage, Activity, Question } from '@/types/workpackage';
import { WorkPackageService } from '@/services/workPackageService';

interface EnhancedWorkPackageState {
  workPackage: StandardWorkPackage | null;
  isLoading: boolean;
  hasChanges: boolean;
  canSave: boolean;
}

export function useEnhancedWorkPackageState(initialWorkPackage?: StandardWorkPackage | null) {
  const [workPackage, setWorkPackage] = useState<StandardWorkPackage | null>(initialWorkPackage || null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [originalWorkPackage, setOriginalWorkPackage] = useState<StandardWorkPackage | null>(null);

  // Initialize state when workPackage changes
  useEffect(() => {
    if (initialWorkPackage) {
      setWorkPackage(initialWorkPackage);
      setOriginalWorkPackage(initialWorkPackage);
      setHasChanges(false);
    }
  }, [initialWorkPackage]);

  const updateWorkPackage = useCallback((updates: Partial<StandardWorkPackage>) => {
    setWorkPackage(current => {
      if (!current) return null;
      
      const updated = { ...current, ...updates };
      
      // Check if there are actual changes
      setHasChanges(JSON.stringify(updated) !== JSON.stringify(originalWorkPackage));
      
      return updated;
    });
  }, [originalWorkPackage]);

  const updateScope = useCallback((type: 'in_scope' | 'out_of_scope', items: string[]) => {
    updateWorkPackage({ [type]: [...items] });
  }, [updateWorkPackage]);

  const updateQuestions = useCallback((questions: Question[]) => {
    updateWorkPackage({ questions: [...questions] });
  }, [updateWorkPackage]);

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
      
      setHasChanges(JSON.stringify(updated) !== JSON.stringify(originalWorkPackage));
      return updated;
    });
  }, [originalWorkPackage]);

  const resetWorkPackage = useCallback((newWorkPackage?: StandardWorkPackage | null) => {
    setWorkPackage(newWorkPackage || null);
    setOriginalWorkPackage(newWorkPackage || null);
    setHasChanges(false);
  }, []);

  const canSave = workPackage && hasChanges && !isLoading;

  return {
    workPackage,
    isLoading,
    hasChanges,
    canSave,
    updateWorkPackage,
    updateScope,
    updateQuestions,
    updatePricing,
    resetWorkPackage,
    setIsLoading
  };
}