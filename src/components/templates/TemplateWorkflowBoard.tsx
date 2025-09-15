import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { 
  DndContext, 
  DragOverlay, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Plus, MoreHorizontal, Calendar, User, DollarSign, Edit2, Trash2, Save, GripVertical } from "lucide-react";
import WorkPackageDrawer from "@/components/mandates/WorkPackageDrawer";
import { DroppableBucket, SortableWorkPackageTemplate } from "./SortableWorkPackageTemplate";
import { ExternalWorkPackageCard } from "@/components/external/ExternalWorkPackageCard";

interface WorkPackageTemplate {
  id: string;
  title: string;
  description: string;
  fee_model: "Aufwand" | "Festpreis" | "Cap";
  bucket_id: string;
  phase_id?: string;
  position: number;
  in_scope: string[];
  out_of_scope: string[];
  questions?: string[];
  assumptions: string;
  pricing_details?: {
    currency: string;
    hourly_rates: Record<string, number>;
    total_amount: number | null;
    cap_amount: number | null;
  };
}

interface BucketTemplate {
  id: string;
  title: string;
  position: number;
  color: string;
}

interface TemplateWorkflowBoardProps {
  templateId: string;
  templateData?: {
    buckets: BucketTemplate[];
    workPackages: WorkPackageTemplate[];
  };
  onSave: (data: { buckets: BucketTemplate[]; workPackages: WorkPackageTemplate[] }) => void;
  readOnly?: boolean;
  externalMode?: boolean;
  externalSubmissions?: Record<string, any>;
  onExternalSubmissionSave?: (workPackageId: string, submissionData: any, isFinal?: boolean) => Promise<void>;
  onWorkPackageEdit?: (workPackage: WorkPackageTemplate) => void;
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

const getFeeModelColor = (feeModel: string) => {
  switch (feeModel) {
    case "Aufwand":
      return "bg-primary/10 text-primary border-primary/20";
    case "Festpreis":
      return "bg-accent/10 text-accent border-accent/20";
    case "Cap":
      return "bg-warning/10 text-warning border-warning/20";
    default:
      return "bg-gray-100 text-gray-600";
  }
};

export function TemplateWorkflowBoard({ 
  templateId, 
  templateData, 
  onSave, 
  readOnly = false,
  externalMode = false,
  externalSubmissions = {},
  onExternalSubmissionSave,
  onWorkPackageEdit,
  rfpInvitationId,
  externalUserId
}: TemplateWorkflowBoardProps) {
  const { toast } = useToast();
  
  // Initialize with one bucket and one work package if no data provided
  const [buckets, setBuckets] = useState<BucketTemplate[]>(() => {
    if (templateData?.buckets?.length) {
      return templateData.buckets;
    }
    return [{
      id: `bucket-${Date.now()}`,
      title: "Bucket 1",
      position: 0,
      color: defaultBucketColors[0]
    }];
  });

  const [workPackages, setWorkPackages] = useState<WorkPackageTemplate[]>(() => {
    if (templateData?.workPackages?.length) {
      console.log('🔍 TemplateWorkflowBoard: Initializing with existing workPackages', templateData.workPackages);
      return templateData.workPackages.map(wp => {
        const clonedWP = {
          ...wp,
          // Create truly independent arrays for each work package
          in_scope: JSON.parse(JSON.stringify(wp.in_scope || [])),
          out_of_scope: JSON.parse(JSON.stringify(wp.out_of_scope || []))
        };
        console.log(`🔍 TemplateWorkflowBoard: Cloned work package ${wp.id}:`, {
          title: clonedWP.title,
          in_scope: clonedWP.in_scope,
          out_of_scope: clonedWP.out_of_scope,
          in_scope_length: clonedWP.in_scope.length,
          out_of_scope_length: clonedWP.out_of_scope.length
        });
        return clonedWP;
      });
    }
    const defaultBucketId = `bucket-${Date.now()}`;
    return [{
      id: `wp-${Date.now()}`,
      title: "Neues Arbeitspaket",
      description: "Beschreibung des Arbeitspakets",
      fee_model: "Aufwand",
      bucket_id: defaultBucketId,
      position: 0,
      in_scope: [],
      out_of_scope: [],
      assumptions: "",
      pricing_details: {
        currency: 'EUR',
        hourly_rates: {},
        total_amount: null,
        cap_amount: null,
      }
    }];
  });

  const [hasChanges, setHasChanges] = useState(false);
  const [editingWorkPackage, setEditingWorkPackage] = useState<WorkPackageTemplate | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingBucket, setEditingBucket] = useState<BucketTemplate | null>(null);
  const [isBucketDialogOpen, setIsBucketDialogOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  
  // For the existing WorkPackageDrawer
  const [isWorkPackageDrawerOpen, setIsWorkPackageDrawerOpen] = useState(false);
  const [selectedWorkPackageForDrawer, setSelectedWorkPackageForDrawer] = useState<any>(null);
  const [editingWorkPackageId, setEditingWorkPackageId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Track changes
  useEffect(() => {
    setHasChanges(true);
  }, [buckets, workPackages]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || readOnly) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Find the active work package
    const activeWorkPackage = workPackages.find(wp => wp.id === activeId);
    if (!activeWorkPackage) return;

    // If dropping on a bucket directly
    if (buckets.some(b => b.id === overId)) {
      if (activeWorkPackage.bucket_id !== overId) {
        setWorkPackages(prev => prev.map(wp => 
          wp.id === activeId ? { ...wp, bucket_id: overId } : wp
        ));
      }
      return;
    }

    // If dropping on another work package, get its bucket
    const overWorkPackage = workPackages.find(wp => wp.id === overId);
    if (overWorkPackage && activeWorkPackage.bucket_id !== overWorkPackage.bucket_id) {
      setWorkPackages(prev => prev.map(wp => 
        wp.id === activeId ? { ...wp, bucket_id: overWorkPackage.bucket_id } : wp
      ));
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over || readOnly) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeWorkPackage = workPackages.find(wp => wp.id === activeId);
    if (!activeWorkPackage) return;

    setWorkPackages(prev => {
      const activeIndex = prev.findIndex(wp => wp.id === activeId);
      const overIndex = prev.findIndex(wp => wp.id === overId);

      if (activeIndex !== -1 && overIndex !== -1) {
        return arrayMove(prev, activeIndex, overIndex);
      }

      return prev;
    });
    setHasChanges(true);
  };

  const getWorkPackagesByBucket = (bucketId: string) => {
    return workPackages
      .filter(wp => wp.bucket_id === bucketId)
      .sort((a, b) => a.position - b.position);
  };

  const addNewBucket = () => {
    if (readOnly) return;
    
    const newBucket: BucketTemplate = {
      id: `bucket-${Date.now()}`,
      title: `Bucket ${buckets.length + 1}`,
      position: buckets.length,
      color: defaultBucketColors[buckets.length % defaultBucketColors.length]
    };
    setBuckets(prev => [...prev, newBucket]);
    setHasChanges(true);
  };

  const addNewWorkPackage = (bucketId: string) => {
    if (readOnly) return;
    
    const bucketWorkPackages = getWorkPackagesByBucket(bucketId);
    const newWorkPackage: WorkPackageTemplate = {
      id: `wp-${Date.now()}`,
      title: "Neues Arbeitspaket",
      description: "Beschreibung des Arbeitspakets",
      fee_model: "Aufwand",
      bucket_id: bucketId,
      position: bucketWorkPackages.length,
      in_scope: [],
      out_of_scope: [],
      assumptions: "",
      pricing_details: {
        currency: 'EUR',
        hourly_rates: {},
        total_amount: null,
        cap_amount: null,
      }
    };
    setWorkPackages(prev => [...prev, newWorkPackage]);
    setHasChanges(true);
  };

  const deleteWorkPackage = (workPackageId: string) => {
    if (readOnly) return;
    
    setWorkPackages(prev => prev.filter(wp => wp.id !== workPackageId));
    setHasChanges(true);
    toast({
      title: "Arbeitspaket gelöscht",
      description: "Das Arbeitspaket wurde erfolgreich entfernt."
    });
  };

  const deleteBucket = (bucketId: string) => {
    if (readOnly) return;
    
    // Move work packages to first remaining bucket
    const remainingBuckets = buckets.filter(b => b.id !== bucketId);
    if (remainingBuckets.length === 0) {
      toast({
        title: "Fehler",
        description: "Mindestens ein Bucket muss vorhanden bleiben",
        variant: "destructive"
      });
      return;
    }

    const firstBucketId = remainingBuckets[0].id;
    setWorkPackages(prev => 
      prev.map(wp => wp.bucket_id === bucketId ? { ...wp, bucket_id: firstBucketId } : wp)
    );
    setBuckets(prev => prev.filter(b => b.id !== bucketId));
    setHasChanges(true);
    toast({
      title: "Bucket gelöscht",
      description: "Bucket wurde gelöscht und Arbeitspakete verschoben"
    });
  };

  const handleSave = () => {
    onSave({ buckets, workPackages });
    setHasChanges(false);
    toast({
      title: "Template gespeichert",
      description: "Alle Änderungen wurden erfolgreich gespeichert."
    });
  };

  const openEditWorkPackage = (workPackage: WorkPackageTemplate) => {
    setEditingWorkPackage({ ...workPackage });
    setIsEditDialogOpen(true);
  };

  // Open the existing WorkPackageDrawer for detailed editing
  const openWorkPackageDrawer = (workPackage: WorkPackageTemplate) => {
    // Defensive check: prevent opening drawer if work package no longer exists
    const workPackageExists = workPackages.find(wp => wp.id === workPackage.id);
    if (!workPackageExists) {
      // Work package no longer exists, skip opening drawer
      return;
    }
    
    console.log('🔍 TemplateWorkflowBoard: Opening drawer for work package', {
      id: workPackage.id,
      title: workPackage.title,
      inScope: workPackage.in_scope,
      outOfScope: workPackage.out_of_scope,
      inScopeLength: workPackage.in_scope?.length || 0,
      outOfScopeLength: workPackage.out_of_scope?.length || 0
    });
    
    setEditingWorkPackageId(workPackage.id);
    
    // In external mode, populate with existing submission data
    const existingSubmission = externalMode ? externalSubmissions[workPackage.id] : null;
    
    // Convert template work package to the format expected by WorkPackageDrawer
    const drawerWorkPackage = {
      id: undefined,
      phase_id: externalMode ? workPackage.phase_id || 'external' : 'template',
      title: workPackage.title,
      description: workPackage.description,
      annahme: externalMode ? 
        (existingSubmission?.pricing_data?.assumptions?.join('\n') || workPackage.assumptions || '') :
        workPackage.assumptions,
      owner_id: null,
      status: 'open' as const,
      deadline: null,
      in_scope: [...(workPackage.in_scope || [])],
      out_of_scope: [...(workPackage.out_of_scope || [])],
      questions: workPackage.questions || [],
      pricing: workPackage.fee_model,
      currency: workPackage.pricing_details?.currency || 'EUR',
      total_amount: externalMode ? 
        existingSubmission?.pricing_data?.fixed_price || workPackage.pricing_details?.total_amount || null :
        workPackage.pricing_details?.total_amount || null,
      cap_amount: externalMode ?
        existingSubmission?.pricing_data?.cap_amount || workPackage.pricing_details?.cap_amount || null :
        workPackage.pricing_details?.cap_amount || null,
      pricing_details: {
        currency: workPackage.pricing_details?.currency || 'EUR',
        hourly_rates: externalMode ? 
          existingSubmission?.pricing_data || workPackage.pricing_details?.hourly_rates || {} :
          workPackage.pricing_details?.hourly_rates || {},
        total_amount: externalMode ?
          existingSubmission?.pricing_data?.fixed_price || workPackage.pricing_details?.total_amount || null :
          workPackage.pricing_details?.total_amount || null,
        cap_amount: externalMode ?
          existingSubmission?.pricing_data?.cap_amount || workPackage.pricing_details?.cap_amount || null :
          workPackage.pricing_details?.cap_amount || null,
      },
      hourly_rates: [],
      external_submission_data: externalMode ? existingSubmission : undefined,
    };
    
    setSelectedWorkPackageForDrawer(drawerWorkPackage);
    setIsWorkPackageDrawerOpen(true);
  };

  // Handle saving changes from the WorkPackageDrawer back to template or external submission
  const handleTemplateSave = async (updatedData: any) => {
    if (!editingWorkPackageId) return;
    
    // Process template save data
    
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
        
        await onExternalSubmissionSave(editingWorkPackageId, submissionData, false);
        setEditingWorkPackageId(null);
        // External submission saved successfully
      } else {
        // Internal mode: save template data
    console.log('🔍 TemplateWorkflowBoard: Received updatedData from WorkPackageDrawer', {
      workPackageId: editingWorkPackageId,
      inScope: updatedData.in_scope,
      outOfScope: updatedData.out_of_scope,
      inScopeLength: updatedData.in_scope?.length || 0,
      outOfScopeLength: updatedData.out_of_scope?.length || 0,
      fullUpdatedData: updatedData
    });
        
        const updatedWorkPackages = workPackages.map(wp => {
          if (wp.id === editingWorkPackageId) {
            console.log('🔍 TemplateWorkflowBoard: Processing update for work package', {
              id: wp.id,
              receivedData: updatedData,
              currentWP: wp
            });
            
            const updated = {
              ...wp,
              title: updatedData.title || wp.title,
              description: updatedData.description || wp.description,
              assumptions: updatedData.assumptions || wp.assumptions,
              // Ensure we create completely new arrays with no shared references
              in_scope: Array.isArray(updatedData.in_scope) ? [...updatedData.in_scope] : [...(wp.in_scope || [])],
              out_of_scope: Array.isArray(updatedData.out_of_scope) ? [...updatedData.out_of_scope] : [...(wp.out_of_scope || [])],
              questions: Array.isArray(updatedData.questions) ? [...updatedData.questions] : [...(wp.questions || [])],
              fee_model: updatedData.pricing || wp.fee_model,
              pricing_details: updatedData.pricing_details || wp.pricing_details,
            };
            
            console.log('🔍 TemplateWorkflowBoard: Work package after update', {
              id: updated.id,
              title: updated.title,
              inScope: updated.in_scope,
              outOfScope: updated.out_of_scope,
              inScopeCount: updated.in_scope.length,
              outOfScopeCount: updated.out_of_scope.length
            });
            
            return updated;
          }
          return wp;
        });
        
        // Create the complete updated template data
        const updatedTemplateData = {
          buckets,
          workPackages: updatedWorkPackages
        };
        
        console.log('🔍 TemplateWorkflowBoard: Saving complete template data', {
          bucketsCount: updatedTemplateData.buckets.length,
          workPackagesCount: updatedTemplateData.workPackages.length,
          workPackagesWithScope: updatedTemplateData.workPackages.map(wp => ({
            id: wp.id,
            title: wp.title,
            inScopeCount: wp.in_scope?.length || 0,
            outOfScopeCount: wp.out_of_scope?.length || 0
          }))
        });
        
        // Save directly to database via parent callback
        await onSave(updatedTemplateData);
        
        // Update local state after successful save
        setWorkPackages(updatedWorkPackages);
        setEditingWorkPackageId(null);
        
        // Template work package saved successfully
      }
    } catch (error) {
      console.error('Error saving work package:', error);
      throw error; // Re-throw to let the caller handle it
    }
  };

  const saveWorkPackage = () => {
    if (!editingWorkPackage) return;
    
    setWorkPackages(prev => 
      prev.map(wp => wp.id === editingWorkPackage.id ? editingWorkPackage : wp)
    );
    setIsEditDialogOpen(false);
    setEditingWorkPackage(null);
    setHasChanges(true);
    toast({
      title: "Arbeitspaket aktualisiert",
      description: "Die Änderungen wurden erfolgreich gespeichert."
    });
  };

  const openEditBucket = (bucket: BucketTemplate) => {
    setEditingBucket({ ...bucket });
    setIsBucketDialogOpen(true);
  };

  const saveBucket = () => {
    if (!editingBucket) return;
    
    setBuckets(prev => 
      prev.map(b => b.id === editingBucket.id ? editingBucket : b)
    );
    setIsBucketDialogOpen(false);
    setEditingBucket(null);
    setHasChanges(true);
    toast({
      title: "Bucket aktualisiert", 
      description: "Die Änderungen wurden erfolgreich gespeichert."
    });
  };

  return (
    <div className="space-y-6">
      {/* Header with Save Button */}
      {!readOnly && (
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-legal-gray">
              {externalMode ? 'RFP Angebots-Board' : 'Template Workflow Board'}
            </h2>
            <p className="text-muted-foreground">
              {externalMode 
                ? 'Bearbeiten Sie Ihr Angebot für die einzelnen Arbeitspakete'
                : 'Drag & Drop Arbeitspakete zwischen Buckets und bearbeite Template-Struktur'
              }
            </p>
          </div>
          <div className="flex items-center gap-2">
            {externalMode && hasChanges && (
              <Button onClick={handleSave} variant="outline">
                <Save className="h-4 w-4 mr-2" />
                Änderungen speichern
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Kanban Board */}
      <DndContext 
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-6 overflow-x-auto min-h-[600px] pb-4">
          {buckets.map((bucket) => (
            <DroppableBucket
              key={bucket.id}
              bucket={bucket}
              workPackages={getWorkPackagesByBucket(bucket.id)}
              onEditBucket={() => openEditBucket(bucket)}
              onDeleteBucket={() => deleteBucket(bucket.id)}
              onAddWorkPackage={() => addNewWorkPackage(bucket.id)}
              onEditWorkPackage={externalMode && onWorkPackageEdit ? onWorkPackageEdit : openWorkPackageDrawer}
              onDeleteWorkPackage={deleteWorkPackage}
              readOnly={readOnly}
              canDeleteBucket={buckets.length > 1}
              externalMode={externalMode}
              externalSubmissions={externalSubmissions}
            />
          ))}
          
          {/* Add New Bucket */}
          {!readOnly && (
            <div className="flex-shrink-0 w-80">
              <Card className="h-full border-2 border-dashed border-gray-300 hover:border-primary transition-colors">
                <CardContent className="flex items-center justify-center h-full">
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={addNewBucket}
                    className="flex-col gap-2 h-auto py-8"
                  >
                    <Plus className="h-8 w-8" />
                    <span>Neuen Bucket hinzufügen</span>
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        <DragOverlay>
          {activeId ? (
            <div className="opacity-80">
              <SortableWorkPackageTemplate
                workPackage={workPackages.find(wp => wp.id === activeId)!}
                onEdit={() => {}}
                onDelete={() => {}}
                readOnly={true}
              />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Edit Work Package Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Arbeitspaket bearbeiten</DialogTitle>
          </DialogHeader>
          
          {editingWorkPackage && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Titel</label>
                <Input
                  value={editingWorkPackage.title}
                  onChange={(e) => setEditingWorkPackage({
                    ...editingWorkPackage,
                    title: e.target.value
                  })}
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Beschreibung</label>
                <Textarea
                  value={editingWorkPackage.description}
                  onChange={(e) => setEditingWorkPackage({
                    ...editingWorkPackage,
                    description: e.target.value
                  })}
                  rows={3}
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Vergütungsmodell</label>
                <select
                  value={editingWorkPackage.fee_model}
                  onChange={(e) => setEditingWorkPackage({
                    ...editingWorkPackage,
                    fee_model: e.target.value as "Aufwand" | "Festpreis" | "Cap"
                  })}
                  className="w-full p-2 border border-gray-300 rounded-md"
                >
                  <option value="Aufwand">Aufwand</option>
                  <option value="Festpreis">Festpreis</option>
                  <option value="Cap">Cap</option>
                </select>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Annahmen</label>
                <Textarea
                  value={editingWorkPackage.assumptions}
                  onChange={(e) => setEditingWorkPackage({
                    ...editingWorkPackage,
                    assumptions: e.target.value
                  })}
                  rows={3}
                />
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={saveWorkPackage}>
              Speichern
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Bucket Dialog */}
      <Dialog open={isBucketDialogOpen} onOpenChange={setIsBucketDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bucket bearbeiten</DialogTitle>
          </DialogHeader>
          
          {editingBucket && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Bucket Name</label>
                <Input
                  value={editingBucket.title}
                  onChange={(e) => setEditingBucket({
                    ...editingBucket,
                    title: e.target.value
                  })}
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Farbe</label>
                <div className="grid grid-cols-3 gap-2">
                  {defaultBucketColors.map((color, index) => (
                    <div
                      key={index}
                      className={`h-12 border-2 cursor-pointer rounded-lg ${color} ${
                        editingBucket.color === color ? 'ring-2 ring-primary' : ''
                      }`}
                      onClick={() => setEditingBucket({
                        ...editingBucket,
                        color
                      })}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsBucketDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={saveBucket}>
              Speichern
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Existing WorkPackageDrawer for detailed editing */}
      <WorkPackageDrawer
        open={isWorkPackageDrawerOpen}
        onClose={() => {
          setIsWorkPackageDrawerOpen(false);
          setSelectedWorkPackageForDrawer(null);
          setEditingWorkPackageId(null);
        }}
        phaseId={null}
        workPackage={selectedWorkPackageForDrawer}
        isTemplateMode={!externalMode}
        isExternalMode={externalMode}
        onTemplateSave={handleTemplateSave}
        onSaved={() => {
          setIsWorkPackageDrawerOpen(false);
          setSelectedWorkPackageForDrawer(null);
          setEditingWorkPackageId(null);
        }}
      />
    </div>
  );
}
