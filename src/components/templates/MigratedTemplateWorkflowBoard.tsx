/**
 * Phase 4: Migrated Template Workflow Board
 * Updated to use unified components and consolidated service layer
 */

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Save, Edit2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useToast } from "@/hooks/use-toast";

// Use unified components
import { UnifiedBoardLayout } from "@/components/shared/UnifiedBoardLayout";
import { UnifiedWorkPackageCard } from "@/components/shared/UnifiedWorkPackageCard";
import { UniversalWorkPackageDrawer } from "@/components/shared/UniversalWorkPackageDrawer";

// Use enhanced services
import { ConsolidatedWorkPackageService, ConsolidatedTemplateService } from "@/services/unified";
import { EnhancedMandateWorkPackageService } from "@/services/enhancedMandateWorkPackageService";
import { useEnhancedWorkPackageState } from "@/hooks/useEnhancedWorkPackageState";
import { ConflictResolutionDialog } from "@/components/shared/ConflictResolutionDialog";

// Use unified types
import { StandardWorkPackage, StandardBucket, TemplateData } from "@/types/workpackage";
import { generateTimesheetCode } from '@/utils/timesheetCodeGenerator';

interface MigratedTemplateWorkflowBoardProps {
  templateId: string;
  templateData?: TemplateData;
  mandateId?: string; // Add mandateId for individual work package storage
  onSave: (data: TemplateData) => void;
  readOnly?: boolean;
  externalMode?: boolean;
  externalSubmissions?: Record<string, any>;
  onExternalSubmissionSave?: (workPackageId: string, submissionData: any, isFinal?: boolean) => Promise<void>;
  onWorkPackageEdit?: (workPackage: StandardWorkPackage) => void;
  rfpInvitationId?: string;
  externalUserId?: string;
}

const defaultBucketColors = [
  "bg-blue-100 border-blue-200",
  "bg-green-100 border-green-200", 
  "bg-yellow-100 border-yellow-200",
  "bg-purple-100 border-purple-200",
  "bg-pink-100 border-pink-200",
  "bg-indigo-100 border-indigo-200"
];

/**
 * Enriches work packages with dynamically calculated timesheet codes
 */
const enrichWorkPackagesWithTimesheetCodes = (
  workPackages: StandardWorkPackage[],
  buckets: StandardBucket[]
): StandardWorkPackage[] => {
  return workPackages.map(wp => {
    // Only calculate for hourly-billed work packages
    if (wp.pricing_type === 'aufwand') {
      const timesheetCode = generateTimesheetCode(wp.id, buckets, workPackages);
      return {
        ...wp,
        timesheet_code: timesheetCode
      };
    }
    return wp;
  });
};

