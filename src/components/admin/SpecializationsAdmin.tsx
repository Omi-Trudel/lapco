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
        const { error } = await supabase
          .from('specializations')
          .insert([formData]);

        if (error) throw error;

        toast({
          title: "Spezialisierung erstellt",
          description: "Die neue Spezialisierung wurde erfolgreich erstellt."
        });
      } else if (mode === "edit" && specialization) {
        const { error } = await supabase
          .from('specializations')
          .update(formData)
          .eq('id', specialization.id);

        if (error) throw error;

        toast({
          title: "Spezialisierung aktualisiert",
          description: "Die Spezialisierung wurde erfolgreich aktualisiert."
        });
      } else if (mode === "delete" && specialization) {
        const { error } = await supabase
          .from('specializations')
          .delete()
          .eq('id', specialization.id);

        if (error) throw error;

        toast({
          title: "Spezialisierung gelöscht",
          description: "Die Spezialisierung wurde erfolgreich gelöscht."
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
      case "create": return "Neue Spezialisierung erstellen";
      case "edit": return "Spezialisierung bearbeiten";
      case "delete": return "Spezialisierung löschen";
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
              Sind Sie sicher, dass Sie die Spezialisierung "{specialization?.name}" löschen möchten? 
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
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Beschreibung</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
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

export const SpecializationsAdmin = () => {
  const [specializations, setSpecializations] = useState<Specialization[]>([]);
  const [loading, setLoading] = useState(true);

  const loadSpecializations = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('specializations')
        .select('*')
        .order('name');

      if (error) throw error;
      setSpecializations(data || []);
    } catch (error) {
      console.error('Error loading specializations:', error);
      toast({
        title: "Fehler beim Laden",
        description: "Die Spezialisierungen konnten nicht geladen werden.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSpecializations();
  }, []);

  if (loading) {
    return <div className="text-center py-4">Lade Spezialisierungen...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Spezialisierungen verwalten</CardTitle>
          <SpecializationDialog
            mode="create"
            onSuccess={loadSpecializations}
            trigger={
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Neue Spezialisierung
              </Button>
            }
          />
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Beschreibung</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[100px]">Aktionen</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {specializations.map((specialization) => (
              <TableRow key={specialization.id}>
                <TableCell className="font-medium">{specialization.name}</TableCell>
                <TableCell>{specialization.description || "-"}</TableCell>
                <TableCell>
                  <Badge variant={specialization.is_active ? "default" : "secondary"}>
                    {specialization.is_active ? "Aktiv" : "Inaktiv"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <SpecializationDialog
                      mode="edit"
                      specialization={specialization}
                      onSuccess={loadSpecializations}
                      trigger={
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      }
                    />
                    <SpecializationDialog
                      mode="delete"
                      specialization={specialization}
                      onSuccess={loadSpecializations}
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
        
        {specializations.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            Keine Spezialisierungen gefunden.
          </div>
        )}
      </CardContent>
    </Card>
  );
};