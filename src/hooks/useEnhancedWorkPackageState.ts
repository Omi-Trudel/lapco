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

// Shallow comparison helper to avoid expensive JSON.stringify
function isShallowEqual(obj1: any, obj2: any): boolean {
  if (!obj1 || !obj2) return obj1 === obj2;
  
  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);
  
  if (keys1.length !== keys2.length) return false;
  
  for (const key of keys1) {
    if (obj1[key] !== obj2[key]) return false;
  }
  
  return true;
}

export function useEnhancedWorkPackageState(initialWorkPackage?: StandardWorkPackage | null) {
  const [workPackage, setWorkPackage] = useState<StandardWorkPackage | null>(initialWorkPackage || null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  
  // CRITICAL FIX: Use useRef instead of state to prevent re-renders
  const originalWorkPackageRef = useRef<StandardWorkPackage | null>(initialWorkPackage || null);
  
  // Circuit breaker to prevent infinite loops
  const updateCountRef = useRef(0);

  const updateWorkPackage = useCallback((updates: Partial<StandardWorkPackage>) => {
    // Circuit breaker: prevent infinite loops
    updateCountRef.current++;
    if (updateCountRef.current > 100) {
      console.error('❌ [CIRCUIT_BREAKER] Too many updates, preventing infinite loop');
      return;
    }
    
    setWorkPackage(current => {
      if (!current) return null;
      
      const updated = { ...current, ...updates };
      
      // OPTIMIZED: Use shallow comparison instead of JSON.stringify
      const hasActualChanges = !isShallowEqual(updated, originalWorkPackageRef.current);
      setHasChanges(hasActualChanges);
      
      return updated;
    });
    
    // Reset counter after successful update
    setTimeout(() => { updateCountRef.current = 0; }, 100);
  }, []); // FIXED: No dependencies to prevent infinite re-renders

  const updateScope = useCallback((type: 'in_scope' | 'out_of_scope', items: string[]) => {
    updateWorkPackage({ [type]: [...items] });
  }, [updateWorkPackage]);

  const updateQuestions = useCallback((questions: Question[]) => {
    updateWorkPackage({ questions: [...questions] });
  }, [updateWorkPackage]);

  const updatePricing = useCallback((pricing: Partial<StandardWorkPackage['pricing_details']>) => {
    // Circuit breaker
    updateCountRef.current++;
    if (updateCountRef.current > 100) {
      console.error('❌ [CIRCUIT_BREAKER] Too many pricing updates, preventing infinite loop');
      return;
    }
    
    setWorkPackage(current => {
      if (!current) return null;
      
      const updated = {
        ...current,
        pricing_details: {
          ...current.pricing_details,
          ...pricing
        }
      };
      
      // OPTIMIZED: Use shallow comparison instead of JSON.stringify
      const hasActualChanges = !isShallowEqual(updated, originalWorkPackageRef.current);
      setHasChanges(hasActualChanges);
      return updated;
    });
    
    // Reset counter after successful update
    setTimeout(() => { updateCountRef.current = 0; }, 100);
  }, []); // FIXED: No dependencies to prevent infinite re-renders

  const resetWorkPackage = useCallback((newWorkPackage?: StandardWorkPackage | null) => {
    setWorkPackage(newWorkPackage || null);
    originalWorkPackageRef.current = newWorkPackage || null; // FIXED: Update ref instead of state
    setHasChanges(false);
    updateCountRef.current = 0; // Reset circuit breaker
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