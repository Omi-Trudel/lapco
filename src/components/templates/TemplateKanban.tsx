import { useState } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FolderOpen, Copy, Trash2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface Template {
  id: string;
  name: string;
  description?: string;
  phases: any;
  type: 'system' | 'company';
}

interface TemplateKanbanProps {
  systemTemplates: any[];
  companyTemplates: any[];
  selectedOrganization: string | null;
  isSystemAdmin: boolean;
  userId?: string;
  onRefresh: () => void;
}

export function TemplateKanban({
  systemTemplates,
  companyTemplates,
  selectedOrganization,
  isSystemAdmin,
  userId,
  onRefresh
}: TemplateKanbanProps) {
  const [isDragging, setIsDragging] = useState(false);

  const onDragStart = () => {
    setIsDragging(true);
  };

  const onDragEnd = async (result: DropResult) => {
    setIsDragging(false);
    
    const { destination, source, draggableId } = result;

    // If dropped outside a droppable area or in the same position
    if (!destination || 
        (destination.droppableId === source.droppableId && 
         destination.index === source.index)) {
      return;
    }

    // Only allow moving from system to company templates
    if (source.droppableId === 'system-templates' && 
        destination.droppableId === 'company-templates') {
      
      if (!selectedOrganization || selectedOrganization === 'all') {
        console.log('Bitte wählen Sie eine Organisation aus');
        return;
      }

      const template = systemTemplates.find(t => t.id === draggableId);
      if (!template) return;

      try {
        const { error } = await supabase
          .from('company_templates')
          .insert({
            organization_id: selectedOrganization,
            name: template.name,
            description: template.description,
            phases: template.phases,
            created_by: userId
          });

        if (error) {
          console.log('Fehler beim Kopieren der Vorlage');
        } else {
          console.log('Vorlage erfolgreich kopiert');
          onRefresh();
        }
      } catch (error) {
        console.log('Fehler beim Kopieren der Vorlage');
      }
    } else if (source.droppableId === 'company-templates' && 
               destination.droppableId === 'system-templates') {
      console.log('Firmenvorlagen können nicht zu Systemvorlagen verschoben werden');
    }
  };

  const renderTemplate = (template: any, index: number, type: 'system' | 'company') => (
    <Draggable 
      key={template.id} 
      draggableId={template.id} 
      index={index}
      isDragDisabled={type === 'company' || (!isSystemAdmin && type === 'system')}
    >
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`mb-3 ${snapshot.isDragging ? 'rotate-2' : ''}`}
        >
          <Card className={`${snapshot.isDragging ? 'shadow-lg' : ''} ${
            type === 'system' && isSystemAdmin ? 'cursor-grab active:cursor-grabbing' : ''
          }`}>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <FolderOpen className="h-4 w-4" />
                  {template.name}
                </div>
                {type === 'system' && isSystemAdmin && (
                  <div className="flex items-center gap-1">
                    {selectedOrganization && selectedOrganization !== 'all' && (
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          copySystemTemplate(template);
                        }}
                        className="h-6 px-2"
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    )}
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm('Sind Sie sicher, dass Sie diese Systemvorlage löschen möchten?')) {
                          deleteSystemTemplate(template.id);
                        }
                      }}
                      className="h-6 px-2 text-destructive hover:text-destructive-foreground hover:bg-destructive"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-xs text-muted-foreground mb-1">
                {template.description}
              </p>
              <p className="text-xs text-muted-foreground">
                {Array.isArray(template.phases) ? template.phases.length : (template.phases ? Object.keys(template.phases).length : 0)} Phasen
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </Draggable>
  );

  const copySystemTemplate = async (template: any) => {
    if (!selectedOrganization || selectedOrganization === 'all') return;

    try {
      const { error } = await supabase
        .from('company_templates')
        .insert({
          organization_id: selectedOrganization,
          name: template.name,
          description: template.description,
          phases: template.phases,
          created_by: userId
        });

      if (!error) {
        onRefresh();
        console.log('Vorlage erfolgreich kopiert');
      } else {
        console.log('Fehler beim Kopieren der Vorlage');
      }
    } catch (error) {
      console.log('Fehler beim Kopieren der Vorlage');
    }
  };

  const deleteSystemTemplate = async (templateId: string) => {
    if (!isSystemAdmin) return;

    try {
      const { error } = await supabase
        .from('system_templates')
        .delete()
        .eq('id', templateId);

      if (!error) {
        onRefresh();
        console.log('Systemvorlage erfolgreich gelöscht');
      } else {
        console.log('Fehler beim Löschen der Systemvorlage');
      }
    } catch (error) {
      console.log('Fehler beim Löschen der Systemvorlage');
    }
  };

  const deleteAllSystemTemplates = async () => {
    if (!isSystemAdmin) return;

    try {
      const { error } = await supabase
        .from('system_templates')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all records

      if (!error) {
        onRefresh();
        console.log('Alle Systemvorlagen erfolgreich gelöscht');
      } else {
        console.log('Fehler beim Löschen aller Systemvorlagen');
      }
    } catch (error) {
      console.log('Fehler beim Löschen aller Systemvorlagen');
    }
  };

  return (
    <DragDropContext onDragStart={onDragStart} onDragEnd={onDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-[600px]">
        {/* System Templates Column */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-center flex-1">
              System Templates ({systemTemplates.length})
            </h3>
            {isSystemAdmin && systemTemplates.length > 0 && (
              <Button 
                variant="destructive"
                size="sm"
                onClick={() => {
                  if (confirm('Sind Sie sicher, dass Sie ALLE Systemvorlagen löschen möchten? Diese Aktion kann nicht rückgängig gemacht werden.')) {
                    deleteAllSystemTemplates();
                  }
                }}
                className="ml-2"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Alle löschen
              </Button>
            )}
          </div>
          <Droppable droppableId="system-templates" isDropDisabled={true}>
            {(provided, snapshot) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`flex-1 p-4 rounded-lg border-2 border-dashed transition-all duration-300 ${
                  snapshot.isDraggingOver 
                    ? 'border-primary bg-gradient-to-br from-primary/5 to-primary/10 shadow-lg scale-[1.01]' 
                    : 'border-border bg-card hover:border-primary/50'
                } overflow-y-auto`}
              >
                {systemTemplates.map((template, index) => 
                  renderTemplate(template, index, 'system')
                )}
                {provided.placeholder}
                {systemTemplates.length === 0 && (
                  <div className="text-center text-muted-foreground py-8 animate-fade-in">
                    <div className="space-y-2">
                      <div className="text-4xl">📋</div>
                      <p>Keine Systemvorlagen verfügbar</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </Droppable>
        </div>

        {/* Company Templates Column */}
        <div className="flex flex-col">
          <h3 className="text-lg font-semibold mb-4 text-center">
            Company Templates ({companyTemplates.length})
          </h3>
          <Droppable droppableId="company-templates">
            {(provided, snapshot) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`flex-1 p-4 rounded-lg border-2 border-dashed transition-all duration-300 ${
                  snapshot.isDraggingOver 
                    ? 'border-primary bg-gradient-to-br from-primary/5 to-primary/10 shadow-lg scale-[1.01]' 
                    : 'border-border bg-card hover:border-primary/50'
                } overflow-y-auto`}
              >
                {companyTemplates.map((template, index) => 
                  renderTemplate(template, index, 'company')
                )}
                {provided.placeholder}
                {companyTemplates.length === 0 && (
                  <div className="text-center text-muted-foreground py-8 animate-fade-in">
                    <div className="space-y-2">
                      <div className="text-4xl">🏢</div>
                      <p>
                        {selectedOrganization && selectedOrganization !== 'all' 
                          ? 'Noch keine Firmenvorlagen vorhanden. Ziehen Sie Systemvorlagen hierher.'
                          : 'Bitte wählen Sie eine Organisation aus'
                        }
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </Droppable>
        </div>
      </div>
      
      {isSystemAdmin && (
        <div className="mt-4 p-4 bg-gradient-to-r from-primary/5 to-primary/10 rounded-lg border border-primary/20 animate-fade-in">
          <div className="flex items-start gap-3">
            <div className="text-2xl">💡</div>
            <div>
              <p className="text-sm font-medium text-foreground">
                <strong>Tipp:</strong> Ziehen Sie Systemvorlagen in den rechten Bereich, um sie als Firmenvorlagen zu kopieren.
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Drag & Drop zwischen den Spalten um Templates zu übertragen.
              </p>
            </div>
          </div>
        </div>
      )}
    </DragDropContext>
  );
}