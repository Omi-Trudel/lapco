/**
 * Custom hook for WorkPackage state management
 * Extracts complex state logic from components to reduce complexity
 */

import { useState, useCallback } from 'react';
import { StandardWorkPackage, Question } from '@/types/workpackage';
import { WorkPackageService } from '@/services/workPackageService';

export function useWorkPackageState(initialWorkPackage?: StandardWorkPackage | null) {
  const [workPackage, setWorkPackage] = useState<StandardWorkPackage | null>(
    initialWorkPackage ? WorkPackageService.normalizeWorkPackage(initialWorkPackage) : null
  );

  const updateWorkPackage = useCallback((updates: Partial<StandardWorkPackage>) => {
    setWorkPackage(current => {
      if (!current) return null;
      
      const updated = { ...current, ...updates };
      return WorkPackageService.normalizeWorkPackage(updated);
    });
  }, []);

  const updateScope = useCallback((type: 'in_scope' | 'out_of_scope', items: string[]) => {
    // DEBUG: Log scope updates in the hook
    console.log('🔍 [useWorkPackageState.updateScope] Updating scope:', {
      type,
      items,
      items_length: items?.length,
      current_workpackage_id: workPackage?.id,
      timestamp: new Date().toISOString()
    });
    
    updateWorkPackage({ [type]: Array.from([...items]) }); // Double-clone to ensure fresh arrays
  }, [updateWorkPackage]); // FIXED: Removed workPackage?.id to prevent stale closures

  const updateQuestions = useCallback((questions: Question[]) => {
    // DEBUG: Log question updates in the hook
    console.log('🔍 [useWorkPackageState.updateQuestions] Updating questions:', {
      questions,
      questions_length: questions?.length,
      current_workpackage_id: workPackage?.id,
      timestamp: new Date().toISOString()
    });
    
    updateWorkPackage({ questions: Array.from([...questions]) }); // Double-clone to ensure fresh arrays
  }, [updateWorkPackage]); // FIXED: Removed workPackage?.id to prevent stale closures

  const updatePricing = useCallback((pricing: Partial<StandardWorkPackage['pricing_details']>) => {
    setWorkPackage(current => {
      if (!current) return null;
      
      return {
        ...current,
        pricing_details: {
          ...current.pricing_details,
          ...pricing
        }
      };
    });
  }, []);

  const resetWorkPackage = useCallback((newWorkPackage?: StandardWorkPackage | null) => {
    setWorkPackage(
      newWorkPackage ? WorkPackageService.normalizeWorkPackage(newWorkPackage) : null
    );
  }, []);

  return {
    workPackage,
    updateWorkPackage,
    updateScope,
    updateQuestions,
    updatePricing,
    resetWorkPackage
  };
}