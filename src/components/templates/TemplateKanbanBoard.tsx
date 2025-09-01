import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DeleteConfirmationDialog } from '@/components/ui/delete-confirmation-dialog';
import { 
  DndContext, 
  DragEndEvent, 
  DragOverlay, 
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
  useDroppable,
  useDraggable
} from '@dnd-kit/core';
import { Copy, Plus, Edit, Trash2, FileText, Building2, User, CheckCircle } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { toast } from 'sonner';

interface Template {
  id: string;
  name: string;
  description: string | null;
  status: string;
  status_template: string;
  mandate_type: string;
  created_at: string;
  created_by?: string;
  owner_id?: string;
  organization_id?: string;
  source_system_template_id?: string;
  source_company_template_id?: string;
  phases: any;
  owner?: {
    display_name: string;
  } | null;
  owner_name?: string;
}

interface KanbanColumnProps {
  title: string;
  icon: any;
  templates: Template[];
  columnId: string;
  canDrop: boolean;
  canCreate: boolean;
  onEdit?: (template: Template) => void;
  onDelete?: (templateId: string) => void;
  onCreate?: () => void;
  mode?: 'admin' | 'rfp-creation';
  onTemplateSelect?: (template: Template) => void;
  selectedTemplateId?: string;
}

const DraggableTemplateCard = ({ template }: { template: Template }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: template.id,
    data: { template },
    disabled: template.status_template === 'closed' // Disable dragging for closed status
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      {...(template.status_template === 'active' ? listeners : {})} 
      {...(template.status_template === 'active' ? attributes : {})}
      className={`${isDragging ? 'opacity-50' : ''} ${template.status_template === 'closed' ? 'cursor-not-allowed' : ''}`}
    >
      <Card className={`mb-3 hover:shadow-md transition-shadow ${template.status_template === 'closed' ? 'opacity-60 cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'}`}>
        <CardContent className="p-4">
          <div className="flex justify-between items-start mb-2">
            <h4 className="font-medium text-sm">{template.name}</h4>
            <div className="flex gap-1 hidden">
              <Badge variant="secondary" className="text-xs">
                {template.status}
              </Badge>
              <Badge variant={template.status_template === 'active' ? 'default' : 'destructive'} className="text-xs">
                {template.status_template}
              </Badge>
            </div>
          </div>
          {template.description && (
            <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
              {template.description}
            </p>
          )}
          <div className="flex justify-between items-center mb-2">
            <Badge variant="outline" className="text-xs">
              {template.mandate_type}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {new Date(template.created_at).toLocaleDateString()}
            </span>
          </div>
          {(template.owner_name || template.owner?.display_name) && (
            <div className="text-xs text-muted-foreground">
              <User className="h-3 w-3 inline mr-1" />
              Owner: {template.owner_name || template.owner?.display_name}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

const TemplateCard = ({ template }: { template: Template }) => (
  <Card className={`mb-3 hover:shadow-md transition-shadow ${template.status_template === 'closed' ? 'opacity-60' : ''}`}>
    <CardContent className="p-4">
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-medium text-sm">{template.name}</h4>
        <div className="flex gap-1">
          <Badge variant="secondary" className="text-xs">
            {template.status}
          </Badge>
          <Badge variant={template.status_template === 'active' ? 'default' : 'destructive'} className="text-xs">
            {template.status_template}
          </Badge>
        </div>
      </div>
      {template.description && (
        <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
          {template.description}
        </p>
      )}
      <div className="flex justify-between items-center mb-2">
        <Badge variant="outline" className="text-xs">
          {template.mandate_type}
        </Badge>
        <span className="text-xs text-muted-foreground">
          {new Date(template.created_at).toLocaleDateString()}
        </span>
      </div>
      {(template.owner_name || template.owner?.display_name) && (
        <div className="text-xs text-muted-foreground">
          <User className="h-3 w-3 inline mr-1" />
          Owner: {template.owner_name || template.owner?.display_name}
        </div>
      )}
    </CardContent>
  </Card>
);

const KanbanColumn = ({ 
  title, 
  icon: Icon, 
  templates, 
  columnId, 
  canDrop, 
  canCreate, 
  onEdit, 
  onDelete, 
  onCreate,
  mode,
  onTemplateSelect,
  selectedTemplateId
}: KanbanColumnProps) => {
  const { isOver, setNodeRef } = useDroppable({
    id: columnId,
  });

  const style = {
    backgroundColor: isOver ? 'rgba(59, 130, 246, 0.1)' : undefined,
  };

  return (
    <div className="flex-1 min-h-[600px]" ref={setNodeRef} style={style}>
      <Card className="h-full">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-base">
            <Icon className="h-5 w-5" />
            {title}
            <Badge variant="secondary" className="ml-auto">
              {templates.length}
            </Badge>
          </CardTitle>
          {canCreate && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onCreate}
              className="w-full"
            >
              <Plus className="h-4 w-4 mr-2" />
              Neue Vorlage
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-2 max-h-[500px] overflow-y-auto">
          {templates.map((template) => (
            <div key={template.id} className="group relative">
              {/* Use draggable version for system templates and company templates that users can copy */}
              {(columnId === 'system' || columnId === 'company') ? (
                <div className={`relative ${selectedTemplateId === template.id ? 'ring-2 ring-primary ring-offset-2' : ''}`}>
                  <DraggableTemplateCard template={template} />
                </div>
              ) : (
                <div className={`relative ${selectedTemplateId === template.id ? 'ring-2 ring-primary ring-offset-2' : ''}`}>
                  <TemplateCard template={template} />
                </div>
              )}
              
              {/* Show admin buttons in admin mode or Select button in RFP creation mode */}
              {mode === 'admin' && (onEdit || onDelete) && (
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-background border rounded p-1 shadow-sm">
                  <div className="flex gap-1">
                    {onEdit && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => onEdit(template)}
                        className="h-6 w-6 p-0"
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                    )}
                    {onDelete && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => onDelete(template.id)}
                        className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
              )}
              
              {/* Show Select button only in RFP creation mode for company and personal templates */}
              {mode === 'rfp-creation' && (columnId === 'company' || columnId === 'personal') && onTemplateSelect && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => onTemplateSelect(template)}
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0 bg-background border shadow-sm"
                      >
                        <CheckCircle className="h-3 w-3" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Select</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
          ))}
          {templates.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Keine Vorlagen vorhanden</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

const CreateTemplateDialog = ({ 
  open, 
  onOpenChange, 
  onSubmit, 
  type,
  editingTemplate,
  isEditMode,
  navigate 
}: { 
  open: boolean; 
  onOpenChange: (open: boolean) => void; 
  onSubmit: (data: any) => void;
  type: 'system' | 'company' | 'personal';
  editingTemplate?: Template | null;
  isEditMode?: boolean;
  navigate: (path: string) => void;
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    mandate_type: 'contract',
    status: 'active',
    status_template: 'active',
    owner_id: ''
  });
  const [users, setUsers] = useState<any[]>([]);
  const [matterTypes, setMatterTypes] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Populate form when editing
  useEffect(() => {
    if (isEditMode && editingTemplate) {
      setFormData({
        name: editingTemplate.name || '',
        description: editingTemplate.description || '',
        mandate_type: editingTemplate.mandate_type || 'contract',
        status: editingTemplate.status || 'active',
        status_template: editingTemplate.status_template || 'active',
        owner_id: editingTemplate.owner_id || editingTemplate.created_by || ''
      });
    } else {
      setFormData({ name: '', description: '', mandate_type: 'contract', status: 'active', status_template: 'active', owner_id: '' });
    }
  }, [isEditMode, editingTemplate, open]);

  // Fetch users and matter types when dialog opens
  useEffect(() => {
    if (open) {
      const fetchData = async () => {
        setLoadingUsers(true);
        try {
          // Fetch users
          const { data: usersData, error: usersError } = await supabase
            .from('profiles')
            .select('user_id, display_name')
            .order('display_name', { ascending: true });
          
          if (usersError) throw usersError;
          setUsers(usersData || []);

          // Fetch matter types
          const { data: matterTypesData, error: matterTypesError } = await supabase
            .from('matter_types')
            .select('*')
            .order('matter_name', { ascending: true });
          
          if (matterTypesError) throw matterTypesError;
          setMatterTypes(matterTypesData || []);
        } catch (error) {
          console.error('Error fetching data:', error);
        } finally {
          setLoadingUsers(false);
        }
      };
      fetchData();
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('=== FORM SUBMIT DEBUG ===');
    console.log('Form data being submitted:', formData);
    console.log('Is edit mode:', isEditMode);
    console.log('Editing template:', editingTemplate);
    
    try {
      await onSubmit(formData);
      console.log('Template saved successfully');
      
      // Show success message
      toast.success(isEditMode ? 'Vorlage erfolgreich aktualisiert' : 'Vorlage erfolgreich erstellt');
      
      // For edit mode, keep dialog open - the parent will refresh the data
      if (!isEditMode) {
        // For new templates, reset form and close dialog
        setFormData({ name: '', description: '', mandate_type: 'contract', status: 'active', status_template: 'active', owner_id: '' });
        onOpenChange(false);
      }
    } catch (error) {
      console.error('Error saving template:', error);
      toast.error(isEditMode ? 'Fehler beim Aktualisieren der Vorlage' : 'Fehler beim Erstellen der Vorlage');
    }
  };

  const handleGoToTemplate = async (templateData: any) => {
    try {
      // First create the template if it doesn't exist
      if (!isEditMode) {
        await onSubmit(templateData);
      }
      
      // Navigate to MA Template page
      navigate('/ma-template');
      toast.success('Navigating to M&A Template Board');
    } catch (error) {
      console.error('Error creating template:', error);
      toast.error('Error creating template');
    }
  };

  const handlePopulateMATemplate = async (templateId: string) => {
    try {
      // Create standard M&A workflow data structure
      const maWorkflowData = {
        phases: [
          {
            id: 'preparation',
            title: 'Phase 1: Vorbereitung',
            position: 0,
            color: 'bg-blue-100 border-blue-200'
          },
          {
            id: 'due-diligence',
            title: 'Phase 2: Due Diligence',
            position: 1,
            color: 'bg-green-100 border-green-200'
          },
          {
            id: 'negotiation',
            title: 'Phase 3: Verhandlung',
            position: 2,
            color: 'bg-yellow-100 border-yellow-200'
          },
          {
            id: 'signing',
            title: 'Phase 4: Signing',
            position: 3,
            color: 'bg-orange-100 border-orange-200'
          },
          {
            id: 'closing',
            title: 'Phase 5: Closing',
            position: 4,
            color: 'bg-purple-100 border-purple-200'
          },
          {
            id: 'post-closing',
            title: 'Phase 6: Post-Closing',
            position: 5,
            color: 'bg-gray-100 border-gray-200'
          }
        ],
        workPackages: [
          {
            id: 'prep-1',
            title: 'Mandats-Kickoff & Governance',
            description: 'Projektplan, Kommunikationsregeln, Risiko-Register',
            fee_model: 'Aufwand',
            bucket_id: 'preparation',
            position: 0
          },
          {
            id: 'prep-2',
            title: 'Mandats-Scoping & Budget/AFA-Rahmen',
            description: 'Leistungsrahmen, Phasen-Budget, AFA-Design',
            fee_model: 'Festpreis',
            bucket_id: 'preparation',
            position: 1
          },
          {
            id: 'dd-1',
            title: 'DD-Planung & Checklisten',
            description: 'Scopes pro Werkstrom, Materialitäts-Schwellen',
            fee_model: 'Festpreis',
            bucket_id: 'due-diligence',
            position: 0
          },
          {
            id: 'dd-2',
            title: 'Corporate & Cap Table Review',
            description: 'Satzung, Beteiligungen, Optionen',
            fee_model: 'Aufwand',
            bucket_id: 'due-diligence',
            position: 1
          }
        ]
      };

      // Update template with M&A workflow data
      const { error: updateError } = await supabase
        .from('company_templates')
        .update({ 
          phases: maWorkflowData,
          updated_at: new Date().toISOString()
        })
        .eq('id', templateId);

      if (updateError) throw updateError;

      // Navigate to template workflow board
      navigate(`/ma-template`);
      toast.success('M&A Template populated with standard workflow');
    } catch (error) {
      console.error('Error populating M&A template:', error);
      toast.error('Error populating M&A template');
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{isEditMode ? 'Vorlage bearbeiten' : 'Neue Vorlage erstellen'}</DialogTitle>
            <DialogDescription>
              {isEditMode ? 'Bearbeiten Sie die' : 'Erstellen Sie eine neue'} {
                type === 'system' ? 'System' : 
                type === 'company' ? 'Unternehmens' : 
                'persönliche'
              } Vorlage
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="col-span-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Vorlagenname"
                required
                className="w-full"
              />
            </div>
            
            <div className="col-span-2">
              <Label htmlFor="description">Beschreibung</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Beschreibung der Vorlage..."
                rows={2}
                className="w-full resize-none"
              />
            </div>
            
            <div>
              <Label htmlFor="mandate_type">Mandatstyp</Label>
              <Select value={formData.mandate_type} onValueChange={(value) => setFormData({ ...formData, mandate_type: value })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover border border-border z-50">
                  {matterTypes.map((matterType) => (
                    <SelectItem key={matterType.id} value={matterType.matter_name}>
                      {matterType.matter_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="status_template">Status Template</Label>
              <Select value={formData.status_template} onValueChange={(value) => setFormData({ ...formData, status_template: value })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="col-span-2">
              <Label htmlFor="owner">Owner</Label>
              <Select value={formData.owner_id} onValueChange={(value) => setFormData({ ...formData, owner_id: value })}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={loadingUsers ? "Lade Benutzer..." : "Owner auswählen"} />
                </SelectTrigger>
                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user.user_id} value={user.user_id}>
                      {user.display_name || 'Unbenannter Benutzer'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Abbrechen
            </Button>
            {!isEditMode && (
              <Button 
                type="button" 
                variant="secondary" 
                onClick={() => {
                  // Navigate to template workflow board for new template
                  navigate(`/template-workflow/new`);
                }}
              >
                Create Template
              </Button>
            )}
            {isEditMode && (
              <Button 
                type="button" 
                variant="secondary" 
                onClick={async () => {
                  // Navigate to template workflow board for existing template
                  if (editingTemplate?.id) {
                    // Check if template needs to be populated with M&A workflow data
                    if (editingTemplate.mandate_type === 'ma' && (!editingTemplate.phases || editingTemplate.phases.length === 0 || !editingTemplate.phases[0]?.workflow)) {
                      await handlePopulateMATemplate(editingTemplate.id);
                    } else {
                      navigate(`/template-workflow/${editingTemplate.id}`);
                    }
                  }
                }}
              >
                Go to Template
              </Button>
            )}
            <Button type="submit" disabled={!formData.name}>
              {isEditMode ? 'Aktualisieren' : 'Erstellen'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

interface TemplateKanbanBoardProps {
  showHeader?: boolean;
  hideSystemTemplates?: boolean;
  mode?: 'admin' | 'rfp-creation';
  onTemplateSelect?: (template: Template) => void;
  selectedTemplateId?: string;
}

export function TemplateKanbanBoard({ 
  showHeader = true, 
  hideSystemTemplates = false,
  mode = 'admin',
  onTemplateSelect,
  selectedTemplateId
}: TemplateKanbanBoardProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [systemTemplates, setSystemTemplates] = useState<Template[]>([]);
  const [companyTemplates, setCompanyTemplates] = useState<Template[]>([]);
  const [personalTemplates, setPersonalTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draggedTemplate, setDraggedTemplate] = useState<Template | null>(null);
  const [userRole, setUserRole] = useState<'admin' | 'user'>('user');
  const [userOrganization, setUserOrganization] = useState<string | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [createDialogType, setCreateDialogType] = useState<'system' | 'company' | 'personal'>('company');
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<{ id: string; type: 'company' | 'personal' } | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // Function to populate M&A templates with standard workflow data
  const populateMATemplate = async (templateId: string) => {
    console.log('Populating M&A template with default phases and workpackages');
    
    try {
      // Define M&A phases and workpackages structure
      const maWorkflowData = {
        buckets: [
          {
            id: 'preparation',
            title: 'Phase 1: Vorbereitung',
            position: 0,
            color: 'bg-blue-100 border-blue-200'
          },
          {
            id: 'due-diligence',
            title: 'Phase 2: Due Diligence',
            position: 1,
            color: 'bg-green-100 border-green-200'
          },
          {
            id: 'negotiation',
            title: 'Phase 3: Verhandlung',
            position: 2,
            color: 'bg-yellow-100 border-yellow-200'
          },
          {
            id: 'signing',
            title: 'Phase 4: Signing',
            position: 3,
            color: 'bg-orange-100 border-orange-200'
          },
          {
            id: 'closing',
            title: 'Phase 5: Closing',
            position: 4,
            color: 'bg-purple-100 border-purple-200'
          },
          {
            id: 'post-closing',
            title: 'Phase 6: Post-Closing',
            position: 5,
            color: 'bg-gray-100 border-gray-200'
          }
        ],
        workPackages: [
          // Preparation phase work packages
          {
            id: 'prep-1',
            title: 'Mandats-Kickoff & Governance',
            description: 'Projektplan, Kommunikationsregeln, Risiko-Register',
            fee_model: 'Aufwand' as const,
            bucket_id: 'preparation',
            position: 0,
            in_scope: [
              'Projekt-Kickoff, Deal-Timetable, Rollen/Workstreams',
              'LOI/Term Sheet',
              'RFP/Panel-Auswahl externer Counsel',
              'Datenraum-Setup'
            ],
            out_of_scope: [
              'Finanzmodellierung',
              'Steuerliche Gutachten (separate Streams)',
              'Bank-Mandatierung'
            ],
            assumptions: 'Deal-Rolle (Buy- oder Sell-Side) & Grundstruktur (Share/Asset) stehen grob fest; Confidentiality & Vertraulichkeit geregelt.'
          },
          {
            id: 'prep-2',
            title: 'Mandats-Scoping & Budget/AFA-Rahmen',
            description: 'Leistungsrahmen, Phasen-Budget, AFA-Design',
            fee_model: 'Festpreis' as const,
            bucket_id: 'preparation',
            position: 1,
            in_scope: [
              'Budget-Framework definition',
              'AFA-Struktur Design',
              'Leistungsumfang Definition'
            ],
            out_of_scope: [
              'Detaillierte Kostenprognose',
              'Externe Berater-Budgets'
            ],
            assumptions: 'Grober Deal-Scope bekannt'
          },
          {
            id: 'prep-3',
            title: 'LOI / Term Sheet',
            description: 'Entwurf/Verhandlung LOI (Exklusivität, No-Shop, Vertraulichkeit)',
            fee_model: 'Aufwand' as const,
            bucket_id: 'preparation',
            position: 2,
            in_scope: [
              'LOI-Entwurf erstellen',
              'Verhandlung Key Terms',
              'Exklusivitätsregelungen'
            ],
            out_of_scope: [
              'Binding Offer Preparation',
              'Finanzierungskonditionen'
            ],
            assumptions: 'Grundinteresse beider Parteien vorhanden'
          },
          
          // Due Diligence phase work packages
          {
            id: 'dd-1',
            title: 'Rechtliche Due Diligence',
            description: 'Rechtliche DD inkl. Corporate, Commercial, IP/IT, Employment',
            fee_model: 'Aufwand' as const,
            bucket_id: 'due-diligence',
            position: 0,
            in_scope: [
              'Corporate Due Diligence',
              'Commercial Contracts Review',
              'IP/IT Due Diligence',
              'Employment Law Review',
              'Compliance & Regulatory Review'
            ],
            out_of_scope: [
              'Financial Due Diligence',
              'Tax Due Diligence',
              'Technical Due Diligence'
            ],
            assumptions: 'VDR zugänglich; Zielunternehmen kooperiert; Cut-off-Dates definiert'
          },
          {
            id: 'dd-2',
            title: 'Real Estate & Litigation Review',
            description: 'Real Estate, Litigation, Compliance, Datenschutz',
            fee_model: 'Aufwand' as const,
            bucket_id: 'due-diligence',
            position: 1,
            in_scope: [
              'Real Estate Portfolio Review',
              'Litigation Assessment',
              'Data Protection Review',
              'Regulatory Compliance Check'
            ],
            out_of_scope: [
              'Property Valuations',
              'Environmental Assessments'
            ],
            assumptions: 'Vollständige Dokumentation verfügbar'
          },
          {
            id: 'dd-3',
            title: 'Red-Flag-Report & Disclosure',
            description: 'Red-Flag-Report, Disclosure-Koordination',
            fee_model: 'Festpreis' as const,
            bucket_id: 'due-diligence',
            position: 2,
            in_scope: [
              'Red Flag Summary Report',
              'Disclosure Coordination',
              'Risk Assessment Matrix'
            ],
            out_of_scope: [
              'Remedy Negotiations',
              'Detailed Risk Quantification'
            ],
            assumptions: 'DD-Findings vorläufig verfügbar'
          },

          // Negotiation phase work packages
          {
            id: 'neg-1',
            title: 'Hauptvertrag-Entwurf',
            description: 'Entwurf/Verhandlung Hauptvertrag (SPA/APA)',
            fee_model: 'Aufwand' as const,
            bucket_id: 'negotiation',
            position: 0,
            in_scope: [
              'SPA/APA Drafting',
              'Key Terms Negotiation',
              'Warranties & Indemnities',
              'Conditions Precedent'
            ],
            out_of_scope: [
              'Financing Documentation',
              'Ancillary Agreements'
            ],
            assumptions: 'DD-Findings liegen vor; Buyer/Seller Teams & Berater besetzt'
          },
          {
            id: 'neg-2',
            title: 'Ancillary Documents',
            description: 'Ancillary Docs, Blacklining, Issues Lists',
            fee_model: 'Aufwand' as const,
            bucket_id: 'negotiation',
            position: 1,
            in_scope: [
              'Disclosure Schedules',
              'Employment Agreements',
              'Service Agreements',
              'Document Coordination'
            ],
            out_of_scope: [
              'Bank Documentation',
              'Third Party Consents'
            ],
            assumptions: 'Main Agreement structure agreed'
          },

          // Signing phase work packages  
          {
            id: 'sign-1',
            title: 'Signing Preparation',
            description: 'Signaturorganisation, Board/Shareholder Approvals',
            fee_model: 'Festpreis' as const,
            bucket_id: 'signing',
            position: 0,
            in_scope: [
              'Signature Coordination',
              'Board Resolutions',
              'Shareholder Approvals',
              'Authority Documentation'
            ],
            out_of_scope: [
              'Regulatory Approvals',
              'Third Party Consents'
            ],
            assumptions: 'Vertragswerk final; Bedingungen zum Signing erfüllt'
          },
          {
            id: 'sign-2',
            title: 'Notarization & Legalization',
            description: 'Notar/Legalisation (falls anwendbar)',
            fee_model: 'Aufwand' as const,
            bucket_id: 'signing',
            position: 1,
            in_scope: [
              'Notarization Coordination',
              'Document Legalization',
              'Apostille Services'
            ],
            out_of_scope: [
              'Translation Services',
              'Local Counsel Coordination'
            ],
            assumptions: 'Notarization requirements identified'
          },

          // Closing phase work packages
          {
            id: 'close-1',
            title: 'Closing Deliverables',
            description: 'Closing Checklist, Deliverables',
            fee_model: 'Festpreis' as const,
            bucket_id: 'closing',
            position: 0,
            in_scope: [
              'Closing Checklist Management',
              'Document Delivery Coordination',
              'Conditions Precedent Tracking'
            ],
            out_of_scope: [
              'Funds Transfer',
              'Escrow Management'
            ],
            assumptions: 'Conditions precedent erfüllt oder Waivers vorliegend'
          },
          {
            id: 'close-2',
            title: 'Funds-Flow & Filings',
            description: 'Funds-Flow, Filings',
            fee_model: 'Aufwand' as const,
            bucket_id: 'closing',
            position: 1,
            in_scope: [
              'Funds-Flow Coordination',
              'Regulatory Filings',
              'Share Transfer Execution'
            ],
            out_of_scope: [
              'Bank Coordination',
              'Tax Filings'
            ],
            assumptions: 'Funds-Flow abgestimmt'
          },

          // Post-Closing phase work packages
          {
            id: 'post-1',
            title: 'Price Adjustments & Claims',
            description: 'Price-Adjustments, Claims/Indemnities',
            fee_model: 'Aufwand' as const,
            bucket_id: 'post-closing',
            position: 0,
            in_scope: [
              'Working Capital Adjustments',
              'Indemnity Claims Management',
              'Warranty Claims Processing'
            ],
            out_of_scope: [
              'Accounting Disputes',
              'Tax Adjustments'
            ],
            assumptions: 'Transaktion vollzogen; Post-Completion-Pflichten starten'
          },
          {
            id: 'post-2',
            title: 'TSA & Integration Support',
            description: 'TSA-Management, Integration-nahe Rechtsthemen',
            fee_model: 'Aufwand' as const,
            bucket_id: 'post-closing',
            position: 1,
            in_scope: [
              'Transition Service Agreement Management',
              'Integration Legal Support',
              'Regulatory Notifications'
            ],
            out_of_scope: [
              'Operative Integration',
              'HR Integration'
            ],
            assumptions: 'TSA-Struktur definiert'
          }
        ]
      };

      // Update the template with M&A workflow data
      const updatedPhases = [{
        workflow: maWorkflowData
      }];

      // Determine which table to update based on template type
      let error = null;
      if (editingTemplate?.created_by && !editingTemplate?.owner_id) {
        const { error: updateError } = await supabase
          .from('company_templates')
          .update({ phases: updatedPhases })
          .eq('id', templateId);
        error = updateError;
      } else if (editingTemplate?.owner_id) {
        const { error: updateError } = await supabase
          .from('personal_templates')
          .update({ phases: updatedPhases })
          .eq('id', templateId);
        error = updateError;
      } else {
        const { error: updateError } = await supabase
          .from('system_templates')
          .update({ phases: updatedPhases })
          .eq('id', templateId);
        error = updateError;
      }

      if (error) throw error;

      toast.success('M&A Template mit Standard-Phasen und Arbeitspaketen befüllt');
      
      // Navigate to the template workflow board
      navigate(`/template-workflow/${templateId}`);
      
    } catch (error) {
      console.error('Error populating M&A template:', error);
      toast.error('Fehler beim Befüllen der M&A Vorlage');
    }
  };

  useEffect(() => {
    if (user) {
      checkUserRole();
      loadTemplates();
    }
  }, [user]);

  // Refresh when component mounts to ensure fresh data
  useEffect(() => {
    if (user && userOrganization) {
      console.log('User organization loaded:', userOrganization);
    }
  }, [user, userOrganization]);

  const checkUserRole = async () => {
    try {
      console.log('Checking user role for user:', user?.id);
      const { data: orgUsers } = await supabase
        .from('organization_users')
        .select('organization_id, role')
        .eq('user_id', user?.id)
        .single();

      console.log('User org data:', orgUsers);
      if (orgUsers) {
        setUserRole(orgUsers.role as 'admin' | 'user');
        setUserOrganization(orgUsers.organization_id);
        console.log('Set user role:', orgUsers.role, 'org:', orgUsers.organization_id);
      } else {
        console.log('No organization found for user');
      }
    } catch (error) {
      console.error('Error checking user role:', error);
    }
  };

  const loadTemplates = async () => {
    setLoading(true);
    try {
      // Get user's organization
      const { data: orgData } = await supabase
        .from('organization_users')
        .select('organization_id')
        .eq('user_id', user?.id)
        .single();

      const userOrgId = orgData?.organization_id;

      // Load system templates (only show if not hidden)
      if (!hideSystemTemplates) {
        const { data: systemData } = await supabase
          .from('system_templates')
          .select('*')
          .eq('status', 'active')
          .order('name');

        setSystemTemplates((systemData || []).map(item => ({ ...item, phases: item.phases || [] })));
      }

      // Load company templates - only from user's organization
      const { data: companyData } = await supabase
        .from('company_templates')
        .select('*')
        .eq('organization_id', userOrgId)
        .order('name');

      // Load personal templates - only user's own templates
      const { data: personalData } = await supabase
        .from('personal_templates')
        .select('*')
        .eq('owner_id', user?.id)
        .eq('organization_id', userOrgId)
        .order('name');

      // Get all unique user IDs from templates to fetch owner names
      const allUserIds = new Set<string>();
      companyData?.forEach(t => t.created_by && allUserIds.add(t.created_by));
      personalData?.forEach(t => t.owner_id && allUserIds.add(t.owner_id));

      // Fetch user profiles for owner names
      let userProfiles: Record<string, string> = {};
      if (allUserIds.size > 0) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('user_id, display_name')
          .in('user_id', Array.from(allUserIds));
        
        if (profiles) {
          userProfiles = profiles.reduce((acc, profile) => {
            acc[profile.user_id] = profile.display_name || 'Unbekannt';
            return acc;
          }, {} as Record<string, string>);
        }
      }

      setCompanyTemplates((companyData || []).map(item => ({ 
        ...item, 
        phases: item.phases || [],
        owner_name: item.created_by ? userProfiles[item.created_by] || 'Unbekannt' : undefined
      })));
      setPersonalTemplates((personalData || []).map(item => ({ 
        ...item, 
        phases: item.phases || [],
        owner_name: item.owner_id ? userProfiles[item.owner_id] || 'Unbekannt' : undefined
      })));
    } catch (error) {
      console.error('Error loading templates:', error);
      toast.error('Fehler beim Laden der Vorlagen');
    } finally {
      setLoading(false);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    setActiveId(active.id as string);
    
    // Find the dragged template
    const template = [...systemTemplates, ...companyTemplates, ...personalTemplates]
      .find(t => t.id === active.id);
    setDraggedTemplate(template || null);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    setDraggedTemplate(null);

    console.log('Drag end event:', { active: active.id, over: over?.id, userRole });

    if (!over || !draggedTemplate) {
      console.log('No drop target or no dragged template');
      return;
    }

    // Check if template is closed
    if (draggedTemplate.status_template === 'closed') {
      console.log('Cannot move closed template');
      toast.error('Geschlossene Vorlagen können nicht bewegt werden');
      return;
    }

    const sourceColumn = getTemplateColumn(active.id as string);
    const targetColumn = over.id as string;

    console.log('Drag operation:', { sourceColumn, targetColumn, userRole });

    // Only allow specific drag operations
    if (sourceColumn === 'system' && targetColumn === 'company') {
      console.log('Duplicating system to company template');
      await duplicateSystemToCompany(draggedTemplate);
    } else if (sourceColumn === 'company' && targetColumn === 'personal') {
      console.log('Duplicating company to personal template');
      await duplicateCompanyToPersonal(draggedTemplate);
    } else {
      console.log('Action not allowed:', { sourceColumn, targetColumn, userRole });
      toast.error('Diese Aktion ist nicht erlaubt');
    }
  };

  const getTemplateColumn = (templateId: string): string => {
    if (systemTemplates.find(t => t.id === templateId)) return 'system';
    if (companyTemplates.find(t => t.id === templateId)) return 'company';
    if (personalTemplates.find(t => t.id === templateId)) return 'personal';
    return '';
  };

  const duplicateSystemToCompany = async (template: Template) => {
    console.log('duplicateSystemToCompany called with:', { 
      template: template.name, 
      userOrganization, 
      userId: user?.id 
    });
    
    if (!userOrganization) {
      console.log('No user organization - cannot duplicate');
      toast.error('Keine Organisation gefunden');
      return;
    }

    try {
      const insertData = {
        organization_id: userOrganization,
        name: `${template.name} (Kopie)`,
        description: template.description,
        phases: template.phases || [],
        mandate_type: template.mandate_type as any,
        status: 'draft' as any,
        status_template: 'active',
        created_by: user?.id,
        source_system_template_id: template.id
      };
      
      console.log('Inserting template data:', insertData);
      
      const { error, data } = await supabase
        .from('company_templates')
        .insert(insertData)
        .select();

      console.log('Insert result:', { data, error });

      if (error) throw error;
      
      toast.success('Vorlage erfolgreich in Unternehmensvorlagen kopiert');
      loadTemplates();
    } catch (error) {
      console.error('Error duplicating template:', error);
      toast.error('Fehler beim Kopieren der Vorlage: ' + (error as any)?.message);
    }
  };

  const duplicateCompanyToPersonal = async (template: Template) => {
    if (!userOrganization) return;

    try {
      const { error } = await supabase
        .from('personal_templates')
        .insert({
          organization_id: userOrganization,
          owner_id: user?.id,
          name: `${template.name} (Persönlich)`,
          description: template.description,
          phases: template.phases || [],
          mandate_type: template.mandate_type as any,
          status: 'active' as any,
          status_template: 'active',
          source_company_template_id: template.id
        } as any);

      if (error) throw error;
      
      toast.success('Vorlage erfolgreich in persönliche Vorlagen kopiert');
      loadTemplates();
    } catch (error) {
      console.error('Error duplicating template:', error);
      toast.error('Fehler beim Kopieren der Vorlage');
    }
  };

  const handleCreateTemplate = async (data: any) => {
    console.log('=== CREATE/UPDATE TEMPLATE DEBUG ===');
    console.log('User organization:', userOrganization);
    console.log('Is edit mode:', isEditMode);
    console.log('Editing template:', editingTemplate);
    console.log('Dialog type:', createDialogType);
    console.log('Form data received:', data);
    
    if (!userOrganization) {
      console.error('No user organization found');
      toast.error('Keine Organisation gefunden');
      return;
    }

    try {
      let updatedRow: any = null;
      if (isEditMode && editingTemplate) {
        console.log('=== UPDATING EXISTING TEMPLATE ===');
        console.log('Template ID to update:', editingTemplate.id);
        
        // Prepare update data based on template type
        let updateData: any = {
          name: data.name,
          description: data.description,
          mandate_type: data.mandate_type,
          status: data.status,
          status_template: data.status_template
        };
        
        // Add owner field based on template type
        if (createDialogType === 'company') {
          // Company templates use created_by field
          if (data.owner_id) {
            updateData.created_by = data.owner_id;
          }
        } else {
          // System and personal templates use owner_id field
          if (data.owner_id) {
            updateData.owner_id = data.owner_id;
          }
        }
        
        console.log('Update data:', updateData);
        
        if (createDialogType === 'system') {
          console.log('Updating system template...');
          
          const { data: result, error } = await supabase
            .from('system_templates')
            .update(updateData)
            .eq('id', editingTemplate.id)
            .select();
          
          console.log('System template update result:', result);
          updatedRow = result?.[0] || updatedRow;
          console.log('System template update error:', error);
          
          if (error) {
            console.error('System template update error details:', error);
            throw error;
          }
        } else if (createDialogType === 'company') {
          console.log('Updating company template...');
          
          const { data: result, error } = await supabase
            .from('company_templates')
            .update(updateData)
            .eq('id', editingTemplate.id)
            .select();
          
          console.log('Company template update result:', result);
          updatedRow = result?.[0] || updatedRow;
          console.log('Company template update error:', error);
          
          if (error) {
            console.error('Company template update error details:', error);
            throw error;
          }
        } else {
          console.log('Updating personal template...');
          
          const { data: result, error } = await supabase
            .from('personal_templates')
            .update(updateData)
            .eq('id', editingTemplate.id)
            .select();
          
          console.log('Personal template update result:', result);
          updatedRow = result?.[0] || updatedRow;
          console.log('Personal template update error:', error);
          
          if (error) {
            console.error('Personal template update error details:', error);
            throw error;
          }
        }
        
        console.log('Template updated successfully');
        toast.success('Vorlage erfolgreich aktualisiert');
      } else {
        console.log('=== CREATING NEW TEMPLATE ===');
        // Create new template logic remains the same
        if (createDialogType === 'company') {
          const { error } = await supabase
            .from('company_templates')
            .insert({
              organization_id: userOrganization,
              created_by: data.owner_id || user?.id,
              phases: [],
              name: data.name,
              description: data.description,
              mandate_type: data.mandate_type,
              status: data.status,
              status_template: data.status_template
            } as any);
          if (error) throw error;
        } else {
          const { error } = await supabase
            .from('personal_templates')
            .insert({
              organization_id: userOrganization,
              owner_id: data.owner_id || user?.id,
              phases: [],
              name: data.name,
              description: data.description,
              mandate_type: data.mandate_type,
              status: data.status,
              status_template: data.status_template
            } as any);
          if (error) throw error;
        }
        toast.success('Vorlage erfolgreich erstellt');
      }
      
      // Reset edit state and reload
      console.log('Resetting state and reloading templates...');
      
      // For edit mode, keep dialog open and reload data
      if (isEditMode) {
        // Prefer the updated row returned by Supabase
        if (updatedRow) {
          setEditingTemplate(updatedRow);
        }
        await loadTemplates();
      } else {
        // For new templates, close dialog and reset
        setIsEditMode(false);
        setEditingTemplate(null);
        setCreateDialogOpen(false);
        await loadTemplates();
      }
      console.log('Templates reloaded');
      
    } catch (error: any) {
      console.error('=== ERROR DETAILS ===');
      console.error('Full error object:', error);
      console.error('Error message:', error.message);
      console.error('Error details:', error.details);
      console.error('Error hint:', error.hint);
      console.error('Error code:', error.code);
      
      const errorMessage = error.message || error.details || 'Unbekannter Fehler';
      toast.error(isEditMode ? `Fehler beim Aktualisieren: ${errorMessage}` : `Fehler beim Erstellen: ${errorMessage}`);
    }
  };


  const handleEditTemplate = (template: Template) => {
    console.log('=== EDIT TEMPLATE DEBUG ===');
    console.log('Template to edit:', template);
    console.log('User role:', userRole);
    console.log('User organization:', userOrganization);
    console.log('User ID:', user?.id);
    
    setEditingTemplate(template);
    setIsEditMode(true);
    
    // Determine template type based on table structure
    if (template.created_by && !template.owner_id) {
      setCreateDialogType('company');
      console.log('Setting dialog type to: company');
    } else if (template.owner_id) {
      setCreateDialogType('personal');
      console.log('Setting dialog type to: personal');
    } else {
      setCreateDialogType('company'); // fallback
      console.log('Setting dialog type to: company (fallback)');
    }
    
    setCreateDialogOpen(true);
  };


  const handleEditSystemTemplate = (template: Template) => {
    console.log('=== EDIT SYSTEM TEMPLATE DEBUG ===');
    console.log('System template to edit:', template);
    console.log('User role:', userRole);
    
    setEditingTemplate(template);
    setIsEditMode(true);
    setCreateDialogType('system');
    setCreateDialogOpen(true);
  };

  const handleDeleteTemplate = async (templateId: string, type: 'company' | 'personal') => {
    try {
      const table = type === 'company' ? 'company_templates' : 'personal_templates';
      const { error } = await supabase
        .from(table)
        .delete()
        .eq('id', templateId);

      if (error) {
        // Handle foreign key constraint violation
        if (error.code === '23503') {
          toast.error('Diese Vorlage kann nicht gelöscht werden, da sie noch von anderen Vorlagen verwendet wird.');
        } else {
          toast.error('Fehler beim Löschen der Vorlage: ' + error.message);
        }
        return;
      }
      
      toast.success('Vorlage erfolgreich gelöscht');
      loadTemplates();
    } catch (error) {
      console.error('Error deleting template:', error);
      toast.error('Fehler beim Löschen der Vorlage');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {showHeader && (
        <div>
          <h2 className="text-2xl font-bold">Vorlagen-Verwaltung</h2>
          <p className="text-muted-foreground">
            Kanban-Board zur Verwaltung von System-, Unternehmens- und persönlichen Vorlagen
          </p>
        </div>
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className={`grid gap-6 ${hideSystemTemplates ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1 lg:grid-cols-3'}`}>
          {!hideSystemTemplates && (
          <KanbanColumn
            title="Systemvorlagen"
            icon={FileText}
            templates={systemTemplates}
            columnId="system"
            canDrop={false}
            canCreate={false}
            onEdit={userRole === 'admin' ? handleEditSystemTemplate : undefined}
            mode={mode}
            onTemplateSelect={onTemplateSelect}
            selectedTemplateId={selectedTemplateId}
          />
          )}
          
          <KanbanColumn
            title="Unternehmensvorlagen"
            icon={Building2}
            templates={companyTemplates}
            columnId="company"
            canDrop={true}
            canCreate={userRole === 'admin'}
            onEdit={handleEditTemplate}
            onDelete={(id) => {
              setTemplateToDelete({ id, type: 'company' });
              setDeleteDialogOpen(true);
            }}
            onCreate={() => {
              setIsEditMode(false);
              setEditingTemplate(null);
              setCreateDialogType('company');
              setCreateDialogOpen(true);
            }}
            mode={mode}
            onTemplateSelect={onTemplateSelect}
            selectedTemplateId={selectedTemplateId}
          />
          
          <KanbanColumn
            title="Meine Vorlagen"
            icon={User}
            templates={personalTemplates}
            columnId="personal"
            canDrop={true}
            canCreate={true}
            onEdit={handleEditTemplate}
            onDelete={(id) => {
              setTemplateToDelete({ id, type: 'personal' });
              setDeleteDialogOpen(true);
            }}
            onCreate={() => {
              setIsEditMode(false);
              setEditingTemplate(null);
              setCreateDialogType('personal');
              setCreateDialogOpen(true);
            }}
            mode={mode}
            onTemplateSelect={onTemplateSelect}
            selectedTemplateId={selectedTemplateId}
          />
        </div>

        <DragOverlay>
          {activeId && draggedTemplate ? (
            <TemplateCard template={draggedTemplate} />
          ) : null}
        </DragOverlay>
      </DndContext>

      <CreateTemplateDialog
        open={createDialogOpen}
        onOpenChange={(open) => {
          setCreateDialogOpen(open);
          if (!open) {
            setIsEditMode(false);
            setEditingTemplate(null);
          }
        }}
        onSubmit={handleCreateTemplate}
        type={createDialogType}
        editingTemplate={editingTemplate}
        isEditMode={isEditMode}
        navigate={navigate}
      />
      
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={async () => {
          if (templateToDelete) {
            await handleDeleteTemplate(templateToDelete.id, templateToDelete.type);
            setDeleteDialogOpen(false);
            setTemplateToDelete(null);
          }
        }}
        title="Vorlage löschen"
        description="Sind Sie sicher, dass Sie diese Vorlage löschen möchten? Diese Aktion kann nicht rückgängig gemacht werden."
      />
    </div>
  );
}