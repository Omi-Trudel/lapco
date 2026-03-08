import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useOrganizationalUnits } from '@/hooks/useOrganizationalUnits';
import { OrganizationalUnitsService } from '@/services/organizationalUnitsService';
import { useOrganization } from '@/providers/OrganizationProvider';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DeleteConfirmationDialog } from '@/components/ui/delete-confirmation-dialog';
import { Building2, Briefcase, Building, Plus, Edit, Trash2, Search } from 'lucide-react';
import type { OrganizationalUnit } from '@/types/budget';

export function OrganizationalUnitsAdmin() {
  const { t } = useTranslation(['admin', 'common']);
  const { units, isLoading } = useOrganizationalUnits();
  const { activeOrgId } = useOrganization();
  const { toast } = useToast();
  
  const [filter, setFilter] = useState<'all' | 'department' | 'entity'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUnit, setSelectedUnit] = useState<OrganizationalUnit | null>(null);
  const [dialogMode, setDialogMode] = useState<'create' | 'edit' | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    unit_type: 'department' as 'department' | 'entity',
    unit_name: '',
    unit_code: '',
    description: ''
  });

  const filteredUnits = units.filter(unit => {
    const matchesType = filter === 'all' || unit.unit_type === filter;
    const matchesSearch = unit.unit_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (unit.unit_code?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
    return matchesType && matchesSearch;
  });
  
  const departmentCount = units.filter(u => u.unit_type === 'department').length;
  const entityCount = units.filter(u => u.unit_type === 'entity').length;

  const resetForm = () => {
    setFormData({ unit_type: 'department', unit_name: '', unit_code: '', description: '' });
    setSelectedUnit(null);
    setDialogMode(null);
  };

  const handleOpenCreate = () => { resetForm(); setDialogMode('create'); };

  const handleOpenEdit = (unit: OrganizationalUnit) => {
    setSelectedUnit(unit);
    setFormData({ unit_type: unit.unit_type, unit_name: unit.unit_name, unit_code: unit.unit_code || '', description: unit.description || '' });
    setDialogMode('edit');
  };

  const handleOpenDelete = (unit: OrganizationalUnit) => { setSelectedUnit(unit); setDeleteDialogOpen(true); };

  const handleSubmit = async () => {
    if (!formData.unit_name.trim()) {
      toast({ title: t('common:error'), description: t('admin:orgUnits.enterName'), variant: 'destructive' });
      return;
    }
    if (!activeOrgId) {
      toast({ title: t('common:error'), description: t('admin:orgUnits.noOrganization'), variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      if (dialogMode === 'create') {
        await OrganizationalUnitsService.createUnit({
          organization_id: activeOrgId, unit_type: formData.unit_type, unit_name: formData.unit_name.trim(),
          unit_code: formData.unit_code.trim() || undefined, description: formData.description.trim() || undefined, is_active: true
        });
        toast({ title: t('common:success'), description: t('admin:orgUnits.created') });
      } else if (dialogMode === 'edit' && selectedUnit) {
        await OrganizationalUnitsService.updateUnit(selectedUnit.id, {
          unit_type: formData.unit_type, unit_name: formData.unit_name.trim(),
          unit_code: formData.unit_code.trim() || null, description: formData.description.trim() || null
        });
        toast({ title: t('common:success'), description: t('admin:orgUnits.updated') });
      }
      resetForm();
      window.location.reload();
    } catch (error: any) {
      toast({ title: t('common:error'), description: error.message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedUnit) return;
    setIsSubmitting(true);
    try {
      await OrganizationalUnitsService.deleteUnit(selectedUnit.id);
      toast({ title: t('common:success'), description: t('admin:orgUnits.deactivated') });
      setDeleteDialogOpen(false);
      setSelectedUnit(null);
      window.location.reload();
    } catch (error: any) {
      toast({ title: t('common:error'), description: error.message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="flex justify-center py-8">{t('common:loading')}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t('admin:orgUnits.total')}</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{units.length}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t('admin:orgUnits.departments')}</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{departmentCount}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t('admin:orgUnits.entities')}</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{entityCount}</div></CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{t('admin:orgUnits.title')}</CardTitle>
            <Button onClick={handleOpenCreate}><Plus className="h-4 w-4 mr-2" />{t('admin:orgUnits.newUnit')}</Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder={t('admin:orgUnits.searchPlaceholder')} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-9" />
            </div>
            <Select value={filter} onValueChange={(value: any) => setFilter(value)}>
              <SelectTrigger className="w-full sm:w-[200px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('admin:orgUnits.allUnits')}</SelectItem>
                <SelectItem value="department">{t('admin:orgUnits.onlyDepartments')}</SelectItem>
                <SelectItem value="entity">{t('admin:orgUnits.onlyEntities')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {filteredUnits.length > 0 ? (
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('common:name')}</TableHead>
                    <TableHead>{t('admin:orgUnits.type')}</TableHead>
                    <TableHead>{t('admin:orgUnits.code')}</TableHead>
                    <TableHead>{t('common:status')}</TableHead>
                    <TableHead>{t('common:description')}</TableHead>
                    <TableHead className="text-right">{t('common:actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUnits.map(unit => (
                    <TableRow key={unit.id}>
                      <TableCell className="font-medium">{unit.unit_name}</TableCell>
                      <TableCell>
                        <Badge variant={unit.unit_type === 'department' ? 'default' : 'secondary'}>
                          {unit.unit_type === 'department' ? t('admin:orgUnits.department') : t('admin:orgUnits.entity')}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{unit.unit_code || '-'}</TableCell>
                      <TableCell>
                        <Badge variant={unit.is_active ? 'default' : 'destructive'}>
                          {unit.is_active ? t('common:active') : t('common:inactive')}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground max-w-xs truncate">{unit.description || '-'}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="sm" onClick={() => handleOpenEdit(unit)}><Edit className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="sm" onClick={() => handleOpenDelete(unit)}><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12 border rounded-lg bg-muted/10">
              <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">{t('admin:orgUnits.noUnitsFound')}</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm ? t('admin:orgUnits.noUnitsMatchSearch') : t('admin:orgUnits.createFirstUnit')}
              </p>
              {!searchTerm && (
                <Button onClick={handleOpenCreate}><Plus className="h-4 w-4 mr-2" />{t('admin:orgUnits.createFirst')}</Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
      
      <Dialog open={!!dialogMode} onOpenChange={(open) => !open && resetForm()}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {dialogMode === 'create' ? t('admin:orgUnits.createTitle') : t('admin:orgUnits.editTitle')}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="unit_type">{t('admin:orgUnits.type')} *</Label>
              <Select value={formData.unit_type} onValueChange={(value: 'department' | 'entity') => setFormData({ ...formData, unit_type: value })}>
                <SelectTrigger id="unit_type"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="department">{t('admin:orgUnits.department')}</SelectItem>
                  <SelectItem value="entity">{t('admin:orgUnits.entity')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="unit_name">{t('common:name')} *</Label>
              <Input id="unit_name" value={formData.unit_name} onChange={(e) => setFormData({ ...formData, unit_name: e.target.value })} placeholder="z.B. Legal Department" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="unit_code">{t('admin:orgUnits.code')}</Label>
              <Input id="unit_code" value={formData.unit_code} onChange={(e) => setFormData({ ...formData, unit_code: e.target.value })} placeholder={t('admin:orgUnits.codePlaceholder')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">{t('admin:orgUnits.descriptionOptional')}</Label>
              <Textarea id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder={t('admin:orgUnits.additionalInfo')} rows={3} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={resetForm}>{t('common:cancel')}</Button>
            <Button onClick={handleSubmit} disabled={isSubmitting || !formData.unit_name.trim()}>
              {isSubmitting ? t('admin:common.saving') : dialogMode === 'create' ? t('common:create') : t('common:save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
        title={t('admin:orgUnits.deactivateTitle')}
        description={t('admin:orgUnits.deactivateDesc', { name: selectedUnit?.unit_name })}
        confirmText={t('admin:orgUnits.deactivateConfirm')}
        cancelText={t('common:cancel')}
      />
    </div>
  );
}