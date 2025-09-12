import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { useSortable } from '@dnd-kit/sortable';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { GripVertical, DollarSign, Trash2 } from "lucide-react";
import { ExternalWorkPackageCard } from "@/components/external/ExternalWorkPackageCard";

interface WorkPackageTemplate {
  id: string;
  title: string;
  description: string;
  fee_model: "Aufwand" | "Festpreis" | "Cap";
  bucket_id: string;
  position: number;
  in_scope: string[];
  out_of_scope: string[];
  assumptions: string;
}

interface SortableWorkPackageTemplateProps {
  workPackage: WorkPackageTemplate;
  onEdit: () => void;
  onDelete: () => void;
  readOnly?: boolean;
}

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

export function SortableWorkPackageTemplate({ 
  workPackage, 
  onEdit, 
  onDelete, 
  readOnly = false 
}: SortableWorkPackageTemplateProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ 
    id: workPackage.id,
    disabled: readOnly
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={`cursor-pointer transition-all hover:shadow-lg ${
        isDragging ? 'shadow-xl opacity-50' : ''
      } ${readOnly ? 'cursor-default' : ''}`}
      onClick={() => !readOnly && onEdit()}
    >
      <CardContent className="p-4">
        <div className="space-y-3">
          <div className="flex items-start justify-between">
            <h5 className="font-medium text-sm text-legal-gray line-clamp-2">
              {workPackage.title}
            </h5>
            <div className="flex items-center gap-1">
              {!readOnly && (
                <div {...attributes} {...listeners}>
                  <GripVertical className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                </div>
              )}
              {!readOnly && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowDeleteDialog(true);
                  }}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              )}
            </div>
          </div>
          
          <p className="text-xs text-muted-foreground line-clamp-2">
            {workPackage.description}
          </p>
          
          <div className="flex items-center gap-2">
            <Badge 
              variant="outline" 
              className={`text-xs ${getFeeModelColor(workPackage.fee_model)}`}
            >
              {workPackage.fee_model}
            </Badge>
          </div>
          
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>In Scope: {workPackage.in_scope?.length > 0 ? workPackage.in_scope.filter(item => item.trim()).length : 0}</span>
            <span>Out of Scope: {workPackage.out_of_scope?.length > 0 ? workPackage.out_of_scope.filter(item => item.trim()).length : 0}</span>
          </div>
        </div>
      </CardContent>
      
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Arbeitspaket löschen</AlertDialogTitle>
            <AlertDialogDescription>
              Sind Sie sicher, dass Sie das Arbeitspaket "{workPackage.title}" löschen möchten? 
              Diese Aktion kann nicht rückgängig gemacht werden.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction 
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                onDelete();
                setShowDeleteDialog(false);
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Löschen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}

interface DroppableBucketProps {
  bucket: { id: string; title: string; color: string };
  workPackages: WorkPackageTemplate[];
  onEditBucket: () => void;
  onDeleteBucket: () => void;
  onAddWorkPackage: () => void;
  onEditWorkPackage: (wp: WorkPackageTemplate) => void;
  onDeleteWorkPackage: (id: string) => void;
  readOnly?: boolean;
  canDeleteBucket?: boolean;
  externalMode?: boolean;
  externalSubmissions?: Record<string, any>;
}

export function DroppableBucket({
  bucket,
  workPackages,
  onEditBucket,
  onDeleteBucket,
  onAddWorkPackage,
  onEditWorkPackage,
  onDeleteWorkPackage,
  readOnly = false,
  canDeleteBucket = true,
  externalMode = false,
  externalSubmissions = {}
}: DroppableBucketProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: bucket.id,
  });

  return (
    <div className="flex-shrink-0 w-80">
      <Card className={`h-full ${bucket.color} border-2`}>
        <div className="p-4 border-b">
          <div className="flex items-center justify-between mb-4">
            <h3 
              className="text-lg text-legal-gray cursor-pointer hover:text-primary font-semibold"
              onClick={() => !readOnly && onEditBucket()}
            >
              {bucket.title}
            </h3>
            <div className="flex items-center gap-1">
              <Badge variant="outline">
                {workPackages.length}
              </Badge>
              {!readOnly && canDeleteBucket && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                  onClick={onDeleteBucket}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              )}
            </div>
          </div>
          {!readOnly && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onAddWorkPackage}
              className="w-full"
            >
              Arbeitspaket hinzufügen
            </Button>
          )}
        </div>
        
        <div className="p-4">
          <div
            ref={setNodeRef}
            className={`min-h-[400px] space-y-3 transition-colors rounded-lg p-2 ${
              isOver ? 'bg-primary/5 border-2 border-primary/20 border-dashed' : ''
            }`}
          >
            {externalMode ? (
              // In external mode, use ExternalWorkPackageCard with status badges
              workPackages.map((workPackage) => (
                <ExternalWorkPackageCard
                  key={workPackage.id}
                  workPackage={workPackage}
                  submission={externalSubmissions[workPackage.id]}
                  onEdit={() => onEditWorkPackage(workPackage)}
                />
              ))
            ) : (
              // Regular template mode with drag and drop
              <SortableContext items={workPackages.map(wp => wp.id)} strategy={verticalListSortingStrategy}>
                {workPackages.map((workPackage) => (
                  <SortableWorkPackageTemplate
                    key={workPackage.id}
                    workPackage={workPackage}
                    onEdit={() => onEditWorkPackage(workPackage)}
                    onDelete={() => onDeleteWorkPackage(workPackage.id)}
                    readOnly={readOnly}
                  />
                ))}
              </SortableContext>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}