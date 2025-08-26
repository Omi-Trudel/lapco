import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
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
import { Copy, Plus, Edit, Trash2, FileText, Building2, User, Archive, ChevronDown, ChevronUp } from 'lucide-react';
import { toast } from 'sonner';

interface Template {
  id: string;
  name: string;
  description: string | null;
  status: string;
  mandate_type: string;
  created_at: string;
  created_by?: string;
  owner_id?: string;
  organization_id?: string;
  source_system_template_id?: string;
  source_company_template_id?: string;
  phases: any;
}

interface KanbanColumnProps {
  title: string;
  icon: any;
  templates: Template[];
  columnId: string;
  canDrop: boolean;
  canCreate: boolean;
  isArchive?: boolean;
  onEdit?: (template: Template) => void;
  onDelete?: (templateId: string) => void;
  onArchive?: (templateId: string) => void;
  onUnarchive?: (templateId: string) => void;
  onCreate?: () => void;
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
    data: { template }
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      {...listeners} 
      {...attributes}
      className={isDragging ? 'opacity-50' : ''}
    >
      <Card className="mb-3 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex justify-between items-start mb-2">
            <h4 className="font-medium text-sm">{template.name}</h4>
            <Badge variant="secondary" className="text-xs">
              {template.status}
            </Badge>
          </div>
          {template.description && (
            <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
              {template.description}
            </p>
          )}
          <div className="flex justify-between items-center">
            <Badge variant="outline" className="text-xs">
              {template.mandate_type}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {new Date(template.created_at).toLocaleDateString()}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

const TemplateCard = ({ template }: { template: Template }) => (
  <Card className="mb-3 hover:shadow-md transition-shadow">
    <CardContent className="p-4">
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-medium text-sm">{template.name}</h4>
        <Badge variant="secondary" className="text-xs">
          {template.status}
        </Badge>
      </div>
      {template.description && (
        <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
          {template.description}
        </p>
      )}
      <div className="flex justify-between items-center">
        <Badge variant="outline" className="text-xs">
          {template.mandate_type}
        </Badge>
        <span className="text-xs text-muted-foreground">
          {new Date(template.created_at).toLocaleDateString()}
        </span>
      </div>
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
  isArchive = false,
  onEdit, 
  onDelete, 
  onArchive,
  onUnarchive,
  onCreate 
}: KanbanColumnProps) => {
  const { isOver, setNodeRef } = useDroppable({
    id: columnId,
    disabled: isArchive, // Disable dropping on archive columns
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
              {(columnId === 'system' || (columnId === 'company' && !isArchive)) ? (
                <DraggableTemplateCard template={template} />
              ) : (
                <TemplateCard template={template} />
              )}
              {(onEdit || onDelete || onArchive || onUnarchive) && (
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
                    {onArchive && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => onArchive(template.id)}
                        className="h-6 w-6 p-0 text-orange-600 hover:text-orange-600"
                        title="Archivieren"
                      >
                        <FileText className="h-3 w-3" />
                      </Button>
                    )}
                    {onUnarchive && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => onUnarchive(template.id)}
                        className="h-6 w-6 p-0 text-green-600 hover:text-green-600"
                        title="Wiederherstellen"
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    )}
                    {onDelete && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => onDelete(template.id)}
                        className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                        title="Endgültig löschen"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
          {templates.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">{isArchive ? 'Keine archivierten Vorlagen' : 'Keine Vorlagen vorhanden'}</p>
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
  type 
}: { 
  open: boolean; 
  onOpenChange: (open: boolean) => void; 
  onSubmit: (data: any) => void;
  type: 'system' | 'company' | 'personal';
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    mandate_type: 'contract',
    status: 'active'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    setFormData({ name: '', description: '', mandate_type: 'contract', status: 'active' });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Neue Vorlage erstellen</DialogTitle>
            <DialogDescription>
              Erstellen Sie eine neue {type === 'company' ? 'Unternehmens' : 'persönliche'} Vorlage
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Vorlagenname"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="description">Beschreibung</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Beschreibung der Vorlage..."
                rows={3}
              />
            </div>
            
            <div>
              <Label htmlFor="mandate_type">Mandatstyp</Label>
              <Select value={formData.mandate_type} onValueChange={(value) => setFormData({ ...formData, mandate_type: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="contract">Contract</SelectItem>
                  <SelectItem value="litigation">Litigation</SelectItem>
                  <SelectItem value="compliance">Compliance</SelectItem>
                  <SelectItem value="corporate">Corporate</SelectItem>
                  <SelectItem value="employment">Employment</SelectItem>
                  <SelectItem value="ip">IP</SelectItem>
                  <SelectItem value="real_estate">Real Estate</SelectItem>
                  <SelectItem value="tax">Tax</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Abbrechen
            </Button>
            <Button type="submit" disabled={!formData.name}>
              Erstellen
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default function TemplateManager() {
  const { user } = useAuth();
  const [systemTemplates, setSystemTemplates] = useState<Template[]>([]);
  const [companyTemplates, setCompanyTemplates] = useState<Template[]>([]);
  const [personalTemplates, setPersonalTemplates] = useState<Template[]>([]);
  const [archivedCompanyTemplates, setArchivedCompanyTemplates] = useState<Template[]>([]);
  const [archivedPersonalTemplates, setArchivedPersonalTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draggedTemplate, setDraggedTemplate] = useState<Template | null>(null);
  const [userRole, setUserRole] = useState<'admin' | 'user'>('user');
  const [userOrganization, setUserOrganization] = useState<string | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [createDialogType, setCreateDialogType] = useState<'company' | 'personal'>('company');
  const [showArchive, setShowArchive] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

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
      // Load system templates
      const { data: systemData } = await supabase
        .from('system_templates')
        .select('*')
        .eq('status', 'active')
        .order('name');

      // Load active company templates for user's organization
      const { data: companyData } = await supabase
        .from('company_templates')
        .select('*')
        .eq('status', 'active')
        .order('name');

      // Load active personal templates for current user
      const { data: personalData } = await supabase
        .from('personal_templates')
        .select('*')
        .eq('owner_id', user?.id)
        .eq('status', 'active')
        .order('name');

      // Load archived company templates
      const { data: archivedCompanyData } = await supabase
        .from('company_templates')
        .select('*')
        .eq('status', 'archived')
        .order('name');

      // Load archived personal templates
      const { data: archivedPersonalData } = await supabase
        .from('personal_templates')
        .select('*')
        .eq('owner_id', user?.id)
        .eq('status', 'archived')
        .order('name');

      setSystemTemplates((systemData || []).map(item => ({ ...item, phases: item.phases || [] })));
      setCompanyTemplates((companyData || []).map(item => ({ ...item, phases: item.phases || [] })));
      setPersonalTemplates((personalData || []).map(item => ({ ...item, phases: item.phases || [] })));
      setArchivedCompanyTemplates((archivedCompanyData || []).map(item => ({ ...item, phases: item.phases || [] })));
      setArchivedPersonalTemplates((archivedPersonalData || []).map(item => ({ ...item, phases: item.phases || [] })));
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
    if (!userOrganization) return;

    try {
      if (createDialogType === 'company') {
        const { error } = await supabase
          .from('company_templates')
          .insert({
            organization_id: userOrganization,
            created_by: user?.id,
            phases: [],
            ...data
          } as any);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('personal_templates')
          .insert({
            organization_id: userOrganization,
            owner_id: user?.id,
            phases: [],
            ...data
          } as any);
        if (error) throw error;
      }
      
      toast.success('Vorlage erfolgreich erstellt');
      loadTemplates();
    } catch (error) {
      console.error('Error creating template:', error);
      toast.error('Fehler beim Erstellen der Vorlage');
    }
  };

  const handleArchiveTemplate = async (templateId: string, type: 'company' | 'personal') => {
    try {
      const table = type === 'company' ? 'company_templates' : 'personal_templates';
      const { error } = await supabase
        .from(table)
        .update({ status: 'archived' })
        .eq('id', templateId);

      if (error) throw error;
      
      toast.success('Vorlage erfolgreich archiviert');
      loadTemplates();
    } catch (error) {
      console.error('Error archiving template:', error);
      toast.error('Fehler beim Archivieren der Vorlage');
    }
  };

  const handleUnarchiveTemplate = async (templateId: string, type: 'company' | 'personal') => {
    try {
      const table = type === 'company' ? 'company_templates' : 'personal_templates';
      const { error } = await supabase
        .from(table)
        .update({ status: 'active' })
        .eq('id', templateId);

      if (error) throw error;
      
      toast.success('Vorlage erfolgreich wiederhergestellt');
      loadTemplates();
    } catch (error) {
      console.error('Error unarchiving template:', error);
      toast.error('Fehler beim Wiederherstellen der Vorlage');
    }
  };

  const handleDeleteTemplate = async (templateId: string, type: 'company' | 'personal') => {
    try {
      const table = type === 'company' ? 'company_templates' : 'personal_templates';
      const { error } = await supabase
        .from(table)
        .delete()
        .eq('id', templateId);

      if (error) throw error;
      
      toast.success('Vorlage endgültig gelöscht');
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
      <div>
        <h2 className="text-2xl font-bold">Vorlagen-Verwaltung</h2>
        <p className="text-muted-foreground">
          Kanban-Board zur Verwaltung von System-, Unternehmens- und persönlichen Vorlagen
        </p>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <KanbanColumn
            title="Systemvorlagen"
            icon={FileText}
            templates={systemTemplates}
            columnId="system"
            canDrop={false}
            canCreate={false}
          />
          
          <KanbanColumn
            title="Unternehmensvorlagen"
            icon={Building2}
            templates={companyTemplates}
            columnId="company"
            canDrop={true}
            canCreate={userRole === 'admin'}
            onEdit={userRole === 'admin' ? (template) => console.log('Edit company template:', template) : undefined}
            onArchive={userRole === 'admin' ? (id) => handleArchiveTemplate(id, 'company') : undefined}
            onCreate={() => {
              setCreateDialogType('company');
              setCreateDialogOpen(true);
            }}
          />
          
          <KanbanColumn
            title="Meine Vorlagen"
            icon={User}
            templates={personalTemplates}
            columnId="personal"
            canDrop={true}
            canCreate={true}
            onEdit={(template) => console.log('Edit personal template:', template)}
            onArchive={(id) => handleArchiveTemplate(id, 'personal')}
            onCreate={() => {
              setCreateDialogType('personal');
              setCreateDialogOpen(true);
            }}
          />
        </div>

        {/* Archive Section */}
        {(archivedCompanyTemplates.length > 0 || archivedPersonalTemplates.length > 0) && (
          <div className="mt-8">
            <Card>
              <CardHeader 
                className="cursor-pointer"
                onClick={() => setShowArchive(!showArchive)}
              >
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Archive className="h-5 w-5" />
                  Archivierte Vorlagen
                  <Badge variant="secondary" className="ml-auto">
                    {archivedCompanyTemplates.length + archivedPersonalTemplates.length}
                  </Badge>
                  {showArchive ? (
                    <ChevronUp className="h-4 w-4 ml-2" />
                  ) : (
                    <ChevronDown className="h-4 w-4 ml-2" />
                  )}
                </CardTitle>
              </CardHeader>
              
              {showArchive && (
                <CardContent>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <KanbanColumn
                      title="Archivierte Unternehmensvorlagen"
                      icon={Building2}
                      templates={archivedCompanyTemplates}
                      columnId="archived-company"
                      canDrop={false}
                      canCreate={false}
                      isArchive={true}
                      onUnarchive={userRole === 'admin' ? (id) => handleUnarchiveTemplate(id, 'company') : undefined}
                      onDelete={userRole === 'admin' ? (id) => handleDeleteTemplate(id, 'company') : undefined}
                    />
                    
                    <KanbanColumn
                      title="Archivierte persönliche Vorlagen"
                      icon={User}
                      templates={archivedPersonalTemplates}
                      columnId="archived-personal"
                      canDrop={false}
                      canCreate={false}
                      isArchive={true}
                      onUnarchive={(id) => handleUnarchiveTemplate(id, 'personal')}
                      onDelete={(id) => handleDeleteTemplate(id, 'personal')}
                    />
                  </div>
                </CardContent>
              )}
            </Card>
          </div>
        )}

        <DragOverlay>
          {activeId && draggedTemplate ? (
            <TemplateCard template={draggedTemplate} />
          ) : null}
        </DragOverlay>
      </DndContext>

      <CreateTemplateDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSubmit={handleCreateTemplate}
        type={createDialogType}
      />
    </div>
  );
}