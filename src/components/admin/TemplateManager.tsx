import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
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
import { Plus, Edit, Trash2, Copy, Eye, Building2, User, Briefcase, FileText, CheckCircle, GripVertical, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useOrganizationAdmin } from '@/hooks/useOrganizationAdmin';
import { useOrganization } from '@/providers/OrganizationProvider';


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
  matter_type: string;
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
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const { isAdmin } = useOrganizationAdmin();
  const { activeOrgId } = useOrganization();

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
    matter_type: 'contract',
    template_type: 'personal' as 'system' | 'company' | 'personal'
  });

  // Edit form state
  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    matter_type: 'contract',
    status_template: 'active'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      // Load matter types
      const { data: matterTypesData } = await supabase.
      from('matter_types').
      select('*').
      order('matter_name');

      // Load system templates
      const { data: systemData } = await supabase.
      from('system_templates').
      select('*').
      order('created_at', { ascending: false });

      // Load company templates
      const { data: companyData } = await supabase.
      from('company_templates').
      select('*').
      order('sort_order', { ascending: true, nullsFirst: false }).
      order('created_at', { ascending: false });

      // Load personal templates
      const { data: personalData } = await supabase.
      from('personal_templates').
      select('*').
      order('sort_order', { ascending: true, nullsFirst: false }).
      order('created_at', { ascending: false });

      setMatterTypes(matterTypesData || []);
      setSystemTemplates(systemData || []);
      setCompanyTemplates(companyData || []);
      setPersonalTemplates(personalData || []);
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
      "Leistung 3"],

      out_scope: [
      "Ausgeschlossene Leistung 1",
      "Ausgeschlossene Leistung 2"],

      buckets: [
      { id: "bucket1", title: "Bucket 1", color: "bg-gray-100" },
      { id: "bucket2", title: "Bucket 2", color: "bg-blue-100" },
      { id: "bucket3", title: "Bucket 3", color: "bg-yellow-100" },
      { id: "bucket4", title: "Bucket 4", color: "bg-green-100" }],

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
      }]

    }];

  };

  const handleCreateTemplate = async () => {
    try {
      const defaultPhases = getDefaultPhases(newTemplate.matter_type);
      const table = `${newTemplate.template_type}_templates`;

      const templateData = {
        name: newTemplate.name,
        description: newTemplate.description,
        matter_type: newTemplate.matter_type,
        phases: defaultPhases,
        status_template: 'active'
      };

      // Add specific fields based on template type
      if (newTemplate.template_type === 'company') {
        const { data: userData } = await supabase.auth.getUser();
        (templateData as any).created_by = userData.user?.id;
      } else if (newTemplate.template_type === 'personal') {
        const { data: userData } = await supabase.auth.getUser();
        (templateData as any).owner_id = userData.user?.id;
        (templateData as any).sort_order = personalTemplates.length;
      }

      const { error } = await supabase.
      from(table as any).
      insert(templateData);

      if (error) throw error;

      toast.success('Vorlage erfolgreich erstellt');
      setIsCreateDialogOpen(false);
      setNewTemplate({
        name: '',
        description: '',
        matter_type: 'contract',
        template_type: 'personal'
      });
      loadData();
    } catch (error) {
      console.error('Error creating template:', error);
      toast.error('Fehler beim Erstellen der Vorlage');
    }
  };

  const handleReorderPersonalTemplates = async (
  templates: Template[],
  sourceIndex: number,
  destinationIndex: number) =>
  {
    // Reorder locally first for instant UI feedback
    const reordered = Array.from(templates);
    const [removed] = reordered.splice(sourceIndex, 1);
    reordered.splice(destinationIndex, 0, removed);

    // Update local state immediately
    setPersonalTemplates(reordered);

    // Persist new order to database
    try {
      const updates = reordered.map((template, index) =>
      supabase.
      from('personal_templates').
      update({ sort_order: index }).
      eq('id', template.id)
      );

      await Promise.all(updates);
      toast.success('Reihenfolge gespeichert');
    } catch (error) {
      console.error('Error saving sort order:', error);
      toast.error('Fehler beim Speichern der Reihenfolge');
      // Reload to restore correct order on error
      loadData();
    }
  };

  const handleReorderCompanyTemplates = async (
  templates: Template[],
  sourceIndex: number,
  destinationIndex: number) =>
  {
    const reordered = Array.from(templates);
    const [removed] = reordered.splice(sourceIndex, 1);
    reordered.splice(destinationIndex, 0, removed);
    setCompanyTemplates(reordered);

    try {
      const updates = reordered.map((template, index) =>
      supabase.
      from('company_templates').
      update({ sort_order: index }).
      eq('id', template.id)
      );
      await Promise.all(updates);
      toast.success('Reihenfolge gespeichert');
    } catch (error) {
      console.error('Error saving company sort order:', error);
      toast.error('Fehler beim Speichern der Reihenfolge');
      loadData();
    }
  };

  const handleMoveTemplate = async (
  template: Template,
  sourceType: 'company' | 'personal',
  targetType: 'company' | 'personal',
  destinationIndex: number) =>
  {
    // Optimistic UI update
    const prevCompany = [...companyTemplates];
    const prevPersonal = [...personalTemplates];

    if (sourceType === 'company' && targetType === 'personal') {
      const newCompany = companyTemplates.filter((t) => t.id !== template.id);
      const newPersonal = Array.from(personalTemplates);
      newPersonal.splice(destinationIndex, 0, template);
      setCompanyTemplates(newCompany);
      setPersonalTemplates(newPersonal);
    } else if (sourceType === 'personal' && targetType === 'company') {
      const newPersonal = personalTemplates.filter((t) => t.id !== template.id);
      const newCompany = Array.from(companyTemplates);
      newCompany.splice(destinationIndex, 0, template);
      setPersonalTemplates(newPersonal);
      setCompanyTemplates(newCompany);
    }

    try {
      const targetTable = `${targetType}_templates`;
      const sourceTable = `${sourceType}_templates`;

      const templateData: any = {
        name: template.name,
        description: template.description,
        matter_type: template.matter_type,
        phases: template.phases,
        status_template: template.status_template || 'active',
        sort_order: destinationIndex
      };

      if (targetType === 'personal') {
        const { data: userData } = await supabase.auth.getUser();
        templateData.owner_id = userData.user?.id;
        if (sourceType === 'company') {
          templateData.source_company_template_id = template.id;
        }
      } else if (targetType === 'company') {
        const { data: userData } = await supabase.auth.getUser();
        templateData.created_by = userData.user?.id;
      }

      // Insert into target
      const { data: inserted, error: insertError } = await supabase.
      from(targetTable as any).
      insert(templateData).
      select().
      single();
      if (insertError) throw insertError;

      // Delete from source
      const { error: deleteError } = await supabase.
      from(sourceTable as any).
      delete().
      eq('id', template.id);
      if (deleteError) throw deleteError;

      // Recalculate sort_order for all items in destination list
      const destinationList = targetType === 'company' ?
      companyTemplates.filter((t) => t.id !== template.id) :
      personalTemplates.filter((t) => t.id !== template.id);

      // Build the final ordered list with the new item at the right position
      const finalList = Array.from(destinationList);
      finalList.splice(destinationIndex, 0, { ...template, id: (inserted as any).id });

      const sortUpdates = finalList.map((t, index) =>
      supabase.
      from(targetTable as any).
      update({ sort_order: index }).
      eq('id', t.id)
      );
      await Promise.all(sortUpdates);

      // Also recalculate sort_order for remaining source items
      const sourceList = sourceType === 'company' ?
      prevCompany.filter((t) => t.id !== template.id) :
      prevPersonal.filter((t) => t.id !== template.id);

      const sourceSortUpdates = sourceList.map((t, index) =>
      supabase.
      from(sourceTable as any).
      update({ sort_order: index }).
      eq('id', t.id)
      );
      await Promise.all(sourceSortUpdates);

      toast.success(
        `Vorlage zu ${targetType === 'company' ? 'Unternehmensvorlagen' : 'persönlichen Vorlagen'} verschoben`
      );
      loadData();
    } catch (error) {
      console.error('Error moving template:', error);
      toast.error('Fehler beim Verschieben der Vorlage');
      // Rollback optimistic update
      setCompanyTemplates(prevCompany);
      setPersonalTemplates(prevPersonal);
      loadData();
    }
  };

  const handleDragEnd = async (result: any) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;

    // Reordering within personal templates
    if (source.droppableId === 'personal' && destination.droppableId === 'personal') {
      if (source.index !== destination.index) {
        await handleReorderPersonalTemplates(
          personalTemplates,
          source.index,
          destination.index
        );
      }
      return;
    }

    // Reordering within company templates
    if (source.droppableId === 'company' && destination.droppableId === 'company') {
      if (source.index !== destination.index) {
        await handleReorderCompanyTemplates(
          companyTemplates,
          source.index,
          destination.index
        );
      }
      return;
    }

    // Move from company to personal
    if (source.droppableId === 'company' && destination.droppableId === 'personal') {
      const template = companyTemplates.find((t) => t.id === draggableId);
      if (template) {
        await handleMoveTemplate(template, 'company', 'personal', destination.index);
      }
      return;
    }

    // Move from personal to company
    if (source.droppableId === 'personal' && destination.droppableId === 'company') {
      const template = personalTemplates.find((t) => t.id === draggableId);
      if (template) {
        await handleMoveTemplate(template, 'personal', 'company', destination.index);
      }
      return;
    }

    // Copy from system to company (admin only)
    if (source.droppableId === 'system' && destination.droppableId === 'company') {
      if (!isAdmin) {
        toast.error('Nur Administratoren können Systemvorlagen kopieren');
        return;
      }
      const template = systemTemplates.find((t) => t.id === draggableId);
      if (template) {
        await handleCopyTemplate(template, 'system', 'company');
      }
      return;
    }
  };

  const handleCopyTemplate = async (template: Template, sourceType: string, targetType: 'company' | 'personal') => {
    try {
      const table = `${targetType}_templates`;

      // Generate unique name with "(Kopie)" suffix for personal templates
      let templateName = template.name;
      if (targetType === 'personal') {
        const existingNames = personalTemplates.
        filter((t) => t.name.startsWith(template.name)).
        map((t) => t.name);

        let copyName = `${template.name} (Kopie)`;
        let copyNumber = 2;

        while (existingNames.includes(copyName)) {
          copyName = `${template.name} (Kopie ${copyNumber})`;
          copyNumber++;
        }

        templateName = copyName;
      }

      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;

      const templateData: Record<string, any> = {
        name: templateName,
        description: template.description,
        matter_type: template.matter_type,
        phases: template.phases,
        status_template: 'active',
        created_by: userId,
        organization_id: activeOrgId
      };

      // Add source reference
      if (sourceType === 'system') {
        templateData.source_system_template_id = template.id;
      } else if (sourceType === 'company') {
        templateData.source_company_template_id = template.id;
      }

      // Add ownership fields
      if (targetType === 'personal') {
        templateData.owner_id = userId;
        templateData.sort_order = personalTemplates.length;
      }

      const { error } = await supabase.
      from(table as any).
      insert(templateData);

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
      const { error } = await supabase.
      from(table as any).
      delete().
      eq('id', templateId);

      if (error) throw error;

      toast.success('Vorlage gelöscht');
      await loadData();
    } catch (error: any) {
      console.error('Error deleting template:', error);

      // Show specific error messages based on error type
      if (error.message?.includes('foreign key') || error.code === '23503') {
        toast.error('Diese Vorlage kann nicht gelöscht werden, da sie als Quelle für andere Vorlagen verwendet wird.');
      } else if (error.message?.includes('permission') || error.code === '42501') {
        toast.error('Keine Berechtigung zum Löschen dieser Vorlage.');
      } else {
        toast.error(`Fehler beim Löschen der Vorlage: ${error.message || 'Unbekannter Fehler'}`);
      }
    }
  };

  const handleCopyPersonalTemplate = async (template: Template) => {
    try {
      const { data: userData } = await supabase.auth.getUser();

      // Generate unique name with suffix
      const existingNames = personalTemplates.
      filter((t) => t.name.startsWith(template.name)).
      map((t) => t.name);

      let copyName = `${template.name} (Kopie)`;
      let copyNumber = 2;

      while (existingNames.includes(copyName)) {
        copyName = `${template.name} (Kopie ${copyNumber})`;
        copyNumber++;
      }

      const templateData = {
        name: copyName,
        description: template.description,
        matter_type: template.matter_type as any,
        phases: template.phases,
        status_template: 'active',
        owner_id: userData.user?.id,
        sort_order: personalTemplates.length
      };

      const { error } = await supabase.
      from('personal_templates').
      insert(templateData);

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
      matter_type: template.matter_type as any,
      status_template: template.status_template
    });
    setIsEditDrawerOpen(true);
  };

  const handleSaveTemplateMetadata = async () => {
    if (!editingTemplate || !editingTemplateType) return;

    try {
      const table = `${editingTemplateType}_templates`;
      const { error } = await supabase.
      from(table as any).
      update({
        name: editForm.name,
        description: editForm.description,
        matter_type: editForm.matter_type,
        status_template: editForm.status_template,
        updated_at: new Date().toISOString()
      }).
      eq('id', editingTemplate.id);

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
      matter_type: 'contract',
      status_template: 'active'
    });
  };

  const DraggableTemplateCard = ({ template, type, index



  }: {template: Template;type: string;index: number;}) => {
    // Handle both old array format and new object format with buckets
    const phases = template.phases;
    const phaseCount = Array.isArray(phases) ?
    phases.length :
    phases?.buckets?.length || 0;

    // Count work packages across all phases/buckets
    const workPackageCount = Array.isArray(phases) ?
    phases.reduce((total, phase) => total + (phase.work_packages?.length || 0), 0) :
    phases?.workPackages?.length || 0;

    const isDraggable = type === 'company' || type === 'personal' || type === 'system' && isAdmin;

    return (
      <Draggable
        draggableId={template.id}
        index={index}
        isDragDisabled={!isDraggable}>
        
        {(provided, snapshot) =>
        <Card
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...isDraggable ? provided.dragHandleProps : {}}
          className={`shadow-card hover:shadow-elevated transition-all ${
          snapshot.isDragging ? 'shadow-professional rotate-2' : ''} ${
          isDraggable ? 'cursor-grab active:cursor-grabbing' : ''}`}>
          
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  {(type === 'personal' || (type === 'company' || type === 'system') && isAdmin) && <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />}
                  {type === 'system' && <Building2 className="h-5 w-5 text-primary" />}
                  {type === 'company' && <Briefcase className="h-5 w-5 text-accent" />}
                  {type === 'personal' && <User className="h-5 w-5 text-warning" />}
                  <CardTitle className="text-lg text-legal-gray">{template.name}</CardTitle>
                </div>
                <Badge
                variant={template.status_template === 'active' ? 'default' : 'secondary'}
                className="text-xs">
                
                  {template.status_template === 'active' ? 'Aktiv' : 'Inaktiv'}
                </Badge>
              </div>
              {template.description &&
            <p className="text-sm text-muted-foreground line-clamp-2">
                  {template.description}
                </p>
            }
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              {/* Stats similar to M&A template */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded bg-primary/10">
                    <Building2 className="h-3 w-3 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Phasen</p>
                    <p className="text-sm font-semibold text-legal-gray">{phaseCount}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded bg-accent/10">
                    <FileText className="h-3 w-3 text-accent" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Pakete</p>
                    <p className="text-sm font-semibold text-legal-gray">{workPackageCount}</p>
                  </div>
                </div>
              </div>
              
              
              <div className="flex items-center gap-1 flex-wrap">
                {/* Show Edit button: personal always, company only for admins */}
                {(type === 'personal' || type === 'company' && isAdmin) &&
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2"
                onClick={(e) => {
                  e.stopPropagation();
                  handleEditTemplateMetadata(template, type);
                }}>
                
                    <User className="h-4 w-4 mr-1" />
                    Profile
                  </Button>
              }
                
                <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2"
                onClick={(e) => {
                  e.stopPropagation();
                  handleEditTemplate(template, type);
                }}>
                
                  <Eye className="h-4 w-4 mr-1" />
                  Open
                </Button>
                
                {/* Copy button only for personal templates */}
                {type === 'personal' &&
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2"
                onClick={(e) => {
                  e.stopPropagation();
                  handleCopyPersonalTemplate(template);
                }}>
                
                    <Copy className="h-4 w-4 mr-1" />
                    Copy
                  </Button>
              }
                
                {/* Delete button: personal always, company/system only for admins */}
                {(type === 'personal' || type !== 'personal' && isAdmin) && <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2 text-destructive"
                    onClick={(e) => e.stopPropagation()}>
                    
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Vorlage löschen</AlertDialogTitle>
                      <AlertDialogDescription>
                        Sind Sie sicher, dass Sie diese {type === 'system' ? 'Systemvorlage' : type === 'company' ? 'Unternehmensvorlage' : 'persönliche Vorlage'} löschen möchten? Diese Aktion kann nicht rückgängig gemacht werden.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Abbrechen</AlertDialogCancel>
                      <AlertDialogAction
                      onClick={() => handleDeleteTemplate(template.id, type)}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                      
                        Löschen
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>}
              </div>
            </CardContent>
          </Card>
        }
      </Draggable>);

  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>);

  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-legal-gray">Template Management</h2>
          <p className="text-muted-foreground">Manage system, company, and personal templates

            </p>
        </div>
        
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              NewTemplate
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
                    onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
                    placeholder="Vorlagenname" />
                  
              </div>
              
              <div>
                <Label htmlFor="template-description">Beschreibung</Label>
                <Textarea
                    id="template-description"
                    value={newTemplate.description}
                    onChange={(e) => setNewTemplate({ ...newTemplate, description: e.target.value })}
                    placeholder="Beschreibung der Vorlage..." />
                  
              </div>
              
              <div>
                <Label htmlFor="matter-type">Mandatstyp *</Label>
                <Select
                    value={newTemplate.matter_type}
                    onValueChange={(value) => setNewTemplate({ ...newTemplate, matter_type: value })}>
                    
                  <SelectTrigger>
                    <SelectValue placeholder="Mandatstyp auswählen" />
                  </SelectTrigger>
                  <SelectContent>
                     {matterTypes.map((type) =>
                       <SelectItem key={type.id} value={type.matter_type}>
                         {t(`common:matterTypes.${type.matter_type}`, type.matter_name)}
                       </SelectItem>
                       )}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="template-type">Vorlagentyp</Label>
                <Select
                    value={newTemplate.template_type}
                    onValueChange={(value: any) => setNewTemplate({ ...newTemplate, template_type: value })}>
                    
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
                <Button onClick={handleCreateTemplate} disabled={!newTemplate.name || !newTemplate.matter_type}>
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
            {(provided) =>
            <div className="space-y-4">
                <div className="p-4 rounded-lg bg-gray-100 border-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-legal-gray">System Templates</h3>
                    <Badge variant="outline">
                      {systemTemplates.length}
                    </Badge>
                  </div>
                </div>
                
                <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className="space-y-3 min-h-[600px]">
                
                  {systemTemplates.map((template, index) =>
                <DraggableTemplateCard
                  key={template.id}
                  template={template}
                  type="system"
                  index={index} />

                )}
                  {provided.placeholder}
                  {systemTemplates.length === 0 &&
                <div className="text-center py-8">
                      <p className="text-muted-foreground">Keine Systemvorlagen verfügbar</p>
                    </div>
                }
                </div>
              </div>
            }
          </Droppable>

          {/* Unternehmensvorlagen Column */}
          <Droppable droppableId="company">
            {(provided, snapshot) =>
            <div className="space-y-4">
                <div className="p-4 rounded-lg bg-blue-100 border-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-legal-gray">Company Templates</h3>
                    <Badge variant="outline">
                      {companyTemplates.length}
                    </Badge>
                  </div>
                </div>
                
                <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`space-y-3 min-h-[600px] p-2 rounded-lg transition-colors ${
                snapshot.isDraggingOver ? 'bg-blue-50 border-2 border-blue-200 border-dashed' : ''}`
                }>
                
                  {companyTemplates.map((template, index) =>
                <DraggableTemplateCard
                  key={template.id}
                  template={template}
                  type="company"
                  index={index} />

                )}
                  {provided.placeholder}
                  {companyTemplates.length === 0 &&
                <div className="text-center py-8">
                      <p className="text-muted-foreground">Keine Unternehmensvorlagen verfügbar</p>
                    </div>
                }
                </div>
              </div>
            }
          </Droppable>

          {/* Persönliche Vorlagen Column */}
          <Droppable droppableId="personal">
            {(provided, snapshot) =>
            <div className="space-y-4">
                <div className="p-4 rounded-lg bg-yellow-100 border-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-legal-gray">Personal Templates</h3>
                    <Badge variant="outline">
                      {personalTemplates.length}
                    </Badge>
                  </div>
                </div>
                
                <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`space-y-3 min-h-[600px] p-2 rounded-lg transition-colors ${
                snapshot.isDraggingOver ? 'bg-yellow-50 border-2 border-yellow-200 border-dashed' : ''}`
                }>
                
                  {personalTemplates.map((template, index) =>
                <DraggableTemplateCard
                  key={template.id}
                  template={template}
                  type="personal"
                  index={index} />

                )}
                  {provided.placeholder}
                  {personalTemplates.length === 0 &&
                <div className="text-center py-8">
                      <p className="text-muted-foreground">Keine persönlichen Vorlagen verfügbar</p>
                    </div>
                }
                </div>
              </div>
            }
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
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                placeholder="Vorlagenname" />
              
            </div>
            
            <div>
              <Label htmlFor="edit-description">Beschreibung</Label>
              <Textarea
                id="edit-description"
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                placeholder="Beschreibung der Vorlage..."
                rows={3} />
              
            </div>
            
            <div>
              <Label htmlFor="edit-mandate-type">Mandatstyp *</Label>
              <Select
                value={editForm.matter_type}
                onValueChange={(value) => setEditForm({ ...editForm, matter_type: value })}>
                
                <SelectTrigger>
                  <SelectValue placeholder="Mandatstyp auswählen" />
                </SelectTrigger>
                <SelectContent>
                   {matterTypes.map((type) =>
                   <SelectItem key={type.id} value={type.matter_type}>
                       {t(`common:matterTypes.${type.matter_type}`, type.matter_name)}
                     </SelectItem>
                   )}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="edit-status">Status</Label>
              <Select
                value={editForm.status_template}
                onValueChange={(value) => setEditForm({ ...editForm, status_template: value })}>
                
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Aktiv</SelectItem>
                  <SelectItem value="draft">Entwurf</SelectItem>
                  <SelectItem value="archived">Archiviert</SelectItem>
                  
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
                disabled={!editForm.name}>
                
                Speichern
              </Button>
            </div>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </DragDropContext>);

};

export default TemplateManager;