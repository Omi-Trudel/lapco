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
  useDroppable
} from '@dnd-kit/core';
import { 
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Copy, Plus, Edit, Trash2, FileText, Building2, User, CheckCircle, GripVertical } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { toast } from 'sonner';
import { UniversalWorkPackageDrawer } from '@/components/shared/UniversalWorkPackageDrawer';
import { StandardWorkPackage, StandardBucket, TemplateData } from '@/types/workpackage';
import { WorkPackageService } from '@/services/workPackageService';
import { useOrganizationContext } from '@/providers/OrganizationProvider';

interface Template {
  id: string;
  name: string;
  description: string | null;
  status: string;
  status_template: string;
  matter_type: string;
  created_at: string;
  created_by?: string;
  owner_id?: string;
  organization_id?: string;
  source_system_template_id?: string;
  source_company_template_id?: string;
  phases: any;
  sort_order?: number;
  owner?: {
    display_name: string;
  } | null;
  owner_name?: string;
}

interface EnhancedTemplateKanbanBoardProps {
  showHeader?: boolean;
  hideSystemTemplates?: boolean;
  mode?: 'admin' | 'rfp-creation';
  onTemplateSelect?: (template: Template) => void;
  selectedTemplateId?: string;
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
    transition,
    isDragging,
  } = useSortable({
    id: template.id,
    data: { template },
    disabled: template.status_template === 'closed'
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style}
      className={`${isDragging ? 'opacity-50 z-50' : ''} ${template.status_template === 'closed' ? 'cursor-not-allowed' : ''}`}
    >
      <Card className={`mb-3 hover:shadow-md transition-shadow ${template.status_template === 'closed' ? 'opacity-60 cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'}`}>
        <CardContent className="p-4">
          <div className="flex items-start gap-2">
            {template.status_template === 'active' && (
              <div {...listeners} {...attributes} className="cursor-grab active:cursor-grabbing mt-1">
                <GripVertical className="h-4 w-4 text-muted-foreground" />
              </div>
            )}
            <div className="flex-1">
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
                  {template.matter_type}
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
            </div>
          </div>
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
          {template.matter_type}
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

  const templateIds = templates.map(t => t.id);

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
          <SortableContext items={templateIds} strategy={verticalListSortingStrategy}>
            {templates.map((template) => (
              <div key={template.id} className="group relative">
                <div className={`relative ${selectedTemplateId === template.id ? 'ring-2 ring-primary ring-offset-2' : ''}`}>
                  <DraggableTemplateCard template={template} />
                </div>
              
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
          </SortableContext>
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

// Enhanced TemplateKanbanBoard with ExternalWorkPackageDrawer integration
export function EnhancedTemplateKanbanBoard({ 
  showHeader = true, 
  hideSystemTemplates = false, 
  mode = 'admin',
  onTemplateSelect,
  selectedTemplateId 
}: EnhancedTemplateKanbanBoardProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { activeOrgId } = useOrganizationContext();
  
  // Enhanced state management
  const [systemTemplates, setSystemTemplates] = useState<Template[]>([]);
  const [companyTemplates, setCompanyTemplates] = useState<Template[]>([]);
  const [personalTemplates, setPersonalTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<'admin' | 'user'>('user');
  
  // Dialog states
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [createDialogType, setCreateDialogType] = useState<'system' | 'company' | 'personal'>('company');
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<{ id: string; type: 'company' | 'personal' | 'system' } | null>(null);
  
  // Enhanced work package editing
  const [selectedWorkPackage, setSelectedWorkPackage] = useState<StandardWorkPackage | null>(null);
  const [workPackageDrawerOpen, setWorkPackageDrawerOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  
  // Drag and drop state
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draggedTemplate, setDraggedTemplate] = useState<Template | null>(null);
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  useEffect(() => {
    if (user && activeOrgId) {
      checkUserRole();
      loadTemplates();
    }
  }, [user, activeOrgId]);

  const checkUserRole = async () => {
    try {
      const { data: roleData } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user?.id)
        .maybeSingle();

      if (roleData) {
        setUserRole(roleData.role === 'admin' ? 'admin' : 'user');
      }
    } catch (error) {
      console.error('Error checking user role:', error);
    }
  };

  const loadTemplates = async () => {
    setLoading(true);
    try {
      const userOrgId = activeOrgId;

      if (!hideSystemTemplates) {
        const { data: systemData } = await supabase
          .from('system_templates')
          .select('*')
          .eq('status', 'active')
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: true });

        setSystemTemplates((systemData || []).map(item => ({ 
          ...item, 
          phases: item.phases || [],
          status_template: item.status_template || 'active'
        })));
        
        console.log('🔍 System Templates Status:', (systemData || []).map(t => ({
          id: t.id.substring(0, 8),
          name: t.name,
          status_template: t.status_template || 'active',
          has_listeners: (t.status_template || 'active') === 'active'
        })));
      }

      const { data: companyData } = await supabase
        .from('company_templates')
        .select('*')
        .eq('organization_id', userOrgId)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });

      const { data: personalData } = await supabase
        .from('personal_templates')
        .select('*')
        .eq('owner_id', user?.id)
        .eq('organization_id', userOrgId)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });

      const allUserIds = new Set<string>();
      companyData?.forEach(t => t.created_by && allUserIds.add(t.created_by));
      personalData?.forEach(t => t.owner_id && allUserIds.add(t.owner_id));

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
        status_template: item.status_template || 'active',
        owner_name: item.created_by ? userProfiles[item.created_by] || 'Unbekannt' : undefined
      })));
      setPersonalTemplates((personalData || []).map(item => ({ 
        ...item, 
        phases: item.phases || [],
        status_template: item.status_template || 'active',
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
    
    const template = [...systemTemplates, ...companyTemplates, ...personalTemplates]
      .find(t => t.id === active.id);
    setDraggedTemplate(template || null);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    setDraggedTemplate(null);

    if (!over || !draggedTemplate) return;

    if (draggedTemplate.status_template === 'closed') {
      toast.error('Geschlossene Vorlagen können nicht bewegt werden');
      return;
    }

    const sourceColumn = getTemplateColumn(active.id as string);
    
    // Determine if we're dropping on a template or a column
    const overIsTemplate = [...systemTemplates, ...companyTemplates, ...personalTemplates]
      .some(t => t.id === over.id);
    
    let targetColumn: string;
    
    if (overIsTemplate) {
      // Dropping on a template - get the template's column
      targetColumn = getTemplateColumn(over.id as string);
    } else {
      // Dropping on a column droppable area
      targetColumn = over.id as string;
    }

    // Case 1: Reordering within the same column
    if (sourceColumn === targetColumn && sourceColumn !== 'system') {
      if (overIsTemplate) {
        // Only reorder if we're dropping on another template
        await handleReorderWithinColumn(active.id as string, over.id as string, sourceColumn);
      }
      return;
    }

    // Case 2: Copying between columns
    if (sourceColumn === 'system' && targetColumn === 'company') {
      await duplicateSystemToCompany(draggedTemplate);
    } else if (sourceColumn === 'company' && targetColumn === 'personal') {
      await duplicateCompanyToPersonal(draggedTemplate);
    } else {
      toast.error('Diese Aktion ist nicht erlaubt');
    }
  };

  const handleReorderWithinColumn = async (activeId: string, overId: string, column: string) => {
    if (activeId === overId) return;

    let templates: Template[];
    let setTemplates: (templates: Template[]) => void;
    let tableName: string;

    // Determine which column we're working with
    if (column === 'company') {
      templates = [...companyTemplates];
      setTemplates = setCompanyTemplates;
      tableName = 'company_templates';
    } else if (column === 'personal') {
      templates = [...personalTemplates];
      setTemplates = setPersonalTemplates;
      tableName = 'personal_templates';
    } else {
      return; // Don't allow reordering system templates
    }

    // Find the indices
    const oldIndex = templates.findIndex(t => t.id === activeId);
    const newIndex = templates.findIndex(t => t.id === overId);

    if (oldIndex === -1 || newIndex === -1) return;

    // Reorder the array
    const reordered = arrayMove(templates, oldIndex, newIndex);

    // Update local state immediately for smooth UX
    setTemplates(reordered);

    try {
      // Update sort_order in database for all affected templates
      const updates = reordered.map((template, index) => ({
        id: template.id,
        sort_order: index
      }));

      // Batch update all sort_order values
      for (const update of updates) {
        const { error } = await supabase
          .from(tableName as any)
          .update({ sort_order: update.sort_order })
          .eq('id', update.id);

        if (error) throw error;
      }

      toast.success('Reihenfolge erfolgreich aktualisiert');
    } catch (error) {
      console.error('Error updating sort order:', error);
      toast.error('Fehler beim Aktualisieren der Reihenfolge');
      // Reload templates to restore correct order
      loadTemplates();
    }
  };

  const getTemplateColumn = (templateId: string): string => {
    if (systemTemplates.find(t => t.id === templateId)) return 'system';
    if (companyTemplates.find(t => t.id === templateId)) return 'company';
    if (personalTemplates.find(t => t.id === templateId)) return 'personal';
    return '';
  };

  const duplicateSystemToCompany = async (template: Template) => {
    try {
      if (!activeOrgId) {
        toast.error('Keine Organisation ausgewählt. Bitte wählen Sie eine Organisation aus.');
        return;
      }

      const maxSortOrder = companyTemplates.reduce((max, t) => 
        Math.max(max, t.sort_order || 0), 0);

      const newTemplate = {
        name: `${template.name} (Copy)`,
        description: template.description,
        matter_type: template.matter_type,
        status: 'active' as const,
        status_template: 'active',
        organization_id: activeOrgId,
        created_by: user?.id,
        phases: template.phases,
        source_system_template_id: template.id,
        sort_order: maxSortOrder + 1
      };

      const { data, error } = await supabase
        .from('company_templates')
        .insert(newTemplate)
        .select()
        .single();

      if (error) throw error;

      toast.success('Systemvorlage erfolgreich als Unternehmensvorlage kopiert');
      loadTemplates();
    } catch (error) {
      console.error('Error duplicating template:', error);
      toast.error('Fehler beim Kopieren der Vorlage');
    }
  };

  const duplicateCompanyToPersonal = async (template: Template) => {
    try {
      if (!activeOrgId) {
        toast.error('Keine Organisation ausgewählt. Bitte wählen Sie eine Organisation aus.');
        return;
      }

      const maxSortOrder = personalTemplates.reduce((max, t) => 
        Math.max(max, t.sort_order || 0), 0);

      const newTemplate = {
        name: `${template.name} (Personal Copy)`,
        description: template.description,
        matter_type: template.matter_type,
        status: 'active' as const,
        status_template: 'active',
        organization_id: activeOrgId,
        owner_id: user?.id,
        phases: template.phases,
        source_company_template_id: template.id,
        sort_order: maxSortOrder + 1
      };

      const { data, error } = await supabase
        .from('personal_templates')
        .insert(newTemplate)
        .select()
        .single();

      if (error) throw error;

      toast.success('Unternehmensvorlage erfolgreich als persönliche Vorlage kopiert');
      loadTemplates();
    } catch (error) {
      console.error('Error duplicating template:', error);
      toast.error('Fehler beim Kopieren der Vorlage');
    }
  };

  // Enhanced template editing with work package support
  const handleEditTemplate = (template: Template) => {
    setSelectedTemplate(template);
    if (template.phases && template.phases.length > 0) {
      // Navigate to enhanced template workflow board
      navigate(`/template-workflow/${template.id}`);
    } else {
      // Open basic template editing dialog
      setEditingTemplate(template);
      setIsEditMode(true);
      if (template.created_by && !template.owner_id) {
        setCreateDialogType('company');
      } else if (template.owner_id) {
        setCreateDialogType('personal');
      } else {
        setCreateDialogType('company');
      }
      setCreateDialogOpen(true);
    }
  };

  const handleCreateTemplate = async (formData: any) => {
    try {
      const table = createDialogType === 'company' ? 'company_templates' : 
                   createDialogType === 'personal' ? 'personal_templates' : 'system_templates';
      
      const templateData = {
        ...formData,
        organization_id: activeOrgId,
        ...(createDialogType === 'company' && { created_by: user?.id }),
        ...(createDialogType === 'personal' && { owner_id: user?.id })
      };

      if (isEditMode && editingTemplate) {
        const { error } = await supabase
          .from(table)
          .update(templateData)
          .eq('id', editingTemplate.id);
        
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from(table)
          .insert(templateData);
        
        if (error) throw error;
      }

      await loadTemplates();
      setCreateDialogOpen(false);
      setIsEditMode(false);
      setEditingTemplate(null);
    } catch (error) {
      console.error('Error saving template:', error);
      throw error;
    }
  };

  const handleDeleteTemplate = async (templateId: string, type: 'company' | 'personal' | 'system') => {
    try {
      const table = type === 'system' ? 'system_templates' : 
                    type === 'company' ? 'company_templates' : 
                    'personal_templates';
      const { error } = await supabase
        .from(table)
        .delete()
        .eq('id', templateId);

      if (error) {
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
          <h2 className="text-2xl font-bold">Enhanced Vorlagen-Verwaltung</h2>
          <p className="text-muted-foreground">
            Enhanced Kanban-Board with ExternalWorkPackageDrawer integration
          </p>
        </div>
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-6 overflow-x-auto pb-4">
          {!hideSystemTemplates && (
            <div className="flex-shrink-0 min-w-[400px]">
              <KanbanColumn
                title="Systemvorlagen"
                icon={FileText}
                templates={systemTemplates}
                columnId="system"
                canDrop={true}
                canCreate={false}
                onEdit={userRole === 'admin' ? handleEditTemplate : undefined}
                onDelete={userRole === 'admin' ? (id) => {
                  setTemplateToDelete({ id, type: 'system' });
                  setDeleteDialogOpen(true);
                } : undefined}
                mode={mode}
                onTemplateSelect={onTemplateSelect}
                selectedTemplateId={selectedTemplateId}
              />
            </div>
          )}
          
          <div className="flex-shrink-0 min-w-[400px]">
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
          </div>
          
          <div className="flex-shrink-0 min-w-[400px]">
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
        </div>

        <DragOverlay>
          {activeId && draggedTemplate ? (
            <TemplateCard template={draggedTemplate} />
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Enhanced Work Package Drawer */}
      <UniversalWorkPackageDrawer
        open={workPackageDrawerOpen}
        onClose={() => {
          setWorkPackageDrawerOpen(false);
          setSelectedWorkPackage(null);
        }}
        workPackage={selectedWorkPackage}
        onSave={(updatedWorkPackage) => {
          // Handle work package updates
          setWorkPackageDrawerOpen(false);
          setSelectedWorkPackage(null);
          toast.success('Work Package updated successfully');
        }}
        mode="template"
        showOwnerField={true}
        showDeadlineField={true}
        showStatusField={true}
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

export default EnhancedTemplateKanbanBoard;