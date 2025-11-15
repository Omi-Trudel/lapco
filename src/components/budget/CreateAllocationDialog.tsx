import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BudgetService } from '@/services/budgetService';
import { useToast } from '@/hooks/use-toast';
import { useMatterTypes } from '@/hooks/useMatterTypes';
import { useOrganizationalUnits } from '@/hooks/useOrganizationalUnits';

const REGION_OPTIONS = ['DACH', 'Europa', 'Global', 'Nordamerika', 'Asien-Pazifik', 'Lateinamerika'];

interface CreateAllocationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  budgetId: string;
  onSuccess?: () => void;
}

export function CreateAllocationDialog({ open, onOpenChange, budgetId, onSuccess }: CreateAllocationDialogProps) {
  const { toast } = useToast();
  const { data: matterTypes, isLoading: isMatterTypesLoading } = useMatterTypes();
  const { units, isLoading: isUnitsLoading } = useOrganizationalUnits();
  
  const [matterType, setMatterType] = useState('');
  const [region, setRegion] = useState('');
  const [customRegion, setCustomRegion] = useState('');
  const [organizationalUnitId, setOrganizationalUnitId] = useState('');
  const [allocatedAmount, setAllocatedAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!matterType) {
      toast({ title: 'Fehler', description: 'Bitte Mandatstyp auswählen', variant: 'destructive' });
      return;
    }
    if (!allocatedAmount || parseFloat(allocatedAmount) <= 0) {
      toast({ title: 'Fehler', description: 'Bitte gültigen Betrag eingeben', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      const finalRegion = region === 'custom' ? customRegion : region;
      await BudgetService.createAllocation({
        annual_budget_id: budgetId,
        matter_type: matterType,
        region: finalRegion || null,
        organizational_unit_id: organizationalUnitId || null,
        allocated_amount: parseFloat(allocatedAmount),
        notes: notes || null
      });

      toast({ title: 'Erfolg', description: 'Budgetallokation erfolgreich erstellt' });
      onOpenChange(false);
      onSuccess?.();
      setMatterType(''); setRegion(''); setCustomRegion(''); setOrganizationalUnitId(''); setAllocatedAmount(''); setNotes('');
    } catch (error: any) {
      toast({ title: 'Fehler', description: error.message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader><DialogTitle>Neue Budgetallokation erstellen</DialogTitle></DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="matterType" className="flex items-center gap-1">Mandatstyp <span className="text-destructive">*</span></Label>
            <Select value={matterType} onValueChange={setMatterType} disabled={isMatterTypesLoading}>
              <SelectTrigger id="matterType"><SelectValue placeholder={isMatterTypesLoading ? "Laden..." : "Mandatstyp wählen"} /></SelectTrigger>
              <SelectContent className="bg-background z-50">{matterTypes?.map(mt => <SelectItem key={mt.id} value={mt.matter_type}>{mt.matter_name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="region">Region (optional)</Label>
            <Select value={region} onValueChange={setRegion}>
              <SelectTrigger id="region"><SelectValue placeholder="Region wählen (optional)" /></SelectTrigger>
              <SelectContent className="bg-background z-50">
                {REGION_OPTIONS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                <SelectItem value="custom">Eigene Region eingeben...</SelectItem>
              </SelectContent>
            </Select>
            {region === 'custom' && <Input value={customRegion} onChange={(e) => setCustomRegion(e.target.value)} placeholder="Eigene Region eingeben" className="mt-2" />}
          </div>
          <div className="space-y-2">
            <Label htmlFor="orgUnit">Organisationseinheit (optional)</Label>
            <Select value={organizationalUnitId} onValueChange={setOrganizationalUnitId} disabled={isUnitsLoading}>
              <SelectTrigger id="orgUnit"><SelectValue placeholder={isUnitsLoading ? "Laden..." : "Einheit wählen (optional)"} /></SelectTrigger>
              <SelectContent className="bg-background z-50">{units.map(unit => <SelectItem key={unit.id} value={unit.id}>{unit.unit_name} ({unit.unit_type === 'department' ? 'Abteilung' : 'Gesellschaft'})</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount" className="flex items-center gap-1">Betrag (EUR) <span className="text-destructive">*</span></Label>
            <Input id="amount" type="number" value={allocatedAmount} onChange={(e) => setAllocatedAmount(e.target.value)} placeholder="0.00" step="0.01" min="0" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notizen (optional)</Label>
            <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Zusätzliche Informationen..." rows={3} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Abbrechen</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting || !matterType || !allocatedAmount}>{isSubmitting ? 'Erstelle...' : 'Erstellen'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
