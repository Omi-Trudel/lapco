/**
 * Enhanced WorkPackage State Hook with Real-time Updates and Conflict Detection
 * Phase 2: Provides isolated state management with real-time capabilities
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { StandardWorkPackage } from '@/types/workpackage';
import { EnhancedMandateWorkPackageService, SaveResult } from '@/services/enhancedMandateWorkPackageService';
import { ErrorHandler } from '@/utils/errorHandler';
import { toast } from '@/hooks/use-toast';

export interface EnhancedWorkPackageState {
  workPackage: StandardWorkPackage | null;
  isLoading: boolean;
  hasChanges: boolean;
  lastSavedVersion: number | null;
  conflictDetected: boolean;
}

export function useEnhancedWorkPackageState(
  mandateId?: string,
  initialWorkPackage?: StandardWorkPackage | null
) {
  const [state, setState] = useState<EnhancedWorkPackageState>({
    workPackage: initialWorkPackage || null,
    isLoading: false,
    hasChanges: false,
    lastSavedVersion: null,
    conflictDetected: false
  });

  const [realtimeEnabled, setRealtimeEnabled] = useState(false);
  const originalDataRef = useRef<StandardWorkPackage | null>(initialWorkPackage || null);

  // Initialize real-time updates if mandate ID is provided
  useEffect(() => {
    if (mandateId && !realtimeEnabled) {
      EnhancedMandateWorkPackageService.initializeRealtime(
        mandateId,
        (updatedWorkPackage: StandardWorkPackage) => {
          // Only update if this is the same work package
          if (state.workPackage && updatedWorkPackage.id === state.workPackage.id) {
            setState(prev => ({
              ...prev,
              workPackage: updatedWorkPackage,
              conflictDetected: true // Mark as potentially conflicted
            }));

            toast({
              title: "Echtzeit-Update",
              description: `Arbeitspaket "${updatedWorkPackage.title}" wurde von einem anderen Benutzer aktualisiert.`,
              variant: "default"
            });
          }
        }
      );
      setRealtimeEnabled(true);
    }

    return () => {
      if (realtimeEnabled) {
        EnhancedMandateWorkPackageService.cleanup();
        setRealtimeEnabled(false);
      }
    };
  }, [mandateId, realtimeEnabled, state.workPackage]);

  const updateWorkPackage = useCallback((updates: Partial<StandardWorkPackage>) => {
    setState(prev => {
      if (!prev.workPackage) return prev;
      
      const updated = { ...prev.workPackage, ...updates };
      
      // Check if this creates real changes
      const hasRealChanges = JSON.stringify(updated) !== JSON.stringify(originalDataRef.current);
      
      return {
        ...prev,
        workPackage: updated,
        hasChanges: hasRealChanges,
        conflictDetected: false // Reset conflict flag on user changes
      };
    });
  }, []);

  const updateScope = useCallback((type: 'in_scope' | 'out_of_scope', items: string[]) => {
    updateWorkPackage({ [type]: [...items] }); // Clone array to prevent shared references
  }, [updateWorkPackage]);

  const updateQuestions = useCallback((questions: string[]) => {
    updateWorkPackage({ questions: [...questions] }); // Clone array
  }, [updateWorkPackage]);

  const updatePricing = useCallback((pricing: Partial<StandardWorkPackage['pricing_details']>) => {
    setState(prev => {
      if (!prev.workPackage) return prev;
      
      const updated = {
        ...prev.workPackage,
        pricing_details: {
          ...prev.workPackage.pricing_details,
          ...pricing
        }
      };

      const hasRealChanges = JSON.stringify(updated) !== JSON.stringify(originalDataRef.current);
      
      return {
        ...prev,
        workPackage: updated,
        hasChanges: hasRealChanges
      };
    });
  }, []);

  const saveWorkPackage = useCallback(async (): Promise<SaveResult | null> => {
    if (!state.workPackage || !mandateId) {
      return null;
    }

    setState(prev => ({ ...prev, isLoading: true }));

    try {
      const result = await EnhancedMandateWorkPackageService.saveWorkPackageWithConflictDetection(
        mandateId,
        state.workPackage,
        state.lastSavedVersion || undefined
      );

      if (result.success && result.workPackage) {
        // Update state with saved data
        setState(prev => ({
          ...prev,
          workPackage: result.workPackage!,
          isLoading: false,
          hasChanges: false,
          lastSavedVersion: Date.now(),
          conflictDetected: false
        }));

        // Update original data reference
        originalDataRef.current = result.workPackage;

        return result;
      } else if (result.conflict) {
        // Handle conflict
        setState(prev => ({
          ...prev,
          isLoading: false,
          conflictDetected: true
        }));

        toast({
          title: "Konflikt erkannt",
          description: result.conflict.message || "Das Arbeitspaket wurde von einem anderen Benutzer geändert.",
          variant: "destructive"
        });

        return result;
      } else {
        // Handle other errors
        setState(prev => ({ ...prev, isLoading: false }));
        
        toast({
          title: "Speicherfehler",
          description: result.error || "Das Arbeitspaket konnte nicht gespeichert werden.",
          variant: "destructive"
        });

        return result;
      }
    } catch (error) {
      setState(prev => ({ ...prev, isLoading: false }));
      
      ErrorHandler.handle(error, {
        title: "Unerwarteter Fehler",
        description: "Beim Speichern ist ein unerwarteter Fehler aufgetreten."
      });

      return {
        success: false,
        error: error instanceof Error ? error.message : String(error)
      };
    }
  }, [state.workPackage, state.lastSavedVersion, mandateId]);

  const resetWorkPackage = useCallback((newWorkPackage?: StandardWorkPackage | null) => {
    const workPackage = newWorkPackage || null;
    setState({
      workPackage,
      isLoading: false,
      hasChanges: false,
      lastSavedVersion: null,
      conflictDetected: false
    });
    originalDataRef.current = workPackage;
  }, []);

  const resolveConflict = useCallback((resolution: 'keep_local' | 'accept_remote') => {
    setState(prev => {
      if (resolution === 'accept_remote') {
        // Accept the remote version, reset local changes
        originalDataRef.current = prev.workPackage;
        return {
          ...prev,
          hasChanges: false,
          conflictDetected: false
        };
      } else {
        // Keep local version, mark as having changes to force save
        return {
          ...prev,
          hasChanges: true,
          conflictDetected: false
        };
      }
    });
  }, []);

  const discardChanges = useCallback(() => {
    if (originalDataRef.current) {
      setState(prev => ({
        ...prev,
        workPackage: originalDataRef.current,
        hasChanges: false,
        conflictDetected: false
      }));
    }
  }, []);

  return {
    // State
    ...state,
    
    // Actions
    updateWorkPackage,
    updateScope,
    updateQuestions,
    updatePricing,
    saveWorkPackage,
    resetWorkPackage,
    resolveConflict,
    discardChanges,
    
    // Utilities
    canSave: !state.isLoading && state.hasChanges && !state.conflictDetected,
    isRealTimeEnabled: realtimeEnabled
  };
}
