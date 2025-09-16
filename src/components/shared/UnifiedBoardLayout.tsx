import React from 'react';
import { DndContext, DragEndEvent, DragOverEvent, DragStartEvent, DragOverlay } from '@dnd-kit/core';
import { SortableContext } from '@dnd-kit/sortable';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Save, Download } from 'lucide-react';
import { StandardWorkPackage, StandardBucket } from '@/types/workpackage';

type BoardLayoutVariant = 'kanban' | 'phases' | 'buckets' | 'template';
type BoardOrientation = 'horizontal' | 'vertical';

interface BoardData {
  containers: Array<{
    id: string;
    title: string;
    color?: string;
    position?: number;
  }>;
  items: StandardWorkPackage[];
}

interface UnifiedBoardLayoutProps {
  data: BoardData;
  variant?: BoardLayoutVariant;
  orientation?: BoardOrientation;
  
  // Header configuration
  title?: string;
  subtitle?: string;
  showSaveButton?: boolean;
  showExportButton?: boolean;
  saveButtonText?: string;
  
  // Interaction handlers
  onSave?: () => void;
  onExport?: () => void;
  onDragStart?: (event: DragStartEvent) => void;
  onDragOver?: (event: DragOverEvent) => void;
  onDragEnd?: (event: DragEndEvent) => void;
  
  // Display options
  readOnly?: boolean;
  hasChanges?: boolean;
  
  // Layout options
  containerSpacing?: 'tight' | 'normal' | 'wide';
  forceHorizontal?: boolean;
  
  // Custom rendering
  renderContainer?: (container: any, items: StandardWorkPackage[]) => React.ReactNode;
  renderItem?: (item: StandardWorkPackage) => React.ReactNode;
  renderDragOverlay?: React.ReactNode;
  
  // Children for custom content
  children?: React.ReactNode;
}

export function UnifiedBoardLayout({
  data,
  variant = 'kanban',
  orientation = 'horizontal',
  title,
  subtitle,
  showSaveButton = true,
  showExportButton = false,
  saveButtonText = 'Speichern',
  onSave,
  onExport,
  onDragStart,
  onDragOver,
  onDragEnd,
  readOnly = false,
  hasChanges = false,
  containerSpacing = 'normal',
  forceHorizontal = false,
  renderContainer,
  renderItem,
  renderDragOverlay,
  children
}: UnifiedBoardLayoutProps) {
  
  const getLayoutStyles = () => {
    const spacingStyles = {
      tight: 'gap-2',
      normal: 'gap-4', 
      wide: 'gap-6'
    };

    if (forceHorizontal || (orientation === 'horizontal' && variant === 'kanban')) {
      // True horizontal Kanban layout with scroll
      return `flex ${spacingStyles[containerSpacing]} overflow-x-auto`;
    }
    
    if (orientation === 'vertical') {
      // For vertical orientation, use flex-col
      return `flex flex-col ${spacingStyles[containerSpacing]}`;
    }
    
    // For horizontal orientation, use CSS Grid for equal-width columns
    const containerCount = data.containers?.length || 0;
    let gridCols = 'grid-cols-1';
    
    if (containerCount >= 4) {
      gridCols = 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';
    } else if (containerCount === 3) {
      gridCols = 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
    } else if (containerCount === 2) {
      gridCols = 'grid-cols-1 md:grid-cols-2';
    }
    
    return `grid ${gridCols} ${spacingStyles[containerSpacing]}`;
  };

  const getItemsByContainer = (containerId: string) => {
    return (data.items || []).filter(item => {
      if (!item) return false;
      
      // Handle different property names for container assignment
      return item.phase_id === containerId || 
             item.bucket_id === containerId || 
             item.status === containerId;
    });
  };

  const renderHeader = () => {
    if (!title && !showSaveButton && !showExportButton) return null;
    
    return (
      <div className="flex items-center justify-between mb-6">
        <div>
          {title && (
            <h1 className="text-2xl font-bold text-legal-gray">{title}</h1>
          )}
          {subtitle && (
            <p className="text-muted-foreground mt-1">{subtitle}</p>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {showExportButton && onExport && (
            <Button
              variant="outline"
              onClick={onExport}
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Export
            </Button>
          )}
          
          {showSaveButton && !readOnly && onSave && (
            <Button
              onClick={onSave}
              disabled={!hasChanges}
              className="flex items-center gap-2"
            >
              <Save className="h-4 w-4" />
              {saveButtonText}
            </Button>
          )}
        </div>
      </div>
    );
  };

  const renderBoard = () => {
    if (children) {
      return children;
    }

    const boardContent = (
      <div className={getLayoutStyles()}>
        {data.containers?.filter(container => container != null).map((container) => {
          if (!container || !container.id) {
            console.warn('Invalid container found:', container);
            return null;
          }
          
          const containerItems = getItemsByContainer(container.id);
          
          if (renderContainer) {
            return renderContainer(container, containerItems);
          }
          
          const containerClasses = forceHorizontal || (orientation === 'horizontal' && variant === 'kanban')
            ? "flex-shrink-0 w-80 min-w-80" // Fixed width for horizontal scroll
            : "";
          
          return (
            <div key={container.id} className={containerClasses}>
              <Card className="p-4 h-fit">
                <h3 className="font-semibold text-legal-gray mb-4">
                  {container.title || 'Untitled Container'}
                </h3>
                <div className="space-y-2">
                  {containerItems?.map((item) => {
                    if (!item || !item.id) {
                      console.warn('Invalid item found:', item);
                      return null;
                    }
                    
                    if (renderItem) {
                      return renderItem(item);
                    }
                    return (
                      <div key={item.id} className="p-2 bg-background border rounded">
                        {item.title || 'Untitled Item'}
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>
          );
        })}
      </div>
    );

    // Wrap in ScrollArea for better scroll experience when forceHorizontal
    if (forceHorizontal || (orientation === 'horizontal' && variant === 'kanban')) {
      return (
        <ScrollArea className="w-full">
          {boardContent}
        </ScrollArea>
      );
    }
    
    return boardContent;
  };

  // If no drag handlers provided, render without DndContext
  if (!onDragStart && !onDragOver && !onDragEnd) {
    return (
      <div className="space-y-6">
        {renderHeader()}
        {renderBoard()}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {renderHeader()}
      
      <DndContext
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
      >
        <SortableContext items={data.items?.filter(item => item?.id).map(item => item.id) || []}>
          {renderBoard()}
        </SortableContext>
        
        {renderDragOverlay && (
          <DragOverlay>
            {renderDragOverlay}
          </DragOverlay>
        )}
      </DndContext>
    </div>
  );
}