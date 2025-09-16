/**
 * Enhanced Work Package State Management Hook
 * Replaces useWorkPackageState with full feature set including activities, enhanced questions, etc.
 */

import { useState, useCallback, useEffect } from 'react';
import { StandardWorkPackage, Activity } from '@/types/workpackage';
import { WorkPackageService } from '@/services/workPackageService';

interface EnhancedWorkPackageState {
  workPackage: StandardWorkPackage | null;
  isLoading: boolean;
  hasChanges: boolean;
  canSave: boolean;
}

export function useEnhancedWorkPackageState(initialWorkPackage?: StandardWorkPackage | null) {
  const [workPackage, setWorkPackage] = useState<StandardWorkPackage | null>(
    initialWorkPackage ? WorkPackageService.normalizeWorkPackage(initialWorkPackage) : null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [originalWorkPackage, setOriginalWorkPackage] = useState<StandardWorkPackage | null>(null);

  // Initialize state when workPackage changes
  useEffect(() => {
    if (initialWorkPackage) {
      const normalized = WorkPackageService.normalizeWorkPackage(initialWorkPackage);
      setWorkPackage(normalized);
      setOriginalWorkPackage(normalized);
      setHasChanges(false);
    }
  }, [initialWorkPackage]);

  const updateWorkPackage = useCallback((updates: Partial<StandardWorkPackage>) => {
    setWorkPackage(current => {
      if (!current) return null;
      
      const updated = { ...current, ...updates };
      const normalized = WorkPackageService.normalizeWorkPackage(updated);
      
      // Check if there are actual changes
      setHasChanges(JSON.stringify(normalized) !== JSON.stringify(originalWorkPackage));
      
      return normalized;
    });
  }, [originalWorkPackage]);

  const updateScope = useCallback((type: 'in_scope' | 'out_of_scope', items: string[]) => {
    console.log('🔍 [useEnhancedWorkPackageState.updateScope] Updating scope:', {
      type,
      items,
      items_length: items?.length,
      current_workpackage_id: workPackage?.id,
      timestamp: new Date().toISOString()
    });
    
    updateWorkPackage({ [type]: [...items] }); // Ensure fresh array
  }, [updateWorkPackage]);

  const updateQuestions = useCallback((questions: string[]) => {
    console.log('🔍 [useEnhancedWorkPackageState.updateQuestions] Updating questions:', {
      questions,
      questions_length: questions?.length,
      current_workpackage_id: workPackage?.id,
      timestamp: new Date().toISOString()
    });
    
    updateWorkPackage({ questions: [...questions] }); // Ensure fresh array
  }, [updateWorkPackage]);

  const updatePricing = useCallback((pricing: Partial<StandardWorkPackage['pricing_details']>) => {
    console.log('🔍 [useEnhancedWorkPackageState.updatePricing] Updating pricing:', {
      pricing,
      current_workpackage_id: workPackage?.id,
      timestamp: new Date().toISOString()
    });
    
    setWorkPackage(current => {
      if (!current) return null;
      
      const updated = {
        ...current,
        pricing_details: {
          ...current.pricing_details,
          ...pricing
        }
      };
      
      // CRITICAL FIX: Normalize the updated work package like other update functions
      const normalized = WorkPackageService.normalizeWorkPackage(updated);
      
      setHasChanges(JSON.stringify(normalized) !== JSON.stringify(originalWorkPackage));
      
      console.log('🔍 [useEnhancedWorkPackageState.updatePricing] Updated and normalized:', {
        originalHourlyRates: current.pricing_details?.hourly_rates,
        updatedHourlyRates: normalized.pricing_details?.hourly_rates,
        hasChanges: JSON.stringify(normalized) !== JSON.stringify(originalWorkPackage)
      });
      
      return normalized;
    });
  }, [originalWorkPackage, workPackage?.id]);

  const resetWorkPackage = useCallback((newWorkPackage?: StandardWorkPackage | null) => {
    const normalized = newWorkPackage ? WorkPackageService.normalizeWorkPackage(newWorkPackage) : null;
    setWorkPackage(normalized);
    setOriginalWorkPackage(normalized);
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