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
import { Plus, Edit, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface Specialization {
  id: string;
  name: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface SpecializationDialogProps {
  specialization?: Specialization;
  onSuccess: () => void;
  mode: "create" | "edit" | "delete";
  trigger: React.ReactNode;
}

const SpecializationDialog = ({ specialization, onSuccess, mode, trigger }: SpecializationDialogProps) => {
  const { t } = useTranslation(['admin', 'common']);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: specialization?.name || "",
    description: specialization?.description || "",
    is_active: specialization?.is_active ?? true
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "create") {
        const { error } = await supabase.from('specializations').insert([formData]);
        if (error) throw error;
        toast({ title: t('admin:specializations.created'), description: t('admin:specializations.createdDesc') });
      } else if (mode === "edit" && specialization) {
        const { error } = await supabase.from('specializations').update(formData).eq('id', specialization.id);
        if (error) throw error;
        toast({ title: t('admin:specializations.updated'), description: t('admin:specializations.updatedDesc') });
      } else if (mode === "delete" && specialization) {
        const { error } = await supabase.from('specializations').delete().eq('id', specialization.id);
        if (error) throw error;
        toast({ title: t('admin:specializations.deleted'), description: t('admin:specializations.deletedDesc') });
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
      case "create": return t('admin:specializations.createTitle');
      case "edit": return t('admin:specializations.editTitle');
      case "delete": return t('admin:specializations.deleteTitle');
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>{getDialogTitle()}</DialogTitle></DialogHeader>
        {mode === "delete" ? (
          <div className="py-4">
            <p className="text-muted-foreground mb-4">{t('admin:specializations.deleteConfirm', { name: specialization?.name })}</p>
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
              <Input id="name" value={formData.name} onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">{t('common:description')}</Label>
              <Textarea id="description" value={formData.description} onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))} rows={3} />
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

export const SpecializationsAdmin = () => {
  const { t } = useTranslation(['admin', 'common']);
  const [specializations, setSpecializations] = useState<Specialization[]>([]);
  const [loading, setLoading] = useState(true);

  const loadSpecializations = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from('specializations').select('*').order('name');
      if (error) throw error;
      setSpecializations(data || []);
    } catch (error) {
      console.error('Error loading specializations:', error);
      toast({ title: t('admin:specializations.loadError'), description: t('admin:specializations.loadErrorDesc'), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadSpecializations(); }, []);

  if (loading) {
    return <div className="text-center py-4">{t('admin:specializations.loading')}</div>;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>{t('admin:specializations.title')}</CardTitle>
          <SpecializationDialog mode="create" onSuccess={loadSpecializations} trigger={
            <Button><Plus className="h-4 w-4 mr-2" />{t('admin:specializations.newSpecialization')}</Button>
          } />
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('common:name')}</TableHead>
              <TableHead>{t('common:description')}</TableHead>
              <TableHead>{t('common:status')}</TableHead>
              <TableHead className="w-[100px]">{t('common:actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {specializations.map((specialization) => (
              <TableRow key={specialization.id}>
                <TableCell className="font-medium">{specialization.name}</TableCell>
                <TableCell>{specialization.description || "-"}</TableCell>
                <TableCell>
                  <Badge variant={specialization.is_active ? "default" : "secondary"}>
                    {specialization.is_active ? t('common:active') : t('common:inactive')}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <SpecializationDialog mode="edit" specialization={specialization} onSuccess={loadSpecializations} trigger={<Button variant="ghost" size="sm"><Edit className="h-4 w-4" /></Button>} />
                    <SpecializationDialog mode="delete" specialization={specialization} onSuccess={loadSpecializations} trigger={<Button variant="ghost" size="sm"><Trash2 className="h-4 w-4" /></Button>} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {specializations.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">{t('admin:specializations.noSpecializations')}</div>
        )}
      </CardContent>
    </Card>
  );
};