/**
 * Enhanced Work Package State Management Hook
 * Replaces useWorkPackageState with full feature set including activities, enhanced questions, etc.
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { StandardWorkPackage, Activity, Question } from '@/types/workpackage';
import { WorkPackageService } from '@/services/workPackageService';

interface EnhancedWorkPackageState {
  workPackage: StandardWorkPackage | null;
  isLoading: boolean;
  hasChanges: boolean;
  canSave: boolean;
}

// Simple comparison helper for object changes
function hasObjectChanged(current: any, original: any): boolean {
  return JSON.stringify(current) !== JSON.stringify(original);
}

export function useEnhancedWorkPackageState(initialWorkPackage?: StandardWorkPackage | null) {
  const [workPackage, setWorkPackage] = useState<StandardWorkPackage | null>(initialWorkPackage || null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  
  // KEEP: Use useRef instead of state to prevent re-renders
  const originalWorkPackageRef = useRef<StandardWorkPackage | null>(initialWorkPackage || null);

  const updateWorkPackage = useCallback((updates: Partial<StandardWorkPackage>) => {
    setWorkPackage(current => {
      if (!current) return null;
      const updated = { ...current, ...updates };
      const hasActualChanges = hasObjectChanged(updated, originalWorkPackageRef.current);
      setHasChanges(hasActualChanges);
      return updated;
    });
  }, [setWorkPackage, setHasChanges]);

  const updateScope = useCallback((type: 'in_scope' | 'out_of_scope', items: string[]) => {
    setWorkPackage(current => {
      if (!current) return null;
      const updated = { ...current, [type]: [...items] };
      const hasActualChanges = hasObjectChanged(updated, originalWorkPackageRef.current);
      setHasChanges(hasActualChanges);
      return updated;
    });
  }, [setWorkPackage, setHasChanges]);

  const updateQuestions = useCallback((questions: Question[]) => {
    setWorkPackage(current => {
      if (!current) return null;
      const updated = { ...current, questions: [...questions] };
      const hasActualChanges = hasObjectChanged(updated, originalWorkPackageRef.current);
      setHasChanges(hasActualChanges);
      return updated;
    });
  }, [setWorkPackage, setHasChanges]);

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
      const hasActualChanges = hasObjectChanged(updated, originalWorkPackageRef.current);
      setHasChanges(hasActualChanges);
      return updated;
    });
  }, [setWorkPackage, setHasChanges]);

  const resetWorkPackage = useCallback((newWorkPackage?: StandardWorkPackage | null) => {
    setWorkPackage(newWorkPackage || null);
    originalWorkPackageRef.current = newWorkPackage || null;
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