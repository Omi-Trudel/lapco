import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useTranslation } from 'react-i18next';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { StandardWorkPackage } from '@/types/workpackage';
import { BudgetStatusBadge } from './BudgetStatusBadge';

interface Activity {
  id: string;
  work_package_id: string;
  description: string;
  status: "open" | "done";
}

interface SortableWorkPackageCardProps {
  workPackage: StandardWorkPackage;
  activities: Activity[];
  onClick: () => void;
  isMATemplate?: boolean;
}

export function SortableWorkPackageCard({ 
  workPackage, 
  activities, 
  onClick, 
  isMATemplate = false 
}: SortableWorkPackageCardProps) {
  const { t, i18n } = useTranslation(['mandates', 'common']);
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

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onClick();
  };

  const dateLocale = i18n.language === 'de' ? 'de-DE' : 'en-GB';

  if (isMATemplate) {
    return (
      <Card
        ref={setNodeRef}
        style={style}
        {...attributes}
        className={`cursor-pointer transition-all hover:shadow-lg ${
          isDragging ? 'shadow-xl opacity-50' : ''
        }`}
        onClick={handleClick}
      >
        <div {...listeners} className="drag-handle absolute top-2 right-2 p-1 hover:bg-gray-100 rounded">
          {/* Drag handle - only this area is draggable */}
          <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
        </div>
        <CardContent className="p-4">
          <div className="space-y-3">
            <div className="flex items-start justify-between">
              <h5 className="font-medium text-sm text-legal-gray line-clamp-2">
                {workPackage.title}
              </h5>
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
            
            {/* Add scope counts */}
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{t('mandates:workPackageCard.inScope')}: {workPackage.in_scope?.length > 0 ? workPackage.in_scope.filter(item => item.trim()).length : 0}</span>
              <span>{t('mandates:workPackageCard.outOfScope')}: {workPackage.out_of_scope?.length > 0 ? workPackage.out_of_scope.filter(item => item.trim()).length : 0}</span>
            </div>
            
            {/* Timesheet Code - Show for hourly billed work packages */}
            {workPackage.pricing_type === 'aufwand' && workPackage.timesheet_code && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Badge variant="outline" className="font-mono text-xs bg-primary/5 border-primary/20">
                      <span className="text-muted-foreground mr-1">{t('mandates:workPackageCard.code')}:</span>
                      <span className="font-semibold text-primary">{workPackage.timesheet_code}</span>
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="max-w-xs">
                    <p className="text-xs">
                      {t('mandates:workPackageCard.timesheetCodeTooltip')}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
            
            {/* Budget Status Badge */}
            <BudgetStatusBadge workPackage={workPackage} />
            
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{t('mandates:workPackageCard.activities')}: {done}/{total}</span>
              {workPackage.deadline && (
                <span>{new Date(workPackage.deadline).toLocaleDateString(dateLocale)}</span>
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
      className={`cursor-pointer transition-all hover:shadow-lg ${
        isDragging ? 'shadow-xl opacity-50' : ''
      }`} 
      onClick={handleClick}
    >
      <div {...listeners} className="drag-handle absolute top-2 right-2 p-1 hover:bg-gray-100 rounded">
        {/* Drag handle - only this area is draggable */}
        <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
      </div>
      <CardContent className="p-3 space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="font-medium text-sm text-legal-gray line-clamp-2">
            {workPackage.title}
          </h4>
        </div>
        {workPackage.description && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {workPackage.description}
          </p>
        )}
        
        {/* Add scope counts for non-MA template mode */}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{t('mandates:workPackageCard.inScope')}: {workPackage.in_scope?.length > 0 ? workPackage.in_scope.filter(item => item.trim()).length : 0}</span>
          <span>{t('mandates:workPackageCard.outOfScope')}: {workPackage.out_of_scope?.length > 0 ? workPackage.out_of_scope.filter(item => item.trim()).length : 0}</span>
        </div>
        
        {/* Timesheet Code */}
        {workPackage.pricing_type === 'aufwand' && workPackage.timesheet_code && (
          <Badge variant="outline" className="font-mono text-xs bg-primary/5 border-primary/20">
            <span className="text-muted-foreground mr-1">{t('mandates:workPackageCard.code')}:</span>
            <span className="font-semibold text-primary">{workPackage.timesheet_code}</span>
          </Badge>
        )}
        
        {/* Budget Status Badge */}
        <BudgetStatusBadge workPackage={workPackage} />
      </CardContent>
    </Card>
  );
}