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

interface SizeCategory {
  id: string;
  name: string;
  description?: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface SizeCategoryDialogProps {
  category?: SizeCategory;
  onSuccess: () => void;
  mode: "create" | "edit" | "delete";
  trigger: React.ReactNode;
}

const SizeCategoryDialog = ({ category, onSuccess, mode, trigger }: SizeCategoryDialogProps) => {
  const { t } = useTranslation(['admin', 'common']);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: category?.name || "",
    description: category?.description || "",
    display_order: category?.display_order || 0,
    is_active: category?.is_active ?? true
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "create") {
        const { error } = await supabase.from('size_categories').insert([formData]);
        if (error) throw error;
        toast({ title: t('admin:sizeCategories.created'), description: t('admin:sizeCategories.createdDesc') });
      } else if (mode === "edit" && category) {
        const { error } = await supabase.from('size_categories').update(formData).eq('id', category.id);
        if (error) throw error;
        toast({ title: t('admin:sizeCategories.updated'), description: t('admin:sizeCategories.updatedDesc') });
      } else if (mode === "delete" && category) {
        const { error } = await supabase.from('size_categories').delete().eq('id', category.id);
        if (error) throw error;
        toast({ title: t('admin:sizeCategories.deleted'), description: t('admin:sizeCategories.deletedDesc') });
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
      case "create": return t('admin:sizeCategories.createTitle');
      case "edit": return t('admin:sizeCategories.editTitle');
      case "delete": return t('admin:sizeCategories.deleteTitle');
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>{getDialogTitle()}</DialogTitle></DialogHeader>
        {mode === "delete" ? (
          <div className="py-4">
            <p className="text-muted-foreground mb-4">{t('admin:sizeCategories.deleteConfirm', { name: category?.name })}</p>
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
              <Input id="name" value={formData.name} onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))} required placeholder="z.B. Global, Regional, Specialized" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">{t('common:description')}</Label>
              <Textarea id="description" value={formData.description} onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))} rows={3} placeholder={t('admin:sizeCategories.descriptionPlaceholder')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="display_order">{t('admin:sizeCategories.displayOrder')}</Label>
              <Input id="display_order" type="number" min="0" value={formData.display_order} onChange={(e) => setFormData(prev => ({ ...prev, display_order: parseInt(e.target.value) || 0 }))} />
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

export const SizeCategoriesAdmin = () => {
  const { t } = useTranslation(['admin', 'common']);
  const [categories, setCategories] = useState<SizeCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from('size_categories').select('*').order('display_order');
      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error loading size categories:', error);
      toast({ title: t('admin:sizeCategories.loadError'), description: t('admin:sizeCategories.loadErrorDesc'), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const moveItem = async (id: string, direction: 'up' | 'down') => {
    const currentIndex = categories.findIndex(item => item.id === id);
    if (currentIndex === -1) return;
    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= categories.length) return;
    try {
      const currentItem = categories[currentIndex];
      const swapItem = categories[newIndex];
      await supabase.from('size_categories').update({ display_order: swapItem.display_order }).eq('id', currentItem.id);
      await supabase.from('size_categories').update({ display_order: currentItem.display_order }).eq('id', swapItem.id);
      loadCategories();
    } catch (error) {
      console.error('Error moving item:', error);
      toast({ title: t('common:error'), description: t('admin:sizeCategories.orderError'), variant: "destructive" });
    }
  };

  useEffect(() => { loadCategories(); }, []);

  if (loading) {
    return <div className="text-center py-4">{t('admin:sizeCategories.loading')}</div>;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>{t('admin:sizeCategories.title')}</CardTitle>
          <SizeCategoryDialog mode="create" onSuccess={loadCategories} trigger={
            <Button><Plus className="h-4 w-4 mr-2" />{t('admin:sizeCategories.newCategory')}</Button>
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
              <TableHead>{t('common:status')}</TableHead>
              <TableHead className="w-[150px]">{t('common:actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((item, index) => (
              <TableRow key={item.id}>
                <TableCell>
                  <div className="flex flex-col gap-1">
                    <Button variant="ghost" size="sm" onClick={() => moveItem(item.id, 'up')} disabled={index === 0} className="h-6 w-6 p-0"><ArrowUp className="h-3 w-3" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => moveItem(item.id, 'down')} disabled={index === categories.length - 1} className="h-6 w-6 p-0"><ArrowDown className="h-3 w-3" /></Button>
                  </div>
                </TableCell>
                <TableCell className="font-medium">{item.name}</TableCell>
                <TableCell>{item.description || "-"}</TableCell>
                <TableCell>
                  <Badge variant={item.is_active ? "default" : "secondary"}>
                    {item.is_active ? t('common:active') : t('common:inactive')}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <SizeCategoryDialog mode="edit" category={item} onSuccess={loadCategories} trigger={<Button variant="ghost" size="sm"><Edit className="h-4 w-4" /></Button>} />
                    <SizeCategoryDialog mode="delete" category={item} onSuccess={loadCategories} trigger={<Button variant="ghost" size="sm"><Trash2 className="h-4 w-4" /></Button>} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {categories.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">{t('admin:sizeCategories.noCategories')}</div>
        )}
      </CardContent>
    </Card>
  );
};