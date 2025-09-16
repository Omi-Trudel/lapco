import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UniversalWorkPackageDrawer } from "@/components/shared/UniversalWorkPackageDrawer";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import { MoreHorizontal, Calendar, User, DollarSign } from "lucide-react";
import { StandardWorkPackage, StandardBucket } from "@/types/workpackage";
import { WorkPackageService } from "@/services/workPackageService";

interface Phase {
  id: string;
  name: string;
  assumptions: string;
  in_scope: string[];
  out_scope: string[];
}

interface WorkItem {
  id: string;
  phase_id: string;
  title: string;
  desc: string;
  fee_model: string;
  status: string;
  owner: string;
  due_date: string;
}

interface KanbanBoardProps {
  phases: Phase[];
  workItems: WorkItem[];
}

const statusColumns = [
  { id: "backlog", title: "Bucket 1", color: "bg-gray-100" },
  { id: "in_progress", title: "Bucket 2", color: "bg-blue-100" },
  { id: "review", title: "Bucket 3", color: "bg-yellow-100" },
  { id: "done", title: "Bucket 4", color: "bg-green-100" }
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

export function KanbanBoard({ phases, workItems }: KanbanBoardProps) {
  const [selectedWorkPackage, setSelectedWorkPackage] = useState<StandardWorkPackage | null>(null);
  const [items, setItems] = useState(workItems);

  // Convert legacy WorkItem to StandardWorkPackage
  const convertToStandardWorkPackage = (item: WorkItem): StandardWorkPackage => {
    return WorkPackageService.normalizeWorkPackage({
      id: item.id,
      title: item.title,
      description: item.desc,
      phase_id: item.phase_id,
      bucket_id: item.phase_id,
      position: 0,
      status: item.status as "open" | "in_progress" | "done",
      owner: item.owner,
      due_date: item.due_date,
      pricing_type: item.fee_model === 'Aufwand' ? 'aufwand' : 
                    item.fee_model === 'Festpreis' ? 'festpreis' : 'cap',
      currency: 'EUR',
      in_scope: [],
      out_of_scope: [],
      questions: [],
      assumptions: '',
      pricing_details: {
        currency: 'EUR',
        hourly_rates: {},
        total_amount: null,
        cap_amount: null
      }
    });
  };

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;
    
    if (source.droppableId === destination.droppableId) return;

    const newStatus = destination.droppableId.split('-')[1];
    
    setItems(prevItems =>
      prevItems.map(item =>
        item.id === draggableId
          ? { ...item, status: newStatus }
          : item
      )
    );
  };

  const getItemsByPhaseAndStatus = (phaseId: string, status: string) => {
    return items.filter(item => item.phase_id === phaseId && item.status === status);
  };

  return (
    <div className="space-y-8">
      <DragDropContext onDragEnd={handleDragEnd}>
        {phases.map((phase) => (
          <Card key={phase.id} className="shadow-card">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg text-legal-gray">{phase.name}</CardTitle>
                <Badge variant="outline">
                  {items.filter(item => item.phase_id === phase.id).length} Pakete
                </Badge>
              </div>
            </CardHeader>
            
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                {statusColumns.map((status) => (
                  <div key={status.id} className="space-y-3">
                    <div className={`p-3 rounded-lg ${status.color}`}>
                      <h4 className="font-medium text-sm text-legal-gray">
                        {status.title}
                      </h4>
                      <span className="text-xs text-muted-foreground">
                        {getItemsByPhaseAndStatus(phase.id, status.id).length} Elemente
                      </span>
                    </div>
                    
                    <Droppable droppableId={`${phase.id}-${status.id}`}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.droppableProps}
                          className={`min-h-[200px] space-y-2 transition-colors ${
                            snapshot.isDraggingOver ? 'bg-primary/5 rounded-lg' : ''
                          }`}
                        >
                          {getItemsByPhaseAndStatus(phase.id, status.id).map((item, index) => (
                            <Draggable key={item.id} draggableId={item.id} index={index}>
                              {(provided, snapshot) => (
                                <Card
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  className={`cursor-pointer transition-all hover:shadow-elevated ${
                                    snapshot.isDragging ? 'shadow-professional rotate-2' : ''
                                  }`}
                                  onClick={() => setSelectedWorkPackage(convertToStandardWorkPackage(item))}
                                >
                                  <CardContent className="p-4">
                                    <div className="space-y-3">
                                      <div className="flex items-start justify-between">
                                        <h5 className="font-medium text-sm text-legal-gray line-clamp-2">
                                          {item.title}
                                        </h5>
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          className="h-6 w-6 p-0"
                                        >
                                          <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                      </div>
                                      
                                      <p className="text-xs text-muted-foreground line-clamp-2">
                                        {item.desc}
                                      </p>
                                      
                                      <div className="flex items-center gap-2">
                                        <Badge 
                                          variant="outline" 
                                          className={`text-xs ${getFeeModelColor(item.fee_model)}`}
                                        >
                                          <DollarSign className="h-3 w-3 mr-1" />
                                          {item.fee_model}
                                        </Badge>
                                      </div>
                                      
                                      <div className="flex items-center justify-between text-xs">
                                        <div className="flex items-center gap-1 text-muted-foreground">
                                          <User className="h-3 w-3" />
                                          <span>{item.owner}</span>
                                        </div>
                                        
                                        <div className="flex items-center gap-1 text-muted-foreground">
                                          <Calendar className="h-3 w-3" />
                                          <span>{new Date(item.due_date).toLocaleDateString('de-DE')}</span>
                                        </div>
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>
                              )}
                            </Draggable>
                          ))}
                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </DragDropContext>
      
      {selectedWorkPackage && (
        <UniversalWorkPackageDrawer
          open={!!selectedWorkPackage}
          onClose={() => setSelectedWorkPackage(null)}
          workPackage={selectedWorkPackage}
          onSave={(updatedWorkPackage) => {
            // Convert back to legacy format and update
            const updatedItem: WorkItem = {
              id: updatedWorkPackage.id,
              phase_id: updatedWorkPackage.phase_id || updatedWorkPackage.bucket_id || '',
              title: updatedWorkPackage.title,
              desc: updatedWorkPackage.description,
              fee_model: updatedWorkPackage.pricing_type === 'aufwand' ? 'Aufwand' : 
                         updatedWorkPackage.pricing_type === 'festpreis' ? 'Festpreis' : 'Cap',
              status: updatedWorkPackage.status,
              owner: updatedWorkPackage.owner || '',
              due_date: updatedWorkPackage.deadline || updatedWorkPackage.due_date || ''
            };
            
            setItems(prevItems =>
              prevItems.map(item =>
                item.id === updatedItem.id ? updatedItem : item
              )
            );
            setSelectedWorkPackage(null);
          }}
          mode="template"
        />
      )}
    </div>
  );
}