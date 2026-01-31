import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus } from "lucide-react";
import { SortableWorkPackageCard } from './SortableWorkPackageCard';
import { StandardWorkPackage } from '@/types/workpackage';

interface Phase {
  id: string;
  mandate_id: string;
  name: "preparation" | "due_diligence" | "negotiation" | "signing" | "closing" | "post_closing";
  position: number;
}

interface Activity {
  id: string;
  work_package_id: string;
  description: string;
  status: "open" | "done";
}

interface DroppablePhaseProps {
  phase: Phase;
  phaseLabel: string;
  packages: StandardWorkPackage[];
  activitiesByPackage: Record<string, Activity[]>;
  onCreatePackage: () => void;
  onEditPackage: (pkg: StandardWorkPackage) => void;
  isMATemplate?: boolean;
}

export function DroppablePhase({
  phase,
  phaseLabel,
  packages,
  activitiesByPackage,
  onCreatePackage,
  onEditPackage,
  isMATemplate = false
}: DroppablePhaseProps) {
  const { t } = useTranslation(['mandates', 'common']);
  const { isOver, setNodeRef } = useDroppable({
    id: phase.id,
  });

  const phasePackages = packages.filter(p => p.phase_id === phase.id);

  if (isMATemplate) {
    return (
      <div className="flex-shrink-0 w-80">
        <Card className={`h-full bg-blue-50 border-blue-200 border-2`}>
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg text-legal-gray">
                {phaseLabel}
              </CardTitle>
              <div className="flex items-center gap-1">
                <Badge variant="outline">
                  {phasePackages.length}
                </Badge>
              </div>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onCreatePackage}
              className="w-full"
            >
              <Plus className="h-4 w-4 mr-2" />
              {t('mandates:droppablePhase.addWorkPackage')}
            </Button>
          </CardHeader>
          
          <CardContent className="pt-0">
            <div
              ref={setNodeRef}
              className={`min-h-[400px] space-y-3 transition-colors rounded-lg p-2 ${
                isOver ? 'bg-primary/5 border-2 border-primary/20 border-dashed' : ''
              }`}
            >
              <SortableContext items={phasePackages.map(p => p.id)} strategy={verticalListSortingStrategy}>
                {phasePackages.map((workPackage) => {
                  const acts = activitiesByPackage[workPackage.id] || [];
                  return (
                    <SortableWorkPackageCard
                      key={workPackage.id}
                      workPackage={workPackage}
                      activities={acts}
                      onClick={() => onEditPackage(workPackage)}
                      isMATemplate={true}
                    />
                  );
                })}
              </SortableContext>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div 
      ref={setNodeRef} 
      className={`rounded-lg border bg-card shadow-card p-3 ${
        isOver ? 'bg-primary/5 border-2 border-primary/20 border-dashed' : ''
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <CardTitle className="text-base text-legal-gray">{phaseLabel}</CardTitle>
        <Button size="sm" variant="secondary" onClick={onCreatePackage}>
          <Plus className="h-4 w-4 mr-1" /> {t('mandates:droppablePhase.new')}
        </Button>
      </div>
      <div className="space-y-2 min-h-[200px]">
        <SortableContext items={phasePackages.map(p => p.id)} strategy={verticalListSortingStrategy}>
          {phasePackages.map((workPackage) => {
            const acts = activitiesByPackage[workPackage.id] || [];
            return (
              <SortableWorkPackageCard
                key={workPackage.id}
                workPackage={workPackage}
                activities={acts}
                onClick={() => onEditPackage(workPackage)}
                isMATemplate={false}
              />
            );
          })}
        </SortableContext>
      </div>
    </div>
  );
}