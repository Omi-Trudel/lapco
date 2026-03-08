import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Edit, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface RatingCriteria {
  id: string;
  name: string;
  description?: string;
  weight: number;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface CriteriaDialogProps {
  criteria?: RatingCriteria;
  onSuccess: () => void;
  mode: "create" | "edit" | "delete";
  trigger: React.ReactNode;
}

const CriteriaDialog = ({ criteria, onSuccess, mode, trigger }: CriteriaDialogProps) => {
  const { t } = useTranslation(['admin', 'common']);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: criteria?.name || "",
    description: criteria?.description || "",
    weight: criteria?.weight || 0.1,
    display_order: criteria?.display_order || 0,
    is_active: criteria?.is_active ?? true
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === "create") {
        const { error } = await supabase.from('rating_criteria').insert([formData]);
        if (error) throw error;
        toast({ title: t('admin:criteria.created'), description: t('admin:criteria.createdDesc') });
      } else if (mode === "edit" && criteria) {
        const { error } = await supabase.from('rating_criteria').update(formData).eq('id', criteria.id);
        if (error) throw error;
        toast({ title: t('admin:criteria.updated'), description: t('admin:criteria.updatedDesc') });
      } else if (mode === "delete" && criteria) {
        const { error } = await supabase.from('rating_criteria').delete().eq('id', criteria.id);
        if (error) throw error;
        toast({ title: t('admin:criteria.deleted'), description: t('admin:criteria.deletedDesc') });
      }
      setOpen(false);
      onSuccess();
    } catch (error) {
      console.error('Error:', error);
      toast({ title: t('common:error'), description: t('admin:common.errorOccurred'), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const getDialogTitle = () => {
    switch (mode) {
      case "create": return t('admin:criteria.createTitle');
      case "edit": return t('admin:criteria.editTitle');
      case "delete": return t('admin:criteria.deleteTitle');
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{getDialogTitle()}</DialogTitle>
        </DialogHeader>
        
        {mode === "delete" ? (
          <div className="py-4">
            <p className="text-muted-foreground mb-4">
              {t('admin:criteria.deleteConfirm', { name: criteria?.name })}
            </p>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setOpen(false)}>{t('common:cancel')}</Button>
              <Button variant="destructive" onClick={handleSubmit} disabled={loading}>
                {loading ? t('admin:common.deleting') : t('common:delete')}
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">{t('common:name')} *</Label>
              <Input id="name" value={formData.name} onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))} required placeholder={t('admin:criteria.namePlaceholder')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">{t('common:description')}</Label>
              <Textarea id="description" value={formData.description} onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))} rows={3} placeholder={t('admin:criteria.descriptionPlaceholder')} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="weight">{t('admin:criteria.weightLabel')}</Label>
                <Input id="weight" type="number" step="0.01" min="0" max="1" value={formData.weight} onChange={(e) => setFormData(prev => ({ ...prev, weight: parseFloat(e.target.value) || 0 }))} placeholder="0.1" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="display_order">{t('admin:criteria.displayOrder')}</Label>
                <Input id="display_order" type="number" min="0" value={formData.display_order} onChange={(e) => setFormData(prev => ({ ...prev, display_order: parseInt(e.target.value) || 0 }))} />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Switch id="is_active" checked={formData.is_active} onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))} />
              <Label htmlFor="is_active">{t('common:active')}</Label>
            </div>
            <div className="flex gap-3 justify-end pt-4">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>{t('common:cancel')}</Button>
              <Button type="submit" disabled={loading}>
                {loading ? (mode === "create" ? t('admin:common.creating') : t('admin:common.saving')) : (mode === "create" ? t('common:create') : t('common:save'))}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export const CriteriaAdmin = () => {
  const { t } = useTranslation(['admin', 'common']);
  const [criteria, setCriteria] = useState<RatingCriteria[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCriteria = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from('rating_criteria').select('*').order('display_order');
      if (error) throw error;
      setCriteria(data || []);
    } catch (error) {
      console.error('Error loading criteria:', error);
      toast({ title: t('admin:criteria.loadError'), description: t('admin:criteria.loadErrorDesc'), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const moveItem = async (id: string, direction: 'up' | 'down') => {
    const currentIndex = criteria.findIndex(item => item.id === id);
    if (currentIndex === -1) return;
    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= criteria.length) return;

    try {
      const currentItem = criteria[currentIndex];
      const swapItem = criteria[newIndex];
      await supabase.from('rating_criteria').update({ display_order: swapItem.display_order }).eq('id', currentItem.id);
      await supabase.from('rating_criteria').update({ display_order: currentItem.display_order }).eq('id', swapItem.id);
      loadCriteria();
    } catch (error) {
      console.error('Error moving item:', error);
      toast({ title: t('common:error'), description: t('admin:criteria.orderError'), variant: "destructive" });
    }
  };

  useEffect(() => { loadCriteria(); }, []);

  if (loading) {
    return <div className="text-center py-4">{t('admin:criteria.loading')}</div>;
  }

  const totalWeight = criteria.filter(c => c.is_active).reduce((sum, c) => sum + c.weight, 0);

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>{t('admin:criteria.title')}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {t('admin:criteria.totalWeight')}: {totalWeight.toFixed(2)} 
              {totalWeight !== 1.0 && (
                <span className="text-amber-600 ml-2">⚠️ {t('admin:criteria.shouldBeOne')}</span>
              )}
            </p>
          </div>
          <CriteriaDialog mode="create" onSuccess={loadCriteria} trigger={
            <Button><Plus className="h-4 w-4 mr-2" />{t('admin:criteria.newCriterion')}</Button>
          } />
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">{t('admin:criteria.order')}</TableHead>
              <TableHead>{t('common:name')}</TableHead>
              <TableHead>{t('common:description')}</TableHead>
              <TableHead>{t('admin:criteria.weight')}</TableHead>
              <TableHead>{t('common:status')}</TableHead>
              <TableHead className="w-[150px]">{t('common:actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {criteria.map((item, index) => (
              <TableRow key={item.id}>
                <TableCell>
                  <div className="flex flex-col gap-1">
                    <Button variant="ghost" size="sm" onClick={() => moveItem(item.id, 'up')} disabled={index === 0} className="h-6 w-6 p-0"><ArrowUp className="h-3 w-3" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => moveItem(item.id, 'down')} disabled={index === criteria.length - 1} className="h-6 w-6 p-0"><ArrowDown className="h-3 w-3" /></Button>
                  </div>
                </TableCell>
                <TableCell className="font-medium">{item.name}</TableCell>
                <TableCell>{item.description || "-"}</TableCell>
                <TableCell>{item.weight.toFixed(2)}</TableCell>
                <TableCell>
                  <Badge variant={item.is_active ? "default" : "secondary"}>
                    {item.is_active ? t('common:active') : t('common:inactive')}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <CriteriaDialog mode="edit" criteria={item} onSuccess={loadCriteria} trigger={<Button variant="ghost" size="sm"><Edit className="h-4 w-4" /></Button>} />
                    <CriteriaDialog mode="delete" criteria={item} onSuccess={loadCriteria} trigger={<Button variant="ghost" size="sm"><Trash2 className="h-4 w-4" /></Button>} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {criteria.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">{t('admin:criteria.noCriteria')}</div>
        )}
      </CardContent>
    </Card>
  );
};