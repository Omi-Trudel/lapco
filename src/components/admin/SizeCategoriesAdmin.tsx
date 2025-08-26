import { useState, useEffect } from "react";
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
        const { error } = await supabase
          .from('size_categories')
          .insert([formData]);

        if (error) throw error;

        toast({
          title: "Größenkategorie erstellt",
          description: "Die neue Größenkategorie wurde erfolgreich erstellt."
        });
      } else if (mode === "edit" && category) {
        const { error } = await supabase
          .from('size_categories')
          .update(formData)
          .eq('id', category.id);

        if (error) throw error;

        toast({
          title: "Größenkategorie aktualisiert",
          description: "Die Größenkategorie wurde erfolgreich aktualisiert."
        });
      } else if (mode === "delete" && category) {
        const { error } = await supabase
          .from('size_categories')
          .delete()
          .eq('id', category.id);

        if (error) throw error;

        toast({
          title: "Größenkategorie gelöscht",
          description: "Die Größenkategorie wurde erfolgreich gelöscht."
        });
      }

      setOpen(false);
      onSuccess();
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: "Fehler",
        description: "Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getDialogTitle = () => {
    switch (mode) {
      case "create": return "Neue Größenkategorie erstellen";
      case "edit": return "Größenkategorie bearbeiten";
      case "delete": return "Größenkategorie löschen";
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{getDialogTitle()}</DialogTitle>
        </DialogHeader>
        
        {mode === "delete" ? (
          <div className="py-4">
            <p className="text-muted-foreground mb-4">
              Sind Sie sicher, dass Sie die Größenkategorie "{category?.name}" löschen möchten? 
              Diese Aktion kann nicht rückgängig gemacht werden.
            </p>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setOpen(false)}>
                Abbrechen
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? "Lösche..." : "Löschen"}
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                required
                placeholder="z.B. Global, Regional, Specialized"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Beschreibung</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
                placeholder="Beschreibung der Größenkategorie"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="display_order">Anzeigereihenfolge</Label>
              <Input
                id="display_order"
                type="number"
                min="0"
                value={formData.display_order}
                onChange={(e) => setFormData(prev => ({ ...prev, display_order: parseInt(e.target.value) || 0 }))}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
              />
              <Label htmlFor="is_active">Aktiv</Label>
            </div>

            <div className="flex gap-3 justify-end pt-4">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Abbrechen
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? (mode === "create" ? "Erstelle..." : "Speichere...") : (mode === "create" ? "Erstellen" : "Speichern")}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export const SizeCategoriesAdmin = () => {
  const [categories, setCategories] = useState<SizeCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('size_categories')
        .select('*')
        .order('display_order');

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error loading size categories:', error);
      toast({
        title: "Fehler beim Laden",
        description: "Die Größenkategorien konnten nicht geladen werden.",
        variant: "destructive"
      });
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
      // Update display_order for both items
      const currentItem = categories[currentIndex];
      const swapItem = categories[newIndex];

      await supabase
        .from('size_categories')
        .update({ display_order: swapItem.display_order })
        .eq('id', currentItem.id);

      await supabase
        .from('size_categories')
        .update({ display_order: currentItem.display_order })
        .eq('id', swapItem.id);

      loadCategories();
    } catch (error) {
      console.error('Error moving item:', error);
      toast({
        title: "Fehler",
        description: "Die Reihenfolge konnte nicht geändert werden.",
        variant: "destructive"
      });
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  if (loading) {
    return <div className="text-center py-4">Lade Größenkategorien...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Größenkategorien verwalten</CardTitle>
          <SizeCategoryDialog
            mode="create"
            onSuccess={loadCategories}
            trigger={
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Neue Kategorie
              </Button>
            }
          />
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">Reihenfolge</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Beschreibung</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[150px]">Aktionen</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((item, index) => (
              <TableRow key={item.id}>
                <TableCell>
                  <div className="flex flex-col gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => moveItem(item.id, 'up')}
                      disabled={index === 0}
                      className="h-6 w-6 p-0"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => moveItem(item.id, 'down')}
                      disabled={index === categories.length - 1}
                      className="h-6 w-6 p-0"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </Button>
                  </div>
                </TableCell>
                <TableCell className="font-medium">{item.name}</TableCell>
                <TableCell>{item.description || "-"}</TableCell>
                <TableCell>
                  <Badge variant={item.is_active ? "default" : "secondary"}>
                    {item.is_active ? "Aktiv" : "Inaktiv"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <SizeCategoryDialog
                      mode="edit"
                      category={item}
                      onSuccess={loadCategories}
                      trigger={
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      }
                    />
                    <SizeCategoryDialog
                      mode="delete"
                      category={item}
                      onSuccess={loadCategories}
                      trigger={
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      }
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        
        {categories.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            Keine Größenkategorien gefunden.
          </div>
        )}
      </CardContent>
    </Card>
  );
};