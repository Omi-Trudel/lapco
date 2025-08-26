import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Copy, Edit, Trash2, MoreVertical, Filter, Search } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useOrganizations } from '@/hooks/useOrganizations';
import { toast } from 'sonner';

interface Template {
  id: string;
  name: string;
  description?: string;
  mandate_type: string;
  status: string;
  owner_id?: string;
  created_by?: string;
  organization_id?: string;
  created_at: string;
  is_system: boolean;
  owner_name?: string;
}

interface TemplateKanbanBoardProps {
  onTemplateSelect?: (template: Template) => void;
}

const mandateTypeLabels = {
  litigation: 'Rechtsstreit',
  contract: 'Vertragsrecht',
  compliance: 'Compliance',
  corporate: 'Gesellschaftsrecht',
  employment: 'Arbeitsrecht',
  ip: 'Geistiges Eigentum',
  real_estate: 'Immobilienrecht',
  tax: 'Steuerrecht'
};

const statusLabels = {
  draft: 'Entwurf',
  active: 'Aktiv',
  archived: 'Archiviert',
  under_review: 'Prüfung'
};

const statusColors = {
  draft: 'bg-yellow-100 text-yellow-800',
  active: 'bg-green-100 text-green-800',
  archived: 'bg-gray-100 text-gray-800',
  under_review: 'bg-blue-100 text-blue-800'
};

export function TemplateKanbanBoard({ onTemplateSelect }: TemplateKanbanBoardProps) {
  const { user } = useAuth();
  const { selectedOrganization, isSystemAdmin } = useOrganizations();
  const [templates, setTemplates] = useState<{ system: Template[], company: Template[] }>({
    system: [],
    company: []
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [mandateTypeFilter, setMandateTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    loadTemplates();
  }, [selectedOrganization]);

  const loadTemplates = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      // Load system templates
      const { data: systemTemplates, error: systemError } = await supabase
        .from('system_templates')
        .select(`
          id,
          name,
          description,
          mandate_type,
          status,
          owner_id,
          created_at
        `)
        .order('created_at', { ascending: false });

      if (systemError) throw systemError;

      // Load company templates for selected organization
      let companyTemplates = [];
      if (selectedOrganization && selectedOrganization !== 'all') {
        const { data, error } = await supabase
          .from('company_templates')
          .select(`
            id,
            name,
            description,
            mandate_type,
            status,
            created_by,
            organization_id,
            created_at,
            profiles:created_by(display_name)
          `)
          .eq('organization_id', selectedOrganization)
          .order('created_at', { ascending: false });

        if (error) throw error;
        companyTemplates = data || [];
      }

      const formattedSystemTemplates = (systemTemplates || []).map(t => ({
        ...t,
        is_system: true,
        owner_name: 'System'
      }));

      const formattedCompanyTemplates = companyTemplates.map(t => ({
        ...t,
        is_system: false,
        owner_id: t.created_by,
        owner_name: t.profiles?.display_name || 'Unbekannt'
      }));

      setTemplates({
        system: formattedSystemTemplates,
        company: formattedCompanyTemplates
      });
    } catch (error) {
      console.error('Error loading templates:', error);
      toast.error('Fehler beim Laden der Vorlagen');
    } finally {
      setLoading(false);
    }
  };

  const copySystemTemplate = async (template: Template) => {
    if (!selectedOrganization || selectedOrganization === 'all') {
      toast.error('Bitte wählen Sie eine Organisation aus');
      return;
    }

    try {
      const { data, error } = await supabase
        .from('company_templates')
        .insert({
          name: `${template.name} (Kopie)`,
          description: template.description,
          phases: [], // Will be populated later
          mandate_type: template.mandate_type as any,
          status: 'draft' as any,
          organization_id: selectedOrganization,
          created_by: user!.id
        })
        .select()
        .single();

      if (error) throw error;

      toast.success('Vorlage erfolgreich kopiert');
      loadTemplates();
    } catch (error) {
      console.error('Error copying template:', error);
      toast.error('Fehler beim Kopieren der Vorlage');
    }
  };

  const deleteTemplate = async (template: Template) => {
    if (template.is_system && !isSystemAdmin) {
      toast.error('Keine Berechtigung zum Löschen von Systemvorlagen');
      return;
    }

    try {
      const tableName = template.is_system ? 'system_templates' : 'company_templates';
      const { error } = await supabase
        .from(tableName)
        .delete()
        .eq('id', template.id);

      if (error) throw error;

      toast.success('Vorlage erfolgreich gelöscht');
      loadTemplates();
    } catch (error) {
      console.error('Error deleting template:', error);
      toast.error('Fehler beim Löschen der Vorlage');
    }
  };

  const onDragEnd = (result: any) => {
    const { source, destination } = result;

    if (!destination) return;
    if (source.droppableId === destination.droppableId) return;

    const template = source.droppableId === 'system' 
      ? templates.system.find(t => t.id === result.draggableId)
      : templates.company.find(t => t.id === result.draggableId);

    if (!template) return;

    // Only allow copying from system to company
    if (source.droppableId === 'system' && destination.droppableId === 'company') {
      copySystemTemplate(template);
    }
  };

  const filteredTemplates = (templateList: Template[]) => {
    return templateList.filter(template => {
      const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (template.description || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesMandateType = mandateTypeFilter === 'all' || template.mandate_type === mandateTypeFilter;
      const matchesStatus = statusFilter === 'all' || template.status === statusFilter;
      
      return matchesSearch && matchesMandateType && matchesStatus;
    });
  };

  const renderTemplate = (template: Template, index: number) => (
    <Draggable key={template.id} draggableId={template.id} index={index}>
      {(provided, snapshot) => (
        <Card
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`mb-3 cursor-pointer transition-shadow hover:shadow-md ${
            snapshot.isDragging ? 'shadow-lg' : ''
          }`}
          onClick={() => onTemplateSelect?.(template)}
        >
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between">
              <CardTitle className="text-sm font-medium line-clamp-2">
                {template.name}
              </CardTitle>
              <DropdownMenu>
                <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <MoreVertical className="h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onTemplateSelect?.(template); }}>
                    <Edit className="h-4 w-4 mr-2" />
                    Bearbeiten
                  </DropdownMenuItem>
                  {template.is_system && (
                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); copySystemTemplate(template); }}>
                      <Copy className="h-4 w-4 mr-2" />
                      Kopieren
                    </DropdownMenuItem>
                  )}
                  {(!template.is_system || isSystemAdmin) && (
                    <DropdownMenuItem 
                      onClick={(e) => { e.stopPropagation(); deleteTemplate(template); }}
                      className="text-destructive"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Löschen
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            {template.description && (
              <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                {template.description}
              </p>
            )}
            <div className="flex flex-wrap gap-1 mb-2">
              <Badge variant="outline" className="text-xs">
                {mandateTypeLabels[template.mandate_type as keyof typeof mandateTypeLabels]}
              </Badge>
              <Badge className={`text-xs ${statusColors[template.status as keyof typeof statusColors]}`}>
                {statusLabels[template.status as keyof typeof statusLabels]}
              </Badge>
            </div>
            <div className="text-xs text-muted-foreground">
              von {template.owner_name}
            </div>
          </CardContent>
        </Card>
      )}
    </Draggable>
  );

  if (loading) {
    return <div className="flex justify-center p-8">Lädt Vorlagen...</div>;
  }

  return (
    <div className="space-y-4">
      {/* Filter Section */}
      <div className="flex flex-wrap gap-4 p-4 bg-muted/30 rounded-lg">
        <div className="flex-1 min-w-[200px]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Vorlagen durchsuchen..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
        <Select value={mandateTypeFilter} onValueChange={setMandateTypeFilter}>
          <SelectTrigger className="w-[180px]">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Mandatstyp" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Alle Mandatstypen</SelectItem>
            {Object.entries(mandateTypeLabels).map(([key, label]) => (
              <SelectItem key={key} value={key}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Alle Status</SelectItem>
            {Object.entries(statusLabels).map(([key, label]) => (
              <SelectItem key={key} value={key}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Kanban Board */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* System Templates */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              Systemvorlagen
              <Badge variant="secondary" className="ml-2">
                {filteredTemplates(templates.system).length}
              </Badge>
            </h3>
            <Droppable droppableId="system">
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`min-h-[400px] p-4 rounded-lg border-2 border-dashed transition-colors ${
                    snapshot.isDraggingOver ? 'border-primary bg-primary/5' : 'border-muted'
                  }`}
                >
                  {filteredTemplates(templates.system).map((template, index) =>
                    renderTemplate(template, index)
                  )}
                  {provided.placeholder}
                  {filteredTemplates(templates.system).length === 0 && (
                    <div className="text-center text-muted-foreground py-8">
                      Keine Systemvorlagen gefunden
                    </div>
                  )}
                </div>
              )}
            </Droppable>
          </div>

          {/* Company Templates */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              Unsere Vorlagen
              <Badge variant="secondary" className="ml-2">
                {filteredTemplates(templates.company).length}
              </Badge>
            </h3>
            <Droppable droppableId="company">
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`min-h-[400px] p-4 rounded-lg border-2 border-dashed transition-colors ${
                    snapshot.isDraggingOver ? 'border-primary bg-primary/5' : 'border-muted'
                  }`}
                >
                  {filteredTemplates(templates.company).map((template, index) =>
                    renderTemplate(template, index)
                  )}
                  {provided.placeholder}
                  {filteredTemplates(templates.company).length === 0 && (
                    <div className="text-center text-muted-foreground py-8">
                      {selectedOrganization === 'all' 
                        ? 'Bitte wählen Sie eine Organisation aus'
                        : 'Keine Unternehmensvorlagen vorhanden. Ziehen Sie eine Systemvorlage hierher, um sie zu kopieren.'
                      }
                    </div>
                  )}
                </div>
              )}
            </Droppable>
          </div>
        </div>
      </DragDropContext>

      {isSystemAdmin && (
        <div className="mt-4 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-700">
            💡 <strong>Tipp:</strong> Ziehen Sie Vorlagen von "Systemvorlagen" zu "Unsere Vorlagen", um sie zu kopieren.
          </p>
        </div>
      )}
    </div>
  );
}