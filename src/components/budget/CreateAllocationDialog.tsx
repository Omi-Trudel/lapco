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

interface CreateAllocationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  budgetId: string;
  onSuccess?: () => void;
}

export function CreateAllocationDialog({ open, onOpenChange, budgetId, onSuccess }: CreateAllocationDialogProps) {
  const { toast } = useToast();
  const { data: matterTypes, isLoading: isMatterTypesLoading } = useMatterTypes();
  const [allocationType, setAllocationType] = useState<'matter_type' | 'region' | 'department' | 'entity' | 'other'>('matter_type');
  const [allocationKey, setAllocationKey] = useState('');
  const [allocatedAmount, setAllocatedAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!allocationKey.trim()) {
      toast({ title: 'Fehler', description: 'Bitte Allokationsschlüssel eingeben', variant: 'destructive' });
      return;
    }

    if (!allocatedAmount || parseFloat(allocatedAmount) <= 0) {
      toast({ title: 'Fehler', description: 'Bitte gültigen Betrag eingeben', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      await BudgetService.createAllocation({
        annual_budget_id: budgetId,
        allocation_type: allocationType,
        allocation_key: allocationKey,
        allocated_amount: parseFloat(allocatedAmount),
        notes: notes || undefined
      });

      toast({ title: 'Erfolg', description: 'Budgetallokation erfolgreich erstellt' });
      onOpenChange(false);
      onSuccess?.();
      
      // Reset form
      setAllocationKey('');
      setAllocatedAmount('');
      setNotes('');
    } catch (error: any) {
      toast({ title: 'Fehler', description: error.message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Neue Budgetallokation erstellen</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="allocationType">Allokationstyp</Label>
            <Select value={allocationType} onValueChange={(val: any) => setAllocationType(val)}>
              <SelectTrigger id="allocationType">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="matter_type">Mandatstyp</SelectItem>
                <SelectItem value="region">Region</SelectItem>
                <SelectItem value="department">Abteilung</SelectItem>
                <SelectItem value="entity">Gesellschaft</SelectItem>
                <SelectItem value="other">Sonstiges</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="allocationKey">
              {allocationType === 'matter_type' ? 'Mandatstyp' : 'Schlüssel'}
            </Label>
            
            {allocationType === 'matter_type' ? (
              <Select
                value={allocationKey}
                onValueChange={setAllocationKey}
                disabled={isMatterTypesLoading}
              >
                <SelectTrigger id="allocationKey">
                  <SelectValue placeholder={isMatterTypesLoading ? "Laden..." : "Mandatstyp wählen"} />
                </SelectTrigger>
                <SelectContent className="bg-background z-50">
                  {matterTypes?.map(matterType => (
                    <SelectItem key={matterType.id} value={matterType.matter_type}>
                      {matterType.matter_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                id="allocationKey"
                value={allocationKey}
                onChange={(e) => setAllocationKey(e.target.value)}
                placeholder={
                  allocationType === 'region' ? 'z.B. DACH, Europa' :
                  allocationType === 'department' ? 'z.B. Legal, Compliance' :
                  allocationType === 'entity' ? 'z.B. GmbH, AG' :
                  'Schlüssel eingeben'
                }
              />
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="allocatedAmount">Betrag (EUR)</Label>
            <Input
              id="allocatedAmount"
              type="number"
              value={allocatedAmount}
              onChange={(e) => setAllocatedAmount(e.target.value)}
              placeholder="0.00"
              step="0.01"
              min="0"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notizen (optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Zusätzliche Informationen..."
              rows={3}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Abbrechen
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? 'Erstelle...' : 'Erstellen'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
