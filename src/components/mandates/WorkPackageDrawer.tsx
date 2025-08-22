import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface WorkPackage {
  id?: string;
  phase_id: string;
  title: string;
  description: string | null;
  owner_id: string | null;
  pricing_type: "aufwand" | "festpreis" | "cap";
}

interface Activity { id: string; work_package_id: string; description: string; status: "open" | "done"; }

interface Profile { user_id: string; display_name: string | null; }

interface Props {
  open: boolean;
  onClose: () => void;
  phaseId: string | null;
  workPackage: WorkPackage | null;
  onSaved: () => void;
}

export default function WorkPackageDrawer({ open, onClose, phaseId, workPackage, onSaved }: Props) {
  const { user } = useAuth();
  const { toast } = useToast();
  const sb: any = supabase;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState<string | null>("");
  const [pricingType, setPricingType] = useState<WorkPackage["pricing_type"]>("aufwand");
  const [ownerId, setOwnerId] = useState<string | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [newActivity, setNewActivity] = useState("");
  const [tempActivities, setTempActivities] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadProfiles = async () => {
      const { data } = await sb.from("profiles").select("user_id,display_name");
      setProfiles(data || []);
    };
    loadProfiles();
  }, []);

  useEffect(() => {
    if (workPackage) {
      setTitle(workPackage.title || "");
      setDescription(workPackage.description || "");
      setPricingType(workPackage.pricing_type || "aufwand");
      setOwnerId(workPackage.owner_id || user?.id || null);
      setTempActivities([]);
      // load activities
      loadActivities(workPackage.id!);
    } else {
      setTitle("");
      setDescription("");
      setPricingType("aufwand");
      setOwnerId(user?.id || null);
      setActivities([]);
      setTempActivities([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workPackage, open]);

  const loadActivities = async (wpId: string) => {
    const { data, error } = await sb.from("activities").select("id,work_package_id,description,status").eq("work_package_id", wpId);
    if (!error) setActivities(data || []);
  };

  const save = async () => {
    if (!phaseId) return;
    setSaving(true);
    try {
      if (workPackage && workPackage.id) {
        const { error } = await sb.from("work_packages").update({ title, description, pricing_type: pricingType, owner_id: ownerId }).eq("id", workPackage.id);
        if (error) throw error;
      } else {
        const { data, error } = await sb.from("work_packages").insert({ title, description, pricing_type: pricingType, owner_id: ownerId, phase_id: phaseId }).select().single();
        if (error) throw error;
        
        // create activities from temp list
        if (tempActivities.length > 0) {
          const activitiesPayload = tempActivities.map(desc => ({
            work_package_id: data.id,
            description: desc,
            status: "open" as const
          }));
          await sb.from("activities").insert(activitiesPayload);
        }
      }
      toast({ title: "Gespeichert" });
      onSaved();
    } catch (e: any) {
      toast({ title: "Speichern fehlgeschlagen", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const addActivity = async () => {
    if (!newActivity.trim()) return;
    
    if (workPackage?.id) {
      // For existing work packages, add directly to database
      const { data, error } = await sb.from("activities").insert({ work_package_id: workPackage.id, description: newActivity.trim(), status: "open" }).select().single();
      if (error) return toast({ title: "Hinzufügen fehlgeschlagen", description: error.message, variant: "destructive" });
      setActivities(prev => [...prev, data]);
    } else {
      // For new work packages, add to temporary list
      setTempActivities(prev => [...prev, newActivity.trim()]);
    }
    setNewActivity("");
  };

  const removeTempActivity = (index: number) => {
    setTempActivities(prev => prev.filter((_, i) => i !== index));
  };

  const ownerName = useMemo(() => profiles.find(p => p.user_id === ownerId)?.display_name || "Unbekannt", [profiles, ownerId]);

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-[560px] sm:max-w-[560px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="text-legal-gray">{workPackage ? "Arbeitspaket bearbeiten" : "Arbeitspaket anlegen"}</SheetTitle>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              Preisgestaltung: {pricingType === 'aufwand' ? 'Aufwand' : pricingType === 'festpreis' ? 'Festpreis' : 'Cap'}
            </Badge>
            <Badge variant="outline" className="text-xs">Owner: {ownerName}</Badge>
          </div>
        </SheetHeader>

        <div className="py-6 space-y-6">
          <div className="space-y-2">
            <Label>Titel</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="z. B. Legal Due Diligence" />
          </div>

          <div className="space-y-2">
            <Label>Beschreibung</Label>
            <Textarea value={description || ''} onChange={(e) => setDescription(e.target.value)} rows={4} placeholder="Kurzbeschreibung" />
          </div>

          <div className="space-y-2">
            <Label>Preisgestaltung</Label>
            <Select value={pricingType} onValueChange={(v: any) => setPricingType(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="aufwand">Aufwand</SelectItem>
                <SelectItem value="festpreis">Festpreis</SelectItem>
                <SelectItem value="cap">Cap</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Owner</Label>
            <Select value={ownerId || ''} onValueChange={(v: any) => setOwnerId(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Owner wählen" />
              </SelectTrigger>
              <SelectContent>
                {profiles.map(p => (
                  <SelectItem key={p.user_id} value={p.user_id}>{p.display_name || p.user_id}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {!ownerId && user && (
              <Button variant="secondary" size="sm" onClick={() => setOwnerId(user.id)}>Mir zuweisen</Button>
            )}
          </div>

          <div className="space-y-3">
            <Label>Aktivitäten / Checkliste</Label>
            <div className="space-y-2">
              {workPackage?.id ? (
                // Show existing activities for saved work packages
                activities.map(a => (
                  <Card key={a.id} className="shadow-card">
                    <CardContent className="p-3">
                      <span className={`text-sm ${a.status === 'done' ? 'line-through text-muted-foreground' : 'text-legal-gray'}`}>{a.description}</span>
                    </CardContent>
                  </Card>
                ))
              ) : (
                // Show temporary activities for new work packages
                tempActivities.map((activity, index) => (
                  <Card key={index} className="shadow-card">
                    <CardContent className="p-3 flex justify-between items-center">
                      <span className="text-sm text-legal-gray">{activity}</span>
                      <Button variant="ghost" size="sm" onClick={() => removeTempActivity(index)} className="h-6 w-6 p-0">×</Button>
                    </CardContent>
                  </Card>
                ))
              )}
              <div className="flex gap-2">
                <Input 
                  value={newActivity} 
                  onChange={(e) => setNewActivity(e.target.value)} 
                  placeholder="Neue Aktivität hinzufügen"
                  onKeyPress={(e) => e.key === 'Enter' && addActivity()}
                />
                <Button onClick={addActivity} disabled={!newActivity.trim()}>Hinzufügen</Button>
              </div>
            </div>
          </div>
        </div>

        <SheetFooter>
          <Button variant="outline" onClick={onClose}>Abbrechen</Button>
          <Button onClick={save} disabled={saving || !title.trim()}>{saving ? 'Speichern…' : 'Speichern'}</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
