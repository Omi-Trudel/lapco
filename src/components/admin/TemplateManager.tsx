import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Plus, Edit, Trash2, Copy, Eye, Building2, User, Briefcase, DollarSign, FileText, CheckCircle, GripVertical } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";

// Types
interface MatterType {
  id: string;
  matter_type: string;
  matter_name: string;
  matter_description?: string;
}

interface Template {
  id: string;
  name: string;
  description?: string;
  mandate_type: string;
  phases: any;
  status_template: string;
  created_at: string;
  updated_at: string;
  organization_id?: string;
  owner_id?: string;
  source_system_template_id?: string;
  source_company_template_id?: string;
}

const TemplateManager: React.FC = () => {
  const navigate = useNavigate();
  const [systemTemplates, setSystemTemplates] = useState<Template[]>([]);
  const [companyTemplates, setCompanyTemplates] = useState<Template[]>([]);
  const [personalTemplates, setPersonalTemplates] = useState<Template[]>([]);
  const [matterTypes, setMatterTypes] = useState<MatterType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [editingTemplateType, setEditingTemplateType] = useState<string>('');
  
  // Form state
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    description: '',
    mandate_type: 'contract' as const,
    matter_type: '',
    template_type: 'personal' as 'system' | 'company' | 'personal'
  });

  // Edit form state
  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    mandate_type: 'contract' as const,
    status_template: 'active'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      // Load matter types
      const { data: matterTypesData } = await supabase
        .from('matter_types')
        .select('*')
        .order('matter_name');

      // Load system templates
      const { data: systemData } = await supabase
        .from('system_templates')
        .select('*')
        .order('created_at', { ascending: false });

      // Load company templates
      const { data: companyData } = await supabase
        .from('company_templates')
        .select('*')
        .order('created_at', { ascending: false });

      // Load personal templates
      const { data: personalData } = await supabase
        .from('personal_templates')
        .select('*')
        .order('created_at', { ascending: false });

      setMatterTypes(matterTypesData || []);
      setSystemTemplates((systemData || []).map(t => ({ ...t, phases: Array.isArray(t.phases) ? t.phases : [] })));
      setCompanyTemplates((companyData || []).map(t => ({ ...t, phases: Array.isArray(t.phases) ? t.phases : [] })));
      setPersonalTemplates((personalData || []).map(t => ({ ...t, phases: Array.isArray(t.phases) ? t.phases : [] })));
    } catch (error) {
      console.error('Error loading templates:', error);
      toast.error('Fehler beim Laden der Vorlagen');
    } finally {
      setIsLoading(false);
    }
  };

  const getDefaultPhases = (matterType: string) => {
    // Return default phases with M&A template structure and styling
    return [
      {
        id: "phase1",
        name: "Phase 1: Vorbereitung",
        color: "bg-primary/10",
        assumptions: "Grundlegende Annahmen für diese Phase",
        in_scope: [
          "Leistung 1",
          "Leistung 2",
          "Leistung 3"
        ],
        out_scope: [
          "Ausgeschlossene Leistung 1",
          "Ausgeschlossene Leistung 2"
        ],
        buckets: [
          { id: "bucket1", title: "Bucket 1", color: "bg-gray-100" },
          { id: "bucket2", title: "Bucket 2", color: "bg-blue-100" },
          { id: "bucket3", title: "Bucket 3", color: "bg-yellow-100" },
          { id: "bucket4", title: "Bucket 4", color: "bg-green-100" }
        ],
        work_packages: [
          {
            id: "wp1",
            title: "Beispiel Arbeitspaket",
            description: "Beschreibung des Arbeitspakets",
            fee_model: "Aufwand",
            status: "backlog",
            owner: "Team Lead",
            due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            in_scope: ["Element 1", "Element 2"],
            out_of_scope: ["Element 3"],
            pricing_type: "aufwand",
            pricing_details: {}
          }
        ]
      }
    ];
  };

  const handleCreateTemplate = async () => {
    try {
      const defaultPhases = getDefaultPhases(newTemplate.matter_type);
      const table = `${newTemplate.template_type}_templates`;
      
      const templateData = {
        name: newTemplate.name,
        description: newTemplate.description,
        mandate_type: newTemplate.mandate_type,
        phases: defaultPhases,
        status_template: 'active'
      };

      // Add specific fields based on template type
      if (newTemplate.template_type === 'company') {
        // Company templates need organization_id
        const { data: orgData } = await supabase
          .from('organization_users')
          .select('organization_id')
          .eq('user_id', (await supabase.auth.getUser()).data.user?.id)
          .single();
        
        if (orgData) {
          (templateData as any).organization_id = orgData.organization_id;
        }
      } else if (newTemplate.template_type === 'personal') {
        // Personal templates need owner_id and organization_id
        const { data: userData } = await supabase.auth.getUser();
        const { data: orgData } = await supabase
          .from('organization_users')
          .select('organization_id')
          .eq('user_id', userData.user?.id)
          .single();
        
        (templateData as any).owner_id = userData.user?.id;
        if (orgData) {
          (templateData as any).organization_id = orgData.organization_id;
        }
      }

      const { error } = await supabase
        .from(table as any)
        .insert(templateData);

      if (error) throw error;

      toast.success('Vorlage erfolgreich erstellt');
      setIsCreateDialogOpen(false);
      setNewTemplate({
        name: '',
        description: '',
        mandate_type: 'contract',
        matter_type: '',
        template_type: 'personal'
      });
      loadData();
    } catch (error) {
      console.error('Error creating template:', error);
      toast.error('Fehler beim Erstellen der Vorlage');
    }
  };

  const handleDragEnd = async (result: any) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;
    
    // Only allow copying from company to personal templates
    if (source.droppableId === 'company' && destination.droppableId === 'personal') {
      const template = companyTemplates.find(t => t.id === draggableId);
      if (template) {
        await handleCopyTemplate(template, 'company', 'personal');
      }
    }
  };

  const handleCopyTemplate = async (template: Template, sourceType: string, targetType: 'company' | 'personal') => {
    try {
      const table = `${targetType}_templates`;
      
      // Generate unique name with "(Kopie)" suffix for personal templates
      let templateName = template.name;
      if (targetType === 'personal') {
        const existingNames = personalTemplates
          .filter(t => t.name.startsWith(template.name))
          .map(t => t.name);
        
        let copyName = `${template.name} (Kopie)`;
        let copyNumber = 2;
        
        while (existingNames.includes(copyName)) {
          copyName = `${template.name} (Kopie ${copyNumber})`;
          copyNumber++;
        }
        
        templateName = copyName;
      }
      
      const templateData = {
        name: templateName,
        description: template.description,
        mandate_type: template.mandate_type,
        phases: template.phases,
        status_template: 'active'
      };

      // Add source reference
      if (sourceType === 'system') {
        (templateData as any).source_system_template_id = template.id;
      } else if (sourceType === 'company') {
        (templateData as any).source_company_template_id = template.id;
      }

      // Add ownership fields
      if (targetType === 'company') {
        const { data: orgData } = await supabase
          .from('organization_users')
          .select('organization_id')
          .eq('user_id', (await supabase.auth.getUser()).data.user?.id)
          .single();
        
        if (orgData) {
          (templateData as any).organization_id = orgData.organization_id;
        }
      } else if (targetType === 'personal') {
        const { data: userData } = await supabase.auth.getUser();
        const { data: orgData } = await supabase
          .from('organization_users')
          .select('organization_id')
          .eq('user_id', userData.user?.id)
          .single();
        
        (templateData as any).owner_id = userData.user?.id;
        if (orgData) {
          (templateData as any).organization_id = orgData.organization_id;
        }
      }

      const { error } = await supabase
        .from(table as any)
        .insert(templateData);

      if (error) throw error;

      toast.success(`Vorlage erfolgreich zu ${targetType === 'company' ? 'Unternehmensvorlagen' : 'persönlichen Vorlagen'} kopiert`);
      loadData();
    } catch (error) {
      console.error('Error copying template:', error);
      toast.error('Fehler beim Kopieren der Vorlage');
    }
  };

  const handleDeleteTemplate = async (templateId: string, templateType: string) => {
    try {
      const table = `${templateType}_templates`;
      const { error } = await supabase
        .from(table as any)
        .delete()
        .eq('id', templateId);

      if (error) throw error;

      toast.success('Vorlage gelöscht');
      loadData();
    } catch (error) {
      console.error('Error deleting template:', error);
      toast.error('Fehler beim Löschen der Vorlage');
    }
  };

  const handleCopyPersonalTemplate = async (template: Template) => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      const { data: orgData } = await supabase
        .from('organization_users')
        .select('organization_id')
        .eq('user_id', userData.user?.id)
        .single();

      // Generate unique name with suffix
      const existingNames = personalTemplates
        .filter(t => t.name.startsWith(template.name))
        .map(t => t.name);
      
      let copyName = `${template.name} (Kopie)`;
      let copyNumber = 2;
      
      while (existingNames.includes(copyName)) {
        copyName = `${template.name} (Kopie ${copyNumber})`;
        copyNumber++;
      }

      const templateData = {
        name: copyName,
        description: template.description,
        mandate_type: template.mandate_type as any,
        phases: template.phases,
        status_template: 'active',
        owner_id: userData.user?.id,
        organization_id: orgData?.organization_id
      };

      const { error } = await supabase
        .from('personal_templates')
        .insert(templateData);

      if (error) throw error;

      toast.success('Vorlage erfolgreich kopiert');
      loadData();
    } catch (error) {
      console.error('Error copying personal template:', error);
      toast.error('Fehler beim Kopieren der Vorlage');
    }
  };

  const handleEditTemplate = (template: Template, templateType: string) => {
    navigate(`/template-workflow/${template.id}?templateType=${templateType}&source=admin`);
  };

  const handleEditTemplateMetadata = (template: Template, templateType: string) => {
    setEditingTemplate(template);
    setEditingTemplateType(templateType);
    setEditForm({
      name: template.name,
      description: template.description || '',
      mandate_type: template.mandate_type as any,
      status_template: template.status_template
    });
    setIsEditDrawerOpen(true);
  };

  const handleSaveTemplateMetadata = async () => {
    if (!editingTemplate || !editingTemplateType) return;
    
    try {
      const table = `${editingTemplateType}_templates`;
      const { error } = await supabase
        .from(table as any)
        .update({
          name: editForm.name,
          description: editForm.description,
          mandate_type: editForm.mandate_type,
          status_template: editForm.status_template,
          updated_at: new Date().toISOString()
        })
        .eq('id', editingTemplate.id);

      if (error) throw error;

      toast.success('Vorlage erfolgreich aktualisiert');
      setIsEditDrawerOpen(false);
      setEditingTemplate(null);
      setEditingTemplateType('');
      loadData();
    } catch (error) {
      console.error('Error updating template metadata:', error);
      toast.error('Fehler beim Aktualisieren der Vorlage');
    }
  };

  const handleCancelEdit = () => {
    setIsEditDrawerOpen(false);
    setEditingTemplate(null);
    setEditingTemplateType('');
    setEditForm({
      name: '',
      description: '',
      mandate_type: 'contract',
      status_template: 'active'
    });
  };

  const DraggableTemplateCard = ({ template, type, index }: { 
    template: Template; 
    type: string;
    index: number;
  }) => {
    const phases = Array.isArray(template.phases) ? template.phases : [];
    const phaseCount = phases.length;
    const workPackageCount = phases.reduce((total, phase) => 
      total + (phase.work_packages?.length || 0), 0) || 0;
    const pricingModels = phases.reduce((models, phase) => {
      phase.work_packages?.forEach((wp: any) => {
        if (wp.fee_model && !models.includes(wp.fee_model)) {
          models.push(wp.fee_model);
        }
      });
      return models;
    }, [] as string[]) || [];

    const isDraggable = type === 'company';

    return (
      <Draggable 
        draggableId={template.id} 
        index={index}
        isDragDisabled={!isDraggable}
      >
        {(provided, snapshot) => (
          <Card 
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...(isDraggable ? provided.dragHandleProps : {})}
            className={`shadow-card hover:shadow-elevated transition-all ${
              snapshot.isDragging ? 'shadow-professional rotate-2' : ''
            } ${isDraggable ? 'cursor-grab active:cursor-grabbing' : ''}`}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  {type === 'system' && <Building2 className="h-5 w-5 text-primary" />}
                  {type === 'company' && <Briefcase className="h-5 w-5 text-accent" />}
                  {type === 'personal' && <User className="h-5 w-5 text-warning" />}
                  <CardTitle className="text-lg text-legal-gray">{template.name}</CardTitle>
                </div>
                <Badge 
                  variant={template.status_template === 'active' ? 'default' : 'secondary'}
                  className="text-xs"
                >
                  {template.status_template === 'active' ? 'Aktiv' : 'Inaktiv'}
                </Badge>
              </div>
              {template.description && (
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {template.description}
                </p>
              )}
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              {/* Stats similar to M&A template */}
              <div className="grid grid-cols-3 gap-2">
                <div className="flex items-center gap-1">
                  <div className="p-1 rounded bg-primary/10">
                    <Building2 className="h-3 w-3 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Phasen</p>
                    <p className="text-sm font-semibold text-legal-gray">{phaseCount}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-1">
                  <div className="p-1 rounded bg-accent/10">
                    <FileText className="h-3 w-3 text-accent" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Pakete</p>
                    <p className="text-sm font-semibold text-legal-gray">{workPackageCount}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-1">
                  <div className="p-1 rounded bg-warning/10">
                    <DollarSign className="h-3 w-3 text-warning" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Modelle</p>
                    <p className="text-sm font-semibold text-legal-gray">{pricingModels.length}</p>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-between text-sm">
                <Badge variant="outline" className="text-xs">
                  {template.mandate_type}
                </Badge>
              </div>
              
              <div className="flex items-center gap-1 flex-wrap">
                {/* Show Bearbeiten button for company and personal templates */}
                {(type === 'company' || type === 'personal') && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditTemplateMetadata(template, type);
                    }}
                  >
                    <Edit className="h-4 w-4 mr-1" />
                    Bearbeiten
                  </Button>
                )}
                
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEditTemplate(template, type);
                  }}
                >
                  <Eye className="h-4 w-4 mr-1" />
                  Öffnen
                </Button>
                
                {type === 'personal' && (
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopyPersonalTemplate(template);
                      }}
                    >
                      <Copy className="h-4 w-4 mr-1" />
                      Kopieren
                    </Button>
                    
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 px-2 text-destructive"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Vorlage löschen</AlertDialogTitle>
                          <AlertDialogDescription>
                            Sind Sie sicher, dass Sie diese Vorlage löschen möchten? Diese Aktion kann nicht rückgängig gemacht werden.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Abbrechen</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDeleteTemplate(template.id, type)}>
                            Löschen
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </Draggable>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-legal-gray">Vorlagen-Verwaltung</h2>
          <p className="text-muted-foreground">
            Verwalten Sie System-, Unternehmens- und persönliche Vorlagen im M&A-Stil
          </p>
        </div>
        
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Neue Vorlage
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Neue Vorlage erstellen</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="template-name">Name *</Label>
                <Input
                  id="template-name"
                  value={newTemplate.name}
                  onChange={(e) => setNewTemplate({...newTemplate, name: e.target.value})}
                  placeholder="Vorlagenname"
                />
              </div>
              
              <div>
                <Label htmlFor="template-description">Beschreibung</Label>
                <Textarea
                  id="template-description"
                  value={newTemplate.description}
                  onChange={(e) => setNewTemplate({...newTemplate, description: e.target.value})}
                  placeholder="Beschreibung der Vorlage..."
                />
              </div>
              
              <div>
                <Label htmlFor="mandate-type">Mandatstyp</Label>
                <Select
                  value={newTemplate.mandate_type}
                  onValueChange={(value: any) => setNewTemplate({...newTemplate, mandate_type: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="contract">Vertrag</SelectItem>
                    <SelectItem value="ma">M&A</SelectItem>
                    <SelectItem value="litigation">Rechtsstreit</SelectItem>
                    <SelectItem value="compliance">Compliance</SelectItem>
                    <SelectItem value="employment">Arbeitsrecht</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="matter-type">Rechtsgebiet</Label>
                <Select
                  value={newTemplate.matter_type}
                  onValueChange={(value) => setNewTemplate({...newTemplate, matter_type: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Rechtsgebiet auswählen" />
                  </SelectTrigger>
                  <SelectContent>
                    {matterTypes.map((type) => (
                      <SelectItem key={type.id} value={type.matter_type}>
                        {type.matter_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="template-type">Vorlagentyp</Label>
                <Select
                  value={newTemplate.template_type}
                  onValueChange={(value: any) => setNewTemplate({...newTemplate, template_type: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="system">Systemvorlage</SelectItem>
                    <SelectItem value="company">Unternehmensvorlage</SelectItem>
                    <SelectItem value="personal">Persönliche Vorlage</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Abbrechen
                </Button>
                <Button onClick={handleCreateTemplate} disabled={!newTemplate.name}>
                  Erstellen
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Three-column Kanban Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Systemvorlagen Column */}
          <Droppable droppableId="system">
            {(provided) => (
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-gray-100 border-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-legal-gray">Systemvorlagen</h3>
                    <Badge variant="outline">
                      {systemTemplates.length}
                    </Badge>
                  </div>
                </div>
                
                <div 
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className="space-y-3 min-h-[600px]"
                >
                  {systemTemplates.map((template, index) => (
                    <DraggableTemplateCard
                      key={template.id}
                      template={template}
                      type="system"
                      index={index}
                    />
                  ))}
                  {provided.placeholder}
                  {systemTemplates.length === 0 && (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">Keine Systemvorlagen verfügbar</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </Droppable>

          {/* Unternehmensvorlagen Column */}
          <Droppable droppableId="company">
            {(provided, snapshot) => (
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-blue-100 border-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-legal-gray">Unternehmensvorlagen</h3>
                    <Badge variant="outline">
                      {companyTemplates.length}
                    </Badge>
                  </div>
                </div>
                
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`space-y-3 min-h-[600px] p-2 rounded-lg transition-colors ${
                    snapshot.isDraggingOver ? 'bg-blue-50 border-2 border-blue-200 border-dashed' : ''
                  }`}
                >
                  {companyTemplates.map((template, index) => (
                    <DraggableTemplateCard
                      key={template.id}
                      template={template}
                      type="company"
                      index={index}
                    />
                  ))}
                  {provided.placeholder}
                  {companyTemplates.length === 0 && (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">Keine Unternehmensvorlagen verfügbar</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </Droppable>

          {/* Persönliche Vorlagen Column */}
          <Droppable droppableId="personal">
            {(provided, snapshot) => (
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-yellow-100 border-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-legal-gray">Persönliche Vorlagen</h3>
                    <Badge variant="outline">
                      {personalTemplates.length}
                    </Badge>
                  </div>
                </div>
                
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`space-y-3 min-h-[600px] p-2 rounded-lg transition-colors ${
                    snapshot.isDraggingOver ? 'bg-yellow-50 border-2 border-yellow-200 border-dashed' : ''
                  }`}
                >
                  {personalTemplates.map((template, index) => (
                    <DraggableTemplateCard
                      key={template.id}
                      template={template}
                      type="personal"
                      index={index}
                    />
                  ))}
                  {provided.placeholder}
                  {personalTemplates.length === 0 && (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">Keine persönlichen Vorlagen verfügbar</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </Droppable>
        </div>
      </div>

      {/* Edit Template Metadata Drawer */}
      <Drawer open={isEditDrawerOpen} onOpenChange={setIsEditDrawerOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Vorlage bearbeiten</DrawerTitle>
            <DrawerDescription>
              Bearbeiten Sie die Metadaten der Vorlage "{editingTemplate?.name}"
            </DrawerDescription>
          </DrawerHeader>
          
          <div className="px-4 py-6 space-y-4">
            <div>
              <Label htmlFor="edit-name">Name *</Label>
              <Input
                id="edit-name"
                value={editForm.name}
                onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                placeholder="Vorlagenname"
              />
            </div>
            
            <div>
              <Label htmlFor="edit-description">Beschreibung</Label>
              <Textarea
                id="edit-description"
                value={editForm.description}
                onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                placeholder="Beschreibung der Vorlage..."
                rows={3}
              />
            </div>
            
            <div>
              <Label htmlFor="edit-mandate-type">Mandatstyp</Label>
              <Select
                value={editForm.mandate_type}
                onValueChange={(value: any) => setEditForm({...editForm, mandate_type: value})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="contract">Vertrag</SelectItem>
                  <SelectItem value="ma">M&A</SelectItem>
                  <SelectItem value="litigation">Rechtsstreit</SelectItem>
                  <SelectItem value="compliance">Compliance</SelectItem>
                  <SelectItem value="employment">Arbeitsrecht</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="edit-status">Status</Label>
              <Select
                value={editForm.status_template}
                onValueChange={(value) => setEditForm({...editForm, status_template: value})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Aktiv</SelectItem>
                  <SelectItem value="draft">Entwurf</SelectItem>
                  <SelectItem value="archived">Archiviert</SelectItem>
                  <SelectItem value="under_review">In Überprüfung</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DrawerFooter>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={handleCancelEdit}>
                Abbrechen
              </Button>
              <Button 
                onClick={handleSaveTemplateMetadata}
                disabled={!editForm.name}
              >
                Speichern
              </Button>
            </div>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </DragDropContext>
  );
};

export default TemplateManager;