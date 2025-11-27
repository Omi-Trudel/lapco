import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { BudgetService } from '@/services/budgetService';
import { formatGermanCurrency } from '@/utils/currencyUtils';
import { Loader2 } from 'lucide-react';

interface EditTotalBudgetDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  budgetId: string;
  currentAmount: number;
  totalAllocated: number;
  fiscalYear: number;
  onSuccess: () => void;
}

export function EditTotalBudgetDialog({
  open,
  onOpenChange,
  budgetId,
  currentAmount,
  totalAllocated,
  fiscalYear,
  onSuccess
}: EditTotalBudgetDialogProps) {
  const [amount, setAmount] = useState(currentAmount.toString());
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const newAmount = parseFloat(amount);
    
    // Validation
    if (isNaN(newAmount) || newAmount <= 0) {
      toast({
        title: 'Ungültiger Betrag',
        description: 'Bitte geben Sie einen gültigen Betrag ein.',
        variant: 'destructive'
      });
      return;
    }
    
    if (newAmount < totalAllocated) {
      toast({
        title: 'Budget zu niedrig',
        description: `Das neue Budget (${formatGermanCurrency(newAmount)}) darf nicht unter dem bereits allozierten Budget (${formatGermanCurrency(totalAllocated)}) liegen.`,
        variant: 'destructive'
      });
      return;
    }

    setIsLoading(true);
    try {
      await BudgetService.updateAnnualBudget(budgetId, {
        total_budget: newAmount,
        notes: notes || undefined
      });

      toast({
        title: 'Erfolg',
        description: `Budget für ${fiscalYear} wurde aktualisiert.`
      });

      onSuccess();
      onOpenChange(false);
    } catch (error) {
      toast({
        title: 'Fehler',
        description: error instanceof Error ? error.message : 'Budget konnte nicht aktualisiert werden',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Gesamtbudget bearbeiten</DialogTitle>
          <DialogDescription>
            Aktuelles Budget: {formatGermanCurrency(currentAmount)}
            <br />
            Bereits allokiert: {formatGermanCurrency(totalAllocated)}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Neues Gesamtbudget *</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="500000.00"
              required
            />
            <p className="text-xs text-muted-foreground">
              Minimum: {formatGermanCurrency(totalAllocated)} (bereits allokiert)
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Begründung</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Grund für die Budgetänderung..."
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Abbrechen
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Speichern
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
