import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { BudgetService } from '@/services/budgetService';
import { useOrganization } from '@/providers/OrganizationProvider';
import { useToast } from '@/hooks/use-toast';

interface CreateBudgetDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function CreateBudgetDialog({ open, onOpenChange, onSuccess }: CreateBudgetDialogProps) {
  const { activeOrgId } = useOrganization();
  const { toast } = useToast();
  const [fiscalYear, setFiscalYear] = useState(new Date().getFullYear());
  const [totalBudget, setTotalBudget] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!activeOrgId) {
      toast({ title: 'Fehler', description: 'Keine Organisation ausgewählt', variant: 'destructive' });
      return;
    }

    if (!totalBudget || parseFloat(totalBudget) <= 0) {
      toast({ title: 'Fehler', description: 'Bitte gültiges Budget eingeben', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      await BudgetService.createAnnualBudget({
        fiscal_year: fiscalYear,
        total_budget: parseFloat(totalBudget),
        organization_id: activeOrgId,
        notes: notes || undefined
      });

      toast({ title: 'Erfolg', description: 'Jahresbudget erfolgreich erstellt' });
      onOpenChange(false);
      onSuccess?.();
      
      // Reset form
      setFiscalYear(new Date().getFullYear());
      setTotalBudget('');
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
          <DialogTitle>Neues Jahresbudget erstellen</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="fiscalYear">Geschäftsjahr</Label>
            <Input
              id="fiscalYear"
              type="number"
              value={fiscalYear}
              onChange={(e) => setFiscalYear(parseInt(e.target.value))}
              min={2020}
              max={2100}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="totalBudget">Gesamtbudget (EUR)</Label>
            <Input
              id="totalBudget"
              type="number"
              value={totalBudget}
              onChange={(e) => setTotalBudget(e.target.value)}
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