export function MigratedTemplateWorkflowBoard({
  templateId,
  templateData,
  mandateId,
  onSave,
  readOnly = false,
  externalMode = false,
  externalSubmissions = {},
  onExternalSubmissionSave,
  onWorkPackageEdit,
  rfpInvitationId,
  externalUserId
}: MigratedTemplateWorkflowBoardProps) {
  const { toast: showToast } = useToast();

  // Initialize with unified types
  const [buckets, setBuckets] = useState<StandardBucket[]>(() => {
    if (templateData?.buckets?.length) {
      return templateData.buckets;
    }
    return [{
      id: `bucket-${Date.now()}`,
      title: "Phase 1",
      position: 0,
      color: defaultBucketColors[0]
    }];
  });

  const [workPackages, setWorkPackages] = useState<StandardWorkPackage[]>([]);

  // Synchronize buckets with templateData to prevent race conditions
  useEffect(() => {
    if (templateData?.buckets?.length) {
      console.log('🔍 [TIMESHEET] Updating buckets from templateData:', templateData.buckets.length, 'buckets');
      setBuckets(templateData.buckets);
    }
  }, [templateData?.buckets]);

  // Enhanced loading with migration support
  useEffect(() => {
    const loadWorkPackages = async () => {
      // Wait for buckets to be initialized before enriching work packages
      if (buckets.length === 0) {
        console.log('🔍 [TIMESHEET] Waiting for buckets to be initialized');
        return;
      }

      if (mandateId) {
        // Use enhanced service with automatic migration
        const loadedWorkPackages = await EnhancedMandateWorkPackageService.loadWorkPackages(mandateId);
        // Enrich with timesheet codes
        const enrichedWorkPackages = enrichWorkPackagesWithTimesheetCodes(loadedWorkPackages, buckets);
        console.log('🔍 [TIMESHEET] Enriched work packages:', enrichedWorkPackages.map(wp => ({
          id: wp.id,
          title: wp.title,
          pricing_type: wp.pricing_type,
          timesheet_code: wp.timesheet_code
        })));
        setWorkPackages(enrichedWorkPackages);
      } else if (templateData?.workPackages?.length) {
        // Fallback to template data with proper array cloning
        const normalizedWPs = templateData.workPackages.map(wp => ({
          ...wp,
          // Ensure unified type compliance
          status: (wp.status || 'open') as 'open' | 'in_progress' | 'done',
          pricing_type: (wp.pricing_type || 'aufwand') as 'aufwand' | 'festpreis' | 'cap' | 'monthly_retainer',
          in_scope: [...(wp.in_scope || [])], // Clone arrays to prevent shared references
          out_of_scope: [...(wp.out_of_scope || [])],
          questions: [...(wp.questions || [])],
          currency: wp.currency || 'EUR',
          pricing_details: {
            currency: wp.pricing_details?.currency || 'EUR',
            hourly_rates: wp.pricing_details?.hourly_rates || {},
            total_amount: wp.pricing_details?.total_amount || null,
            cap_amount: wp.pricing_details?.cap_amount || null
          }
        }));
        // Enrich with timesheet codes
        const enrichedWorkPackages = enrichWorkPackagesWithTimesheetCodes(normalizedWPs, buckets);
        setWorkPackages(enrichedWorkPackages);
      } else {
        // Default work package with fresh arrays
        const defaultBucketId = `bucket-${Date.now()}`;
        const defaultWPs = [{
          id: `wp-${Date.now()}`,
          title: "Neues Arbeitspaket",
          description: "Beschreibung des Arbeitspakets",
          bucket_id: defaultBucketId,
          position: 0,
          status: "open" as const,
          pricing_type: "aufwand" as const,
          currency: "EUR",
          in_scope: Array.from([]), // Create fresh array instances
          out_of_scope: Array.from([]),
          questions: [],
          assumptions: "",
          pricing_details: {
            currency: 'EUR',
            hourly_rates: {},
            total_amount: null,
            cap_amount: null,
          }
        }];
        // Enrich with timesheet codes
        const enrichedWorkPackages = enrichWorkPackagesWithTimesheetCodes(defaultWPs, buckets);
        setWorkPackages(enrichedWorkPackages);
      }
    };

    loadWorkPackages();
  }, [mandateId, templateData, buckets.length]);

  const [hasChanges, setHasChanges] = useState(false);
  const [editingWorkPackage, setEditingWorkPackage] = useState<StandardWorkPackage | null>(null);
  const [isWorkPackageDrawerOpen, setIsWorkPackageDrawerOpen] = useState(false);
  const [editingBucket, setEditingBucket] = useState<StandardBucket | null>(null);
  const [isBucketDialogOpen, setIsBucketDialogOpen] = useState(false);
  
  // Enhanced state for conflict resolution
  const [showConflictDialog, setShowConflictDialog] = useState(false);
  const [conflictInfo, setConflictInfo] = useState<any>(null);

  // Track changes
  useEffect(() => {
    setHasChanges(true);
  }, [buckets, workPackages]);

  // Recalculate timesheet codes when buckets change
  useEffect(() => {
    setWorkPackages(prev => enrichWorkPackagesWithTimesheetCodes(prev, buckets));
  }, [buckets.length]);

  const handleWorkPackageUpdate = (updatedWorkPackage: StandardWorkPackage) => {
    setWorkPackages(prev => prev.map(wp => 
      wp.id === updatedWorkPackage.id ? updatedWorkPackage : wp
    ));
    setHasChanges(true);
  };

  const handleWorkPackageMove = (workPackageId: string, newBucketId: string, newPosition: number) => {
    setWorkPackages(prev => prev.map(wp => 
      wp.id === workPackageId 
        ? { ...wp, bucket_id: newBucketId, position: newPosition }
        : wp
    ));
    setHasChanges(true);
  };

  const handleWorkPackageEdit = (workPackage: StandardWorkPackage) => {
    // In external mode, delegate to parent's onWorkPackageEdit
    if (externalMode && onWorkPackageEdit) {
      console.log('🔍 [MigratedTemplateWorkflowBoard] Delegating to parent onWorkPackageEdit:', {
        workPackageId: workPackage.id,
        hasParentCallback: !!onWorkPackageEdit,
        externalMode
      });
      onWorkPackageEdit(workPackage);
      return;
    }
    
    // Default internal handling
    setEditingWorkPackage(workPackage);
    setIsWorkPackageDrawerOpen(true);
  };

  const handleWorkPackageDrawerSave = async (updatedData: any) => {
    if (!editingWorkPackage) return;

    // DEBUG: Log what the handler receives
    console.log('🔍 [MigratedTemplateWorkflowBoard.handleWorkPackageDrawerSave] Received data:', {
      id: updatedData.id,
      title: updatedData.title,
      in_scope: updatedData.in_scope,
      out_of_scope: updatedData.out_of_scope,
      questions: updatedData.questions,
      in_scope_length: updatedData.in_scope?.length,
      out_of_scope_length: updatedData.out_of_scope?.length,
      questions_length: updatedData.questions?.length,
      editingWorkPackage_id: editingWorkPackage.id,
      mandateId,
      externalMode,
      timestamp: new Date().toISOString()
    });

    try {
      if (externalMode && onExternalSubmissionSave) {
        // External mode: save submission data
        const submissionData = {
          pricing_data: {
            ...updatedData.pricing_details?.hourly_rates,
            fixed_price: updatedData.total_amount,
            cap_amount: updatedData.cap_amount,
            assumptions: updatedData.assumptions ? updatedData.assumptions.split('\n').filter((a: string) => a.trim()) : []
          },
          assumptions: updatedData.assumptions ? updatedData.assumptions.split('\n').filter((a: string) => a.trim()) : [],
          status: 'draft'
        };
        
        await onExternalSubmissionSave(editingWorkPackage.id, submissionData, false);
      } else if (mandateId) {
        // Individual work package mode: save to separate table
        const updatedWorkPackage: StandardWorkPackage = {
          ...editingWorkPackage,
          title: updatedData.title || editingWorkPackage.title,
          description: updatedData.description || editingWorkPackage.description,
          assumptions: updatedData.assumptions || editingWorkPackage.assumptions,
          in_scope: Array.isArray(updatedData.in_scope) ? [...updatedData.in_scope] : [...(editingWorkPackage.in_scope || [])],
          out_of_scope: Array.isArray(updatedData.out_of_scope) ? [...updatedData.out_of_scope] : [...(editingWorkPackage.out_of_scope || [])],
          questions: Array.isArray(updatedData.questions) ? [...updatedData.questions] : [...(editingWorkPackage.questions || [])],
          pricing_type: updatedData.pricing_type || editingWorkPackage.pricing_type,
          owner_id: updatedData.owner_id !== undefined ? updatedData.owner_id : editingWorkPackage.owner_id,
          deadline: updatedData.deadline !== undefined ? updatedData.deadline : editingWorkPackage.deadline,
          status: updatedData.status || editingWorkPackage.status,
          pricing_details: {
            ...editingWorkPackage.pricing_details,
            ...updatedData.pricing_details,
            hourly_rates: {
              ...editingWorkPackage.pricing_details?.hourly_rates,
              ...updatedData.pricing_details?.hourly_rates
            }
          },
        };

        // DEBUG: Log the work package being sent to the service
        console.log('🔍 [MigratedTemplateWorkflowBoard.handleWorkPackageDrawerSave] About to save to service:', {
          id: updatedWorkPackage.id,
          title: updatedWorkPackage.title,
          pricing_type: updatedWorkPackage.pricing_type,
          pricing_details: updatedWorkPackage.pricing_details,
          in_scope: updatedWorkPackage.in_scope,
          out_of_scope: updatedWorkPackage.out_of_scope,
          questions: updatedWorkPackage.questions,
          in_scope_length: updatedWorkPackage.in_scope?.length,
          out_of_scope_length: updatedWorkPackage.out_of_scope?.length,
          questions_length: updatedWorkPackage.questions?.length,
          timestamp: new Date().toISOString()
        });

        const result = await EnhancedMandateWorkPackageService.saveWorkPackageWithConflictDetection(
          mandateId, 
          updatedWorkPackage,
          undefined, // expectedVersion
          { isTemplateEditing: false } // Not template editing - this is mandate work package editing
        );
        
        if (result.success && result.workPackage) {
          // DEBUG: Log what was returned from the database save
          console.log('🔍 [MigratedTemplateWorkflowBoard.handleWorkPackageDrawerSave] Got save result:', {
            id: result.workPackage.id,
            title: result.workPackage.title,
            in_scope: result.workPackage.in_scope,
            out_of_scope: result.workPackage.out_of_scope,
            questions: result.workPackage.questions,
            in_scope_length: result.workPackage.in_scope?.length,
            out_of_scope_length: result.workPackage.out_of_scope?.length,
            questions_length: result.workPackage.questions?.length,
            timestamp: new Date().toISOString()
          });

          // Update local state with saved data
          setWorkPackages(prev => prev.map(wp => 
            wp.id === result.workPackage!.id ? result.workPackage! : wp
          ));
          showToast({ title: "Arbeitspaket erfolgreich gespeichert" });
        } else if (result.conflict) {
          // Handle conflict
          setConflictInfo(result.conflict);
          setShowConflictDialog(true);
          return; // Don't close drawer on conflict
        } else {
          console.error('Failed to save work package:', result.error);
          showToast({ 
            title: "Fehler beim Speichern", 
            description: result.error, 
            variant: "destructive" 
          });
        }
      } else {
        // Template mode: save template data directly (no backward sync)
        
        // DEBUG: Log incoming data for Fixed Fee debugging
        console.log('🔍 [TEMPLATE_SAVE_DEBUG] Incoming data from drawer:', {
          workPackageId: editingWorkPackage.id,
          title: updatedData.title,
          pricing_type: updatedData.pricing_type,
          pricing_details: updatedData.pricing_details,
          original_pricing_type: editingWorkPackage.pricing_type,
          original_pricing_details: editingWorkPackage.pricing_details,
          original_total_amount: editingWorkPackage.pricing_details?.total_amount,
          updated_total_amount: updatedData.pricing_details?.total_amount
        });
        
        const updatedWorkPackage: StandardWorkPackage = {
          ...editingWorkPackage,
          title: updatedData.title || editingWorkPackage.title,
          description: updatedData.description || editingWorkPackage.description,
          assumptions: updatedData.assumptions || editingWorkPackage.assumptions,
          in_scope: Array.isArray(updatedData.in_scope) ? [...updatedData.in_scope] : [...(editingWorkPackage.in_scope || [])],
          out_of_scope: Array.isArray(updatedData.out_of_scope) ? [...updatedData.out_of_scope] : [...(editingWorkPackage.out_of_scope || [])],
          questions: Array.isArray(updatedData.questions) ? [...updatedData.questions] : [...(editingWorkPackage.questions || [])],
          pricing_type: updatedData.pricing_type || editingWorkPackage.pricing_type,
          owner_id: updatedData.owner_id !== undefined ? updatedData.owner_id : editingWorkPackage.owner_id,
          deadline: updatedData.deadline !== undefined ? updatedData.deadline : editingWorkPackage.deadline,
          status: updatedData.status || editingWorkPackage.status,
          pricing_details: {
            ...editingWorkPackage.pricing_details,
            ...updatedData.pricing_details
          }
        };

        // DEBUG: Template editing context with Fixed Fee details
        console.log('🔍 [TEMPLATE_SAVE_DEBUG] Final work package before save:', {
          workPackageId: updatedWorkPackage.id,
          pricing_type: updatedWorkPackage.pricing_type,
          pricing_details: updatedWorkPackage.pricing_details,
          total_amount: updatedWorkPackage.pricing_details?.total_amount,
          questionsCount: updatedWorkPackage.questions?.length,
          templateEditingContext: true,
          noBackwardSync: true
        });

        handleWorkPackageUpdate(updatedWorkPackage);
        
        // Prepare template data with proper question structure preservation
        const updatedWorkPackages = workPackages.map(wp => {
          if (wp.id === editingWorkPackage.id) {
            return updatedWorkPackage;
          }
          return wp;
        });
        
        const templateData = { 
          buckets, 
          workPackages: updatedWorkPackages
        };
        
        // Save directly to template (preserves template isolation)
        console.log('🔍 [MigratedTemplateWorkflowBoard] Saving template data with isolation:', {
          bucketsCount: templateData.buckets.length,
          workPackagesCount: templateData.workPackages.length,
          preservingIsolation: true
        });
        
        await onSave(templateData);
      }
      
      setIsWorkPackageDrawerOpen(false);
      setEditingWorkPackage(null);
      toast.success('Arbeitspaket erfolgreich gespeichert');
    } catch (error) {
      console.error('Error saving work package:', error);
      toast.error('Fehler beim Speichern des Arbeitspakets');
    }
  };

  const addNewBucket = () => {
    if (readOnly) return;
    
    const newBucket: StandardBucket = {
      id: `bucket-${Date.now()}`,
      title: `Phase ${buckets.length + 1}`,
      position: buckets.length,
      color: defaultBucketColors[buckets.length % defaultBucketColors.length]
    };
    setBuckets(prev => [...prev, newBucket]);
  };

  const addNewWorkPackage = (bucketId: string) => {
    if (readOnly) return;
    
    const bucketWorkPackages = workPackages.filter(wp => wp.bucket_id === bucketId);
    const newWorkPackage: StandardWorkPackage = {
      id: `wp-${Date.now()}`,
      title: "Neues Arbeitspaket",
      description: "Beschreibung des Arbeitspakets",
      status: "open" as const,
      pricing_type: "aufwand" as const,
      currency: "EUR",
      bucket_id: bucketId,
      position: bucketWorkPackages.length,
      in_scope: Array.from([]), // Create fresh array instances for each new work package
      out_of_scope: Array.from([]),
      questions: [],
      assumptions: "",
      pricing_details: {
        currency: 'EUR',
        hourly_rates: {},
        total_amount: null,
        cap_amount: null,
      }
    };
    setWorkPackages(prev => [...prev, newWorkPackage]);
  };

  const deleteWorkPackage = (workPackageId: string) => {
    if (readOnly) return;
    
    setWorkPackages(prev => prev.filter(wp => wp.id !== workPackageId));
    toast.success("Arbeitspaket gelöscht");
  };

  const deleteBucket = (bucketId: string) => {
    if (readOnly) return;
    
    const remainingBuckets = buckets.filter(b => b.id !== bucketId);
    if (remainingBuckets.length === 0) {
      toast.error("Mindestens eine Phase muss vorhanden bleiben");
      return;
    }

    // Move work packages to first remaining bucket
    const firstBucketId = remainingBuckets[0].id;
    setWorkPackages(prev => 
      prev.map(wp => wp.bucket_id === bucketId ? { ...wp, bucket_id: firstBucketId } : wp)
    );
    setBuckets(prev => prev.filter(b => b.id !== bucketId));
    toast.success("Phase gelöscht und Arbeitspakete verschoben");
  };

  const handleSave = () => {
    onSave({ buckets, workPackages });
    setHasChanges(false);
    toast.success("Template gespeichert");
  };

  const editBucket = (bucket: StandardBucket) => {
    setEditingBucket({ ...bucket });
    setIsBucketDialogOpen(true);
  };

  const handleBucketSave = () => {
    if (!editingBucket) return;
    
    setBuckets(prev => prev.map(b => 
      b.id === editingBucket.id ? editingBucket : b
    ));
    setIsBucketDialogOpen(false);
    setEditingBucket(null);
    setHasChanges(true);
  };

  // Use UnifiedBoardLayout for consistent layout
  return (
    <div className="p-6">

      {/* Use UnifiedBoardLayout */}
      <UnifiedBoardLayout
        data={{
          containers: buckets.map(bucket => ({
            id: bucket.id,
            title: bucket.title,
            color: bucket.color,
            position: bucket.position
          })),
          items: workPackages
        }}
        variant="template"
        readOnly={readOnly}
        hasChanges={hasChanges}
        showSaveButton={false}
        onSave={handleSave}
        onDragEnd={(event) => {
          const { active, over } = event;
          if (!over || readOnly) return;

          const activeId = active.id as string;
          const overId = over.id as string;

          // Find the active work package
          const activeWorkPackage = workPackages.find(wp => wp.id === activeId);
          if (!activeWorkPackage) return;

          // Check if dropping on a bucket
          const targetBucket = buckets.find(b => b.id === overId);
          if (targetBucket) {
            handleWorkPackageMove(activeId, overId, 0);
            return;
          }

          // Check if dropping on another work package
          const overWorkPackage = workPackages.find(wp => wp.id === overId);
          if (overWorkPackage) {
            handleWorkPackageMove(activeId, overWorkPackage.bucket_id, overWorkPackage.position);
          }
        }}
        renderContainer={(container, items) => (
          <Card key={container.id} className="h-full">
            <div className={`p-4 border-b ${container.color || 'bg-muted'}`}>
              <div className="flex items-center justify-between">
                <h3 className="font-medium">{container.title}</h3>
                {!readOnly && (
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        const bucket = buckets.find(b => b.id === container.id);
                        if (bucket) {
                          editBucket(bucket);
                        }
                      }}
                      className="h-6 w-6 p-0"
                    >
                      <Edit2 className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteBucket(container.id)}
                      className="h-6 w-6 p-0 text-destructive"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => addNewWorkPackage(container.id)}
                      className="h-6 w-6 p-0"
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
            <div className="p-4 space-y-2 max-h-96 overflow-y-auto">
              {items.map(workPackage => (
                <UnifiedWorkPackageCard
                  key={workPackage.id}
                  workPackage={workPackage}
                  variant="template"
                  readOnly={readOnly}
                  onEdit={() => handleWorkPackageEdit(workPackage)}
                  onDelete={() => deleteWorkPackage(workPackage.id)}
                />
              ))}
            </div>
          </Card>
        )}
      />

      {/* Add new phase button */}
      {!readOnly && (
        <div className="mt-6 text-center">
          <Button
            variant="outline"
            onClick={addNewBucket}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Neue Phase hinzufügen
          </Button>
        </div>
      )}

      {/* Edit bucket dialog */}
      <Dialog open={isBucketDialogOpen} onOpenChange={setIsBucketDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Phase bearbeiten</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium">Titel</label>
              <Input
                value={editingBucket?.title || ''}
                onChange={(e) => setEditingBucket(prev => prev ? { ...prev, title: e.target.value } : null)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsBucketDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={handleBucketSave}>
              Speichern
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Conflict Resolution Dialog */}
      <ConflictResolutionDialog
        open={showConflictDialog && !!editingWorkPackage}
        onClose={() => setShowConflictDialog(false)}
        localWorkPackage={editingWorkPackage}
        conflictInfo={conflictInfo}
        onResolve={(resolution) => {
          if (resolution === 'keep_local' && editingWorkPackage && mandateId) {
            // Force save with conflict override
            EnhancedMandateWorkPackageService.saveWorkPackageWithConflictDetection(
              mandateId,
              editingWorkPackage
            ).then(result => {
              if (result.success) {
                setWorkPackages(prev => prev.map(wp => 
                  wp.id === editingWorkPackage.id ? editingWorkPackage : wp
                ));
                setIsWorkPackageDrawerOpen(false);
                setEditingWorkPackage(null);
              }
            });
          } else {
            // Accept remote version - just close dialogs
            setIsWorkPackageDrawerOpen(false);
            setEditingWorkPackage(null);
          }
          setShowConflictDialog(false);
          setConflictInfo(null);
        }}
      />

      {/* Use UniversalWorkPackageDrawer */}
      <UniversalWorkPackageDrawer
        open={isWorkPackageDrawerOpen}
        onClose={() => {
          setIsWorkPackageDrawerOpen(false);
          setEditingWorkPackage(null);
        }}
        workPackage={editingWorkPackage}
        mode={externalMode ? 'external' : (mandateId ? 'mandate' : 'template')}
        onSave={handleWorkPackageDrawerSave}
        canEdit={!readOnly}
      />

      {/* Bottom save button */}
      {!readOnly && hasChanges && (
        <div className="mt-6 flex justify-center">
          <Button onClick={handleSave} className="flex items-center gap-2">
            <Save className="h-4 w-4" />
            Änderungen speichern
          </Button>
        </div>
      )}
    </div>
  );
}