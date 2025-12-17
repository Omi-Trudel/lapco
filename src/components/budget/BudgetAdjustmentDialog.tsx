import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { BudgetService } from '@/services/budgetService';
import { formatGermanNumber } from '@/domain/shared/currency.formatters';
import type { BudgetAllocation } from '@/types/budget';
import { useMatterTypes } from '@/hooks/useMatterTypes';

interface BudgetAdjustmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  allocation: BudgetAllocation;
  onSuccess?: () => void;
}

export function BudgetAdjustmentDialog({
  open,
  onOpenChange,
  allocation,
  onSuccess
}: BudgetAdjustmentDialogProps) {
  const { toast } = useToast();
  const { data: matterTypes } = useMatterTypes();
  const [adjustmentType, setAdjustmentType] = useState<'increase' | 'decrease'>('increase');
  const [amount, setAmount] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const maxDecrease = allocation.allocated_amount - 
    (allocation.reserved_amount || 0) - 
    (allocation.consumed_amount || 0);

  const handleSubmit = async () => {
    if (!amount || !reason) {
      toast({
        title: 'Fehlende Angaben',
        description: 'Bitte füllen Sie alle Pflichtfelder aus.',
        variant: 'destructive'
      });
      return;
    }

    const adjustmentAmount = parseFloat(amount);
    if (isNaN(adjustmentAmount) || adjustmentAmount <= 0) {
      toast({
        title: 'Ungültiger Betrag',
        description: 'Bitte geben Sie einen gültigen Betrag ein.',
        variant: 'destructive'
      });
      return;
    }

    if (adjustmentType === 'decrease' && adjustmentAmount > maxDecrease) {
      toast({
        title: 'Betrag zu hoch',
        description: `Maximal reduzierbar: €${formatGermanNumber(maxDecrease)}`,
        variant: 'destructive'
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await BudgetService.requestAdjustment({
        budget_allocation_id: allocation.id,
        adjustment_type: adjustmentType,
        amount: adjustmentAmount,
        reason
      });

      toast({
        title: 'Anpassung beantragt',
        description: 'Die Budgetanpassung wird zur Genehmigung weitergeleitet.'
      });

      onSuccess?.();
      onOpenChange(false);
    } catch (error) {
      toast({
        title: 'Fehler bei der Anpassung',
        description: error instanceof Error ? error.message : 'Unbekannter Fehler',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const matterType = matterTypes?.find(mt => mt.matter_type === allocation.matter_type);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Budget anpassen</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Budget</Label>
            <div className="rounded-md border p-3 bg-muted/50">
              <p className="font-medium">{matterType?.matter_name || allocation.matter_type}</p>
              <p className="text-sm text-muted-foreground">
                Aktuell: €{formatGermanNumber(allocation.allocated_amount)}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Anpassungstyp</Label>
            <RadioGroup value={adjustmentType} onValueChange={(v) => setAdjustmentType(v as 'increase' | 'decrease')}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="increase" id="increase" />
                <Label htmlFor="increase" className="font-normal cursor-pointer">
                  Erhöhung
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="decrease" id="decrease" />
                <Label htmlFor="decrease" className="font-normal cursor-pointer">
                  Reduzierung
                </Label>
              </div>
            </RadioGroup>
            {adjustmentType === 'decrease' && (
              <p className="text-xs text-muted-foreground">
                Maximal reduzierbar: €{formatGermanNumber(maxDecrease)}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Betrag (EUR)</Label>
            <Input
              id="amount"
              type="number"
              min="0"
              max={adjustmentType === 'decrease' ? maxDecrease : undefined}
              step="1000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
            />
            {amount && (
              <p className="text-xs text-muted-foreground">
                Neuer Betrag: €{formatGermanNumber(
                  allocation.allocated_amount + 
                  (adjustmentType === 'increase' ? 1 : -1) * parseFloat(amount || '0')
                )}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Begründung</Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Grund für die Anpassung..."
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Abbrechen
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? 'Wird bearbeitet...' : 'Anpassung beantragen'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
