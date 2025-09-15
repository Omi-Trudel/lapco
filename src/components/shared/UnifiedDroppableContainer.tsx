import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2 } from 'lucide-react';
import { StandardWorkPackage } from '@/types/workpackage';

type ContainerVariant = 'phase' | 'bucket' | 'status' | 'column';
type ContainerSize = 'compact' | 'standard' | 'wide';

interface ContainerConfig {
  id: string;
  title: string;
  color?: string;
  position?: number;
}

interface UnifiedDroppableContainerProps {
  container: ContainerConfig;
  items: StandardWorkPackage[];
  variant?: ContainerVariant;
  size?: ContainerSize;
  
  // Interaction handlers
  onAddItem?: () => void;
  onEditContainer?: () => void;
  onDeleteContainer?: () => void;
  
  // Display options
  readOnly?: boolean;
  showAddButton?: boolean;
  showDeleteButton?: boolean;
  showItemCount?: boolean;
  canDeleteContainer?: boolean;
  
  // Layout options
  minHeight?: number | string;
  
  // Children components
  children?: React.ReactNode;
  renderItem?: (item: StandardWorkPackage, index: number) => React.ReactNode;
}

export function UnifiedDroppableContainer({
  container,
  items,
  variant = 'phase',
  size = 'standard',
  onAddItem,
  onEditContainer,
  onDeleteContainer,
  readOnly = false,
  showAddButton = true,
  showDeleteButton = false,
  showItemCount = true,
  canDeleteContainer = true,
  minHeight = 400,
  children,
  renderItem
}: UnifiedDroppableContainerProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: container.id,
  });

  const getContainerStyles = () => {
    const baseStyles = "transition-all";
    const sizeStyles = {
      compact: "w-64",
      standard: "w-80", 
      wide: "w-96"
    };
    
    return `${baseStyles} ${sizeStyles[size]}`;
  };

  const getDropZoneStyles = () => {
    const heightStyle = typeof minHeight === 'number' ? `min-h-[${minHeight}px]` : minHeight;
    const baseStyles = `space-y-3 transition-colors rounded-lg p-2 ${heightStyle}`;
    
    if (isOver) {
      return `${baseStyles} bg-primary/5 border-2 border-primary/20 border-dashed`;
    }
    return baseStyles;
  };

  const getCardStyles = () => {
    if (container.color) {
      return `h-full ${container.color} border-2`;
    }
    return "h-full bg-card border shadow-card";
  };

  const renderHeader = () => (
    <CardHeader className="pb-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 
            className={`text-lg text-legal-gray font-semibold ${
              !readOnly && onEditContainer ? 'cursor-pointer hover:text-primary' : ''
            }`}
            onClick={() => !readOnly && onEditContainer?.()}
          >
            {container.title}
          </h3>
          {showItemCount && (
            <Badge variant="outline">
              {items.length}
            </Badge>
          )}
        </div>
        
        <div className="flex items-center gap-1">
          {showDeleteButton && !readOnly && canDeleteContainer && onDeleteContainer && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 text-destructive hover:text-destructive"
              onClick={onDeleteContainer}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>
      
      {showAddButton && !readOnly && onAddItem && (
        <Button 
          variant="outline" 
          size="sm" 
          onClick={onAddItem}
          className="w-full"
        >
          <Plus className="h-4 w-4 mr-2" />
          {variant === 'phase' ? 'Arbeitspaket hinzufügen' : 
           variant === 'bucket' ? 'Element hinzufügen' : 
           'Neu'}
        </Button>
      )}
    </CardHeader>
  );

  const renderContent = () => (
    <CardContent className="pt-0">
      <div
        ref={setNodeRef}
        className={getDropZoneStyles()}
      >
        {children ? (
          children
        ) : renderItem ? (
          <SortableContext items={items.map(item => item.id)} strategy={verticalListSortingStrategy}>
            {items.map((item, index) => renderItem(item, index))}
          </SortableContext>
        ) : (
          <SortableContext items={items.map(item => item.id)} strategy={verticalListSortingStrategy}>
            {items.map((item, index) => (
              <div key={item.id} className="p-2 bg-background border rounded">
                {item.title}
              </div>
            ))}
          </SortableContext>
        )}
      </div>
    </CardContent>
  );

  // Compact variant - no card wrapper
  if (variant === 'status' || size === 'compact') {
    return (
      <div className={getContainerStyles()}>
        <div className="space-y-3">
          <div className={`p-3 rounded-lg ${container.color || 'bg-muted/50'}`}>
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-sm text-legal-gray">
                {container.title}
              </h4>
              {showItemCount && (
                <span className="text-xs text-muted-foreground">
                  {items.length} Elemente
                </span>
              )}
            </div>
          </div>
          
          <div
            ref={setNodeRef}
            className={getDropZoneStyles()}
          >
            {children || (renderItem ? (
              <SortableContext items={items.map(item => item.id)} strategy={verticalListSortingStrategy}>
                {items.map((item, index) => renderItem(item, index))}
              </SortableContext>
            ) : null)}
          </div>
        </div>
      </div>
    );
  }

  // Standard card-based container
  return (
    <div className={getContainerStyles()}>
      <Card className={getCardStyles()}>
        {renderHeader()}
        {renderContent()}
      </Card>
    </div>
  );
}