import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Edit2, Check, X } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface WorkPackage {
  id: string;
  phase_id: string;
  title: string;
  description: string | null;
  owner_id: string | null;
  status: "open" | "in_progress" | "done";
  deadline: string | null;
  in_scope: string[];
  out_of_scope: string[];
  pricing?: string;
  currency?: string;
  total_amount?: number | null;
  cap_amount?: number | null;
  position?: number;
}

interface Activity {
  id: string;
  work_package_id: string;
  description: string;
  status: "open" | "done";
}

interface SortableWorkPackageCardProps {
  workPackage: WorkPackage;
  activities: Activity[];
  onClick: () => void;
  isMATemplate?: boolean;
  onUpdate?: (updatedWorkPackage: Partial<WorkPackage>) => void;
}

export function SortableWorkPackageCard({ 
  workPackage, 
  activities, 
  onClick, 
  isMATemplate = false,
  onUpdate 
}: SortableWorkPackageCardProps) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState(workPackage.title);
  const { toast } = useToast();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: workPackage.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const done = activities.filter(a => a.status === 'done').length;
  const total = activities.length;

  const handleTitleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEditingTitle(true);
    setEditTitle(workPackage.title);
  };

  const handleTitleSave = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (editTitle.trim() === workPackage.title || !editTitle.trim()) {
      setIsEditingTitle(false);
      return;
    }

    try {
      if (workPackage.id && !isMATemplate) {
        const { error } = await supabase
          .from("work_packages")
          .update({ title: editTitle.trim() })
          .eq("id", workPackage.id);

        if (error) throw error;
      }

      onUpdate?.({ ...workPackage, title: editTitle.trim() });
      setIsEditingTitle(false);
      toast({
        title: "Titel aktualisiert",
        description: "Der Titel wurde erfolgreich geändert.",
      });
    } catch (error) {
      console.error("Error updating title:", error);
      toast({
        title: "Fehler",
        description: "Der Titel konnte nicht aktualisiert werden.",
        variant: "destructive",
      });
    }
  };

  const handleTitleCancel = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEditingTitle(false);
    setEditTitle(workPackage.title);
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleTitleSave(e as any);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleTitleCancel(e as any);
    }
  };

  if (isMATemplate) {
    return (
      <Card
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        className={`cursor-pointer transition-all hover:shadow-lg ${
          isDragging ? 'shadow-xl opacity-50' : ''
        }`}
        onClick={onClick}
      >
        <CardContent className="p-4">
          <div className="space-y-3">
            <div className="flex items-start justify-between">
              {isEditingTitle ? (
                <div className="flex items-center gap-2 flex-1">
                  <Input
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onKeyDown={handleTitleKeyDown}
                    className="text-sm"
                    autoFocus
                    onClick={(e) => e.stopPropagation()}
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleTitleSave}
                    className="h-6 w-6 p-0 text-green-600 hover:text-green-700"
                  >
                    <Check className="h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleTitleCancel}
                    className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2 flex-1 group">
                  <h5 className="font-medium text-sm text-legal-gray line-clamp-2 flex-1">
                    {workPackage.title}
                  </h5>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleTitleEdit}
                    className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Edit2 className="h-3 w-3" />
                  </Button>
                </div>
              )}
            </div>
            
            {workPackage.description && (
              <p className="text-xs text-muted-foreground line-clamp-2">
                {workPackage.description}
              </p>
            )}
            
            <div className="flex items-center gap-2">
              <Badge 
                variant="outline" 
                className="text-xs bg-primary/10 text-primary border-primary/20"
              >
                {workPackage.status}
              </Badge>
            </div>
            
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Aktivitäten: {done}/{total}</span>
              {workPackage.deadline && (
                <span>{new Date(workPackage.deadline).toLocaleDateString('de-DE')}</span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card 
      ref={setNodeRef} 
      style={style}
      {...attributes}
      {...listeners}
      className={`cursor-pointer transition-all hover:shadow-lg ${
        isDragging ? 'shadow-xl opacity-50' : ''
      }`} 
      onClick={onClick}
    >
      <CardContent className="p-3 space-y-2">
        <div className="flex items-center justify-between">
          {isEditingTitle ? (
            <div className="flex items-center gap-2 flex-1">
              <Input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                onKeyDown={handleTitleKeyDown}
                className="text-sm"
                autoFocus
                onClick={(e) => e.stopPropagation()}
              />
              <Button
                size="sm"
                variant="ghost"
                onClick={handleTitleSave}
                className="h-6 w-6 p-0 text-green-600 hover:text-green-700"
              >
                <Check className="h-3 w-3" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleTitleCancel}
                className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2 flex-1 group">
              <h4 className="font-medium text-sm text-legal-gray line-clamp-2 flex-1">
                {workPackage.title}
              </h4>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleTitleEdit}
                className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Edit2 className="h-3 w-3" />
              </Button>
            </div>
          )}
        </div>
        {workPackage.description && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {workPackage.description}
          </p>
        )}
      </CardContent>
    </Card>
  );
}