import React, { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { 
  GripVertical, 
  Trash2, 
  Edit3, 
  CheckCircle, 
  Clock, 
  Circle, 
  Euro,
  Calendar,
  User,
  HelpCircle
} from 'lucide-react';
import { StandardWorkPackage } from '@/types/workpackage';
import { getPricingTypeLabel, getPricingTypeColor } from '@/constants/pricingTypes';
import { formatCurrency } from '@/lib/utils';

type CardVariant = 'template' | 'external' | 'mandate' | 'ma-template' | 'standard';
type CardSize = 'compact' | 'standard' | 'detailed';

interface UnifiedWorkPackageCardProps {
  workPackage: StandardWorkPackage;
  variant?: CardVariant;
  size?: CardSize;
  
  // Interaction handlers
  onEdit?: () => void;
  onDelete?: () => void;
  onClick?: () => void;
  
  // Display options
  readOnly?: boolean;
  showDeleteButton?: boolean;
  showDragHandle?: boolean;
  showStatusBadge?: boolean;
  showPricingBadge?: boolean;
  showScopeInfo?: boolean;
  showActivityCount?: boolean;
  
  // External mode props
  submission?: {
    id: string;
    status: string;
    submitted_at?: string;
  };
  
  // Activity data (for mandate mode)
  activities?: Array<{ status: 'open' | 'done' }>;
  
  // MA Template mode props
  phase?: { name: string };
  owner?: string;
  dueDate?: string;
}

const getFeeModelColor = (feeModel: string) => {
  return getPricingTypeColor(feeModel);
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'final':
      return (
        <Badge variant="default" className="bg-success text-success-foreground">
          <CheckCircle className="w-3 h-3 mr-1" />
          Final
        </Badge>
      );
    case 'draft':
      return (
        <Badge variant="outline" className="border-warning text-warning">
          <Clock className="w-3 h-3 mr-1" />
          Draft
        </Badge>
      );
    case 'open':
    default:
      return (
        <Badge variant="secondary" className="bg-muted text-muted-foreground">
          <Circle className="w-3 h-3 mr-1" />
          Open
        </Badge>
      );
  }
};

export function UnifiedWorkPackageCard({
  workPackage,
  variant = 'standard',
  size = 'standard',
  onEdit,
  onDelete,
  onClick,
  readOnly = false,
  showDeleteButton = true,
  showDragHandle = true,
  showStatusBadge = false,
  showPricingBadge = true,
  showScopeInfo = true,
  showActivityCount = false,
  submission,
  activities = [],
  phase,
  owner,
  dueDate
}: UnifiedWorkPackageCardProps) {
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
    disabled: readOnly || !showDragHandle
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleCardClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!readOnly && (onClick || onEdit)) {
      (onClick || onEdit)?.();
    }
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowDeleteDialog(true);
  };

  // Calculate activity progress
  const doneActivities = activities.filter(a => a.status === 'done').length;
  const totalActivities = activities.length;

  // Calculate scope counts
  const inScopeCount = workPackage.in_scope?.filter(item => item.trim()).length || 0;
  const outScopeCount = workPackage.out_of_scope?.filter(item => item.trim()).length || 0;

  // Get pricing info
  const pricingType = workPackage.pricing_type || workPackage.fee_model || workPackage.pricing || 'aufwand';

  const renderCompactContent = () => (
    <CardContent className="p-3">
      <div className="space-y-2">
        <div className="flex items-start justify-between">
          <h5 className="font-medium text-sm text-legal-gray line-clamp-2 flex-1">
            {workPackage.title}
          </h5>
          <div className="flex items-center gap-1 ml-2">
            {showDragHandle && !readOnly && (
              <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing">
                <div className="w-2 h-2 bg-muted-foreground rounded-full"></div>
              </div>
            )}
            {showDeleteButton && !readOnly && onDelete && (
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                onClick={handleDeleteClick}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {showStatusBadge && submission && getStatusBadge(submission.status)}
          {showPricingBadge && (
            <Badge variant="outline" className={`text-xs ${getFeeModelColor(pricingType)}`}>
              {pricingType}
            </Badge>
          )}
        </div>

        {showScopeInfo && (
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>In: {inScopeCount}</span>
            <span>Out: {outScopeCount}</span>
          </div>
        )}

        {/* Commercial data for all work packages */}
        {showScopeInfo && (
          <div className="flex items-center justify-between text-xs text-muted-foreground border-t pt-1.5 mt-1.5">
            <span>
              {pricingType === 'aufwand' && (
                <>
                  <span className="font-medium">Ind. Betrag:</span>{' '}
                  {workPackage.pricing_details?.indicative_amount 
                    ? formatCurrency(workPackage.pricing_details.indicative_amount)
                    : '—'}
                </>
              )}
              {pricingType === 'festpreis' && (
                <>
                  <span className="font-medium">Festpreis:</span>{' '}
                  {workPackage.pricing_details?.total_amount 
                    ? formatCurrency(workPackage.pricing_details.total_amount)
                    : '—'}
                </>
              )}
              {pricingType === 'cap' && (
                <>
                  <span className="font-medium">Cap:</span>{' '}
                  {workPackage.pricing_details?.cap_amount 
                    ? formatCurrency(workPackage.pricing_details.cap_amount)
                    : '—'}
                </>
              )}
            </span>
            <span>
              <span className="font-medium">Billed:</span>{' '}
              {workPackage.wip_total_billed 
                ? formatCurrency(workPackage.wip_total_billed)
                : '€0,00'}
            </span>
          </div>
        )}
      </div>
    </CardContent>
  );

  const renderStandardContent = () => (
    <CardContent className="p-4">
      <div className="space-y-3">
        <div className="flex items-start justify-between">
          <h5 className="font-medium text-sm text-legal-gray line-clamp-2 flex-1">
            {workPackage.title}
          </h5>
          <div className="flex items-center gap-1 ml-2">
            {showDragHandle && !readOnly && (
              <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing p-1 hover:bg-muted rounded">
                <GripVertical className="h-4 w-4 text-muted-foreground" />
              </div>
            )}
            {showDeleteButton && !readOnly && onDelete && (
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                onClick={handleDeleteClick}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            )}
          </div>
        </div>

        {workPackage.description && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {workPackage.description}
          </p>
        )}

        <div className="flex items-center gap-2 flex-wrap">
          {showStatusBadge && submission && getStatusBadge(submission.status)}
          {showPricingBadge && (
            <Badge variant="outline" className={`text-xs ${getFeeModelColor(pricingType)}`}>
              <Euro className="h-3 w-3 mr-1" />
              {pricingType}
            </Badge>
          )}
          {phase && (
            <Badge variant="outline" className="text-xs">
              {phase.name}
            </Badge>
          )}
        </div>

        {/* Work Package ID/Timesheet Code - Show for all work packages */}
        {workPackage.timesheet_code && (
          <div className="flex items-center gap-2 mt-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge variant="outline" className="font-mono text-xs bg-primary/5 border-primary/20 hover:bg-primary/10 cursor-help">
                    <span className="text-muted-foreground mr-1">Code:</span>
                    <span className="font-semibold text-primary">{workPackage.timesheet_code}</span>
                  </Badge>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="max-w-xs">
                  <p className="text-xs">
                    Eindeutige Kennung für dieses Arbeitspaket. Kanzleien müssen diesen Code in ihren Rechnungen verwenden.
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )}

        {/* Verantwortlicher from work package */}
        {workPackage.owner_id && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <User className="h-3 w-3" />
            <span>{workPackage.owner_id}</span>
          </div>
        )}

        {showScopeInfo && (
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>In Scope: {inScopeCount}</span>
            <span>Out of Scope: {outScopeCount}</span>
          </div>
        )}

        {/* Commercial data for all work packages */}
        {showScopeInfo && (
          <div className="flex items-center justify-between text-xs text-muted-foreground border-t pt-2 mt-1">
            <span>
              {pricingType === 'aufwand' && (
                <>
                  <span className="font-medium">Ind. Betrag:</span>{' '}
                  {workPackage.pricing_details?.indicative_amount 
                    ? formatCurrency(workPackage.pricing_details.indicative_amount)
                    : '—'}
                </>
              )}
              {pricingType === 'festpreis' && (
                <>
                  <span className="font-medium">Festpreis:</span>{' '}
                  {workPackage.pricing_details?.total_amount 
                    ? formatCurrency(workPackage.pricing_details.total_amount)
                    : '—'}
                </>
              )}
              {pricingType === 'cap' && (
                <>
                  <span className="font-medium">Cap:</span>{' '}
                  {workPackage.pricing_details?.cap_amount 
                    ? formatCurrency(workPackage.pricing_details.cap_amount)
                    : '—'}
                </>
              )}
            </span>
            <span>
              <span className="font-medium">Billed:</span>{' '}
              {workPackage.wip_total_billed 
                ? formatCurrency(workPackage.wip_total_billed)
                : '€0,00'}
            </span>
          </div>
        )}

        {showActivityCount && totalActivities > 0 && (
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Aktivitäten: {doneActivities}/{totalActivities}</span>
            {workPackage.deadline && (
              <span>{new Date(workPackage.deadline).toLocaleDateString('de-DE')}</span>
            )}
          </div>
        )}

        {(owner || dueDate) && (
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            {owner && (
              <div className="flex items-center gap-1">
                <User className="h-3 w-3" />
                <span>{owner}</span>
              </div>
            )}
            {dueDate && (
              <div className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                <span>{new Date(dueDate).toLocaleDateString('de-DE')}</span>
              </div>
            )}
          </div>
        )}

        {variant === 'external' && (
          <div className="flex justify-between items-center">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleCardClick}
              className="text-xs"
            >
              <Edit3 className="w-3 h-3 mr-1" />
              {submission?.status === 'final' ? 'View Details' : 'Edit'}
            </Button>
            
            {submission?.submitted_at && (
              <span className="text-xs text-muted-foreground">
                {new Date(submission.submitted_at).toLocaleDateString('de-DE')}
              </span>
            )}
          </div>
        )}
      </div>
    </CardContent>
  );

  const renderDetailedContent = () => (
    <CardContent className="p-4">
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <h4 className="font-medium text-base text-legal-gray">
            {workPackage.title}
          </h4>
          <div className="flex items-center gap-2">
            {showDragHandle && !readOnly && (
              <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing p-1 hover:bg-muted rounded">
                <GripVertical className="h-4 w-4 text-muted-foreground" />
              </div>
            )}
            {showDeleteButton && !readOnly && onDelete && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                onClick={handleDeleteClick}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {workPackage.description && (
          <p className="text-sm text-muted-foreground">
            {workPackage.description}
          </p>
        )}

        <div className="flex items-center gap-2 flex-wrap">
          {showStatusBadge && submission && getStatusBadge(submission.status)}
          {showPricingBadge && (
            <Badge variant="outline" className={`text-sm ${getFeeModelColor(pricingType)}`}>
              <Euro className="h-4 w-4 mr-1" />
              {pricingType}
            </Badge>
          )}
        </div>

        {showScopeInfo && (
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="text-muted-foreground">
              <span className="font-medium">In Scope:</span> {inScopeCount} Punkte
            </div>
            <div className="text-muted-foreground">
              <span className="font-medium">Out of Scope:</span> {outScopeCount} Punkte
            </div>
          </div>
        )}

        {/* Commercial data for all work packages */}
        {showScopeInfo && (
          <div className="flex items-center justify-between text-sm text-muted-foreground border-t pt-2 mt-2">
            <span>
              {pricingType === 'aufwand' && (
                <>
                  <span className="font-medium">Ind. Betrag:</span>{' '}
                  {workPackage.pricing_details?.indicative_amount 
                    ? formatCurrency(workPackage.pricing_details.indicative_amount)
                    : '—'}
                </>
              )}
              {pricingType === 'festpreis' && (
                <>
                  <span className="font-medium">Festpreis:</span>{' '}
                  {workPackage.pricing_details?.total_amount 
                    ? formatCurrency(workPackage.pricing_details.total_amount)
                    : '—'}
                </>
              )}
              {pricingType === 'cap' && (
                <>
                  <span className="font-medium">Cap:</span>{' '}
                  {workPackage.pricing_details?.cap_amount 
                    ? formatCurrency(workPackage.pricing_details.cap_amount)
                    : '—'}
                </>
              )}
            </span>
            <span>
              <span className="font-medium">Billed:</span>{' '}
              {workPackage.wip_total_billed 
                ? formatCurrency(workPackage.wip_total_billed)
                : '€0,00'}
            </span>
          </div>
        )}
      </div>
    </CardContent>
  );

  const getContent = () => {
    switch (size) {
      case 'compact':
        return renderCompactContent();
      case 'detailed':
        return renderDetailedContent();
      default:
        return renderStandardContent();
    }
  };

  return (
    <>
      <Card
        ref={setNodeRef}
        style={style}
        className={`cursor-pointer transition-all hover:shadow-lg ${
          isDragging ? 'shadow-xl opacity-50' : ''
        } ${readOnly ? 'cursor-default' : ''}`}
        onClick={handleCardClick}
      >
        {getContent()}
      </Card>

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
                onDelete?.();
                setShowDeleteDialog(false);
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Löschen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}