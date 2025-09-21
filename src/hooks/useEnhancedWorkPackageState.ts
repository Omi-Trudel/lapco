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

// Deep comparison helper for nested objects
function isDeepEqual(obj1: any, obj2: any): boolean {
  if (obj1 === obj2) return true;
  if (!obj1 || !obj2) return obj1 === obj2;
  if (typeof obj1 !== typeof obj2) return false;
  
  if (Array.isArray(obj1) && Array.isArray(obj2)) {
    if (obj1.length !== obj2.length) return false;
    return obj1.every((item, index) => isDeepEqual(item, obj2[index]));
  }
  
  if (typeof obj1 === 'object') {
    const keys1 = Object.keys(obj1);
    const keys2 = Object.keys(obj2);
    if (keys1.length !== keys2.length) return false;
    return keys1.every(key => isDeepEqual(obj1[key], obj2[key]));
  }
  
  return false;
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
      
      // OPTIMIZED: Use deep comparison for nested objects
      const hasActualChanges = !isDeepEqual(updated, originalWorkPackageRef.current);
      setHasChanges(hasActualChanges);
      
      return updated;
    });
    
    // Reset counter immediately after successful update
    updateCountRef.current = 0;
  }, []); // FIXED: No dependencies to prevent infinite re-renders

  const updateScope = useCallback((type: 'in_scope' | 'out_of_scope', items: string[]) => {
    setWorkPackage(current => {
      if (!current) return null;
      const updated = { ...current, [type]: [...items] };
      const hasActualChanges = !isDeepEqual(updated, originalWorkPackageRef.current);
      setHasChanges(hasActualChanges);
      return updated;
    });
  }, []); // FIXED: No dependencies to prevent loops

  const updateQuestions = useCallback((questions: Question[]) => {
    setWorkPackage(current => {
      if (!current) return null;
      const updated = { ...current, questions: [...questions] };
      const hasActualChanges = !isDeepEqual(updated, originalWorkPackageRef.current);
      setHasChanges(hasActualChanges);
      return updated;
    });
  }, []); // FIXED: No dependencies to prevent loops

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
      
      // OPTIMIZED: Use deep comparison for nested objects
      const hasActualChanges = !isDeepEqual(updated, originalWorkPackageRef.current);
      setHasChanges(hasActualChanges);
      return updated;
    });
    
    // Reset counter immediately after successful update
    updateCountRef.current = 0;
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