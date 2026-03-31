import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { DeleteConfirmationDialog } from '@/components/ui/delete-confirmation-dialog';
import { Plus, Trash2, Edit, Layers, FileText, GripVertical } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MatterType {
  id: string;
  matter_type: string;
  matter_name: string;
  matter_description?: string;
}

interface WorkType {
  id: string;
  matter_type_id: string;
  work_type_code: string;
  work_type_name: string;
  work_type_description?: string;
  display_order: number;
  is_active: boolean;
}

export function MatterWorkTypeAdmin() {
  const { t } = useTranslation(['admin', 'common']);
  const { toast } = useToast();

  const [matterTypes, setMatterTypes] = useState<MatterType[]>([]);
  const [workTypes, setWorkTypes] = useState<WorkType[]>([]);
  const [selectedMatterType, setSelectedMatterType] = useState<MatterType | null>(null);
  const [loading, setLoading] = useState(true);

  // Matter type dialog state
  const [matterDialogOpen, setMatterDialogOpen] = useState(false);
  const [editingMatterType, setEditingMatterType] = useState<MatterType | null>(null);
  const [matterForm, setMatterForm] = useState({ matter_type: '', matter_name: '', matter_description: '' });

  // Work type dialog state
  const [workDialogOpen, setWorkDialogOpen] = useState(false);
  const [editingWorkType, setEditingWorkType] = useState<WorkType | null>(null);
  const [workForm, setWorkForm] = useState({ work_type_code: '', work_type_name: '', work_type_description: '', display_order: 0 });

  // Delete dialog state
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'matter' | 'work'; id: string; name: string } | null>(null);

  const loadMatterTypes = useCallback(async () => {
    const { data, error } = await supabase
      .from('matter_types')
      .select('id, matter_type, matter_name, matter_description')
      .order('matter_name');
    if (error) {
      console.error('Error loading matter types:', error);
      return;
    }
    setMatterTypes(data || []);
  }, []);

  const loadWorkTypes = useCallback(async (matterTypeId: string) => {
    const { data, error } = await (supabase as any)
      .from('work_types')
      .select('*')
      .eq('matter_type_id', matterTypeId)
      .order('display_order');
    if (error) {
      console.error('Error loading work types:', error);
      return;
    }
    setWorkTypes(data || []);
  }, []);

  useEffect(() => {
    setLoading(true);
    loadMatterTypes().finally(() => setLoading(false));
  }, [loadMatterTypes]);

  useEffect(() => {
    if (selectedMatterType) {
      loadWorkTypes(selectedMatterType.id);
    } else {
      setWorkTypes([]);
    }
  }, [selectedMatterType, loadWorkTypes]);

  // --- Matter Type CRUD ---
  const openCreateMatter = () => {
    setEditingMatterType(null);
    setMatterForm({ matter_type: '', matter_name: '', matter_description: '' });
    setMatterDialogOpen(true);
  };

  const openEditMatter = (mt: MatterType) => {
    setEditingMatterType(mt);
    setMatterForm({ matter_type: mt.matter_type, matter_name: mt.matter_name, matter_description: mt.matter_description || '' });
    setMatterDialogOpen(true);
  };

  const saveMatterType = async () => {
    if (!matterForm.matter_type.trim() || !matterForm.matter_name.trim()) return;
    try {
      if (editingMatterType) {
        const { error } = await supabase
          .from('matter_types')
          .update({
            matter_type: matterForm.matter_type.trim(),
            matter_name: matterForm.matter_name.trim(),
            matter_description: matterForm.matter_description.trim() || null,
          })
          .eq('id', editingMatterType.id);
        if (error) throw error;
        toast({ title: t('admin:matterWorkTypes.matterUpdated') });
      } else {
        const { error } = await supabase
          .from('matter_types')
          .insert({
            matter_type: matterForm.matter_type.trim(),
            matter_name: matterForm.matter_name.trim(),
            matter_description: matterForm.matter_description.trim() || null,
          });
        if (error) throw error;
        toast({ title: t('admin:matterWorkTypes.matterCreated') });
      }
      setMatterDialogOpen(false);
      await loadMatterTypes();
    } catch (error: any) {
      console.error('Error saving matter type:', error);
      toast({ title: t('common:error'), description: error.message, variant: 'destructive' });
    }
  };

  const deleteMatterType = async () => {
    if (!deleteTarget || deleteTarget.type !== 'matter') return;
    try {
      const { error } = await supabase
        .from('matter_types')
        .delete()
        .eq('id', deleteTarget.id);
      if (error) throw error;
      toast({ title: t('admin:matterWorkTypes.matterDeleted') });
      if (selectedMatterType?.id === deleteTarget.id) {
        setSelectedMatterType(null);
      }
      setDeleteTarget(null);
      await loadMatterTypes();
    } catch (error: any) {
      console.error('Error deleting matter type:', error);
      toast({ title: t('common:error'), description: error.message, variant: 'destructive' });
    }
  };

  // --- Work Type CRUD ---
  const openCreateWork = () => {
    if (!selectedMatterType) return;
    setEditingWorkType(null);
    setWorkForm({ work_type_code: '', work_type_name: '', work_type_description: '', display_order: workTypes.length });
    setWorkDialogOpen(true);
  };

  const openEditWork = (wt: WorkType) => {
    setEditingWorkType(wt);
    setWorkForm({
      work_type_code: wt.work_type_code,
      work_type_name: wt.work_type_name,
      work_type_description: wt.work_type_description || '',
      display_order: wt.display_order,
    });
    setWorkDialogOpen(true);
  };

  const saveWorkType = async () => {
    if (!selectedMatterType || !workForm.work_type_code.trim() || !workForm.work_type_name.trim()) return;
    try {
      if (editingWorkType) {
        const { error } = await (supabase as any)
          .from('work_types')
          .update({
            work_type_code: workForm.work_type_code.trim(),
            work_type_name: workForm.work_type_name.trim(),
            work_type_description: workForm.work_type_description.trim() || null,
            display_order: workForm.display_order,
          })
          .eq('id', editingWorkType.id);
        if (error) throw error;
        toast({ title: t('admin:matterWorkTypes.workTypeUpdated') });
      } else {
        const { error } = await (supabase as any)
          .from('work_types')
          .insert({
            matter_type_id: selectedMatterType.id,
            work_type_code: workForm.work_type_code.trim(),
            work_type_name: workForm.work_type_name.trim(),
            work_type_description: workForm.work_type_description.trim() || null,
            display_order: workForm.display_order,
          });
        if (error) throw error;
        toast({ title: t('admin:matterWorkTypes.workTypeCreated') });
      }
      setWorkDialogOpen(false);
      await loadWorkTypes(selectedMatterType.id);
    } catch (error: any) {
      console.error('Error saving work type:', error);
      toast({ title: t('common:error'), description: error.message, variant: 'destructive' });
    }
  };

  const deleteWorkType = async () => {
    if (!deleteTarget || deleteTarget.type !== 'work' || !selectedMatterType) return;
    try {
      const { error } = await (supabase as any)
        .from('work_types')
        .delete()
        .eq('id', deleteTarget.id);
      if (error) throw error;
      toast({ title: t('admin:matterWorkTypes.workTypeDeleted') });
      setDeleteTarget(null);
      await loadWorkTypes(selectedMatterType.id);
    } catch (error: any) {
      console.error('Error deleting work type:', error);
      toast({ title: t('common:error'), description: error.message, variant: 'destructive' });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Left: Matter Types */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Layers className="h-5 w-5" />
            {t('admin:matterWorkTypes.matterTypesTitle')}
          </CardTitle>
          <Button size="sm" onClick={openCreateMatter}>
            <Plus className="h-4 w-4 mr-1" />
            {t('common:new')}
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {matterTypes.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              {t('admin:matterWorkTypes.noMatterTypes')}
            </p>
          ) : (
            matterTypes.map((mt) => (
              <div
                key={mt.id}
                onClick={() => setSelectedMatterType(mt)}
                className={cn(
                  'flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors',
                  selectedMatterType?.id === mt.id
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:bg-muted/50'
                )}
              >
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-sm">{mt.matter_name}</div>
                  <div className="text-xs text-muted-foreground">{mt.matter_type}</div>
                </div>
                <div className="flex items-center gap-1 ml-2">
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); openEditMatter(mt); }}>
                    <Edit className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={(e) => { e.stopPropagation(); setDeleteTarget({ type: 'matter', id: mt.id, name: mt.matter_name }); }}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Right: Work Types */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <FileText className="h-5 w-5" />
            {selectedMatterType
              ? t('admin:matterWorkTypes.workTypesFor', { name: selectedMatterType.matter_name })
              : t('admin:matterWorkTypes.workTypesTitle')}
          </CardTitle>
          {selectedMatterType && (
            <Button size="sm" onClick={openCreateWork}>
              <Plus className="h-4 w-4 mr-1" />
              {t('common:new')}
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-2">
          {!selectedMatterType ? (
            <p className="text-sm text-muted-foreground py-8 text-center">
              {t('admin:matterWorkTypes.selectMatterType')}
            </p>
          ) : workTypes.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              {t('admin:matterWorkTypes.noWorkTypes')}
            </p>
          ) : (
            workTypes.map((wt) => (
              <div key={wt.id} className="flex items-center justify-between p-3 rounded-lg border border-border">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{wt.work_type_name}</span>
                    {!wt.is_active && (
                      <Badge variant="secondary" className="text-xs">{t('admin:common.inactive')}</Badge>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground">{wt.work_type_code}</div>
                  {wt.work_type_description && (
                    <div className="text-xs text-muted-foreground mt-1">{wt.work_type_description}</div>
                  )}
                </div>
                <div className="flex items-center gap-1 ml-2">
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEditWork(wt)}>
                    <Edit className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => setDeleteTarget({ type: 'work', id: wt.id, name: wt.work_type_name })}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Matter Type Dialog */}
      <Dialog open={matterDialogOpen} onOpenChange={setMatterDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingMatterType ? t('admin:matterWorkTypes.editMatterType') : t('admin:matterWorkTypes.createMatterType')}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label>{t('admin:matterWorkTypes.code')}</Label>
              <Input
                value={matterForm.matter_type}
                onChange={(e) => setMatterForm({ ...matterForm, matter_type: e.target.value })}
                placeholder="e.g. ma_transaction"
              />
            </div>
            <div>
              <Label>{t('common:name')}</Label>
              <Input
                value={matterForm.matter_name}
                onChange={(e) => setMatterForm({ ...matterForm, matter_name: e.target.value })}
                placeholder="e.g. M&A Transaction"
              />
            </div>
            <div>
              <Label>{t('common:description')}</Label>
              <Textarea
                value={matterForm.matter_description}
                onChange={(e) => setMatterForm({ ...matterForm, matter_description: e.target.value })}
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMatterDialogOpen(false)}>{t('common:cancel')}</Button>
            <Button onClick={saveMatterType}>{t('common:save')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Work Type Dialog */}
      <Dialog open={workDialogOpen} onOpenChange={setWorkDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingWorkType ? t('admin:matterWorkTypes.editWorkType') : t('admin:matterWorkTypes.createWorkType')}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label>{t('admin:matterWorkTypes.code')}</Label>
              <Input
                value={workForm.work_type_code}
                onChange={(e) => setWorkForm({ ...workForm, work_type_code: e.target.value })}
                placeholder="e.g. share_deal"
              />
            </div>
            <div>
              <Label>{t('common:name')}</Label>
              <Input
                value={workForm.work_type_name}
                onChange={(e) => setWorkForm({ ...workForm, work_type_name: e.target.value })}
                placeholder="e.g. Share Deal"
              />
            </div>
            <div>
              <Label>{t('common:description')}</Label>
              <Textarea
                value={workForm.work_type_description}
                onChange={(e) => setWorkForm({ ...workForm, work_type_description: e.target.value })}
                rows={2}
              />
            </div>
            <div>
              <Label>{t('admin:matterWorkTypes.displayOrder')}</Label>
              <Input
                type="number"
                value={workForm.display_order}
                onChange={(e) => setWorkForm({ ...workForm, display_order: parseInt(e.target.value) || 0 })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setWorkDialogOpen(false)}>{t('common:cancel')}</Button>
            <Button onClick={saveWorkType}>{t('common:save')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <DeleteConfirmationDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onConfirm={deleteTarget?.type === 'matter' ? deleteMatterType : deleteWorkType}
        title={deleteTarget?.type === 'matter'
          ? t('admin:matterWorkTypes.deleteMatterType')
          : t('admin:matterWorkTypes.deleteWorkType')}
        description={deleteTarget?.type === 'matter'
          ? t('admin:matterWorkTypes.deleteMatterTypeDesc', { name: deleteTarget?.name })
          : t('admin:matterWorkTypes.deleteWorkTypeDesc', { name: deleteTarget?.name })}
      />
    </div>
  );
}
