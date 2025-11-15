import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { BudgetService } from '@/services/budgetService';
import { formatGermanCurrency } from '@/utils/currencyUtils';
import type { BudgetAllocation } from '@/types/budget';
import { ArrowRight } from 'lucide-react';
import { useMatterTypes } from '@/hooks/useMatterTypes';

interface BudgetTransferDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sourceAllocation: BudgetAllocation;
  availableAllocations: BudgetAllocation[];
  onSuccess?: () => void;
}

export function BudgetTransferDialog({
  open,
  onOpenChange,
  sourceAllocation,
  availableAllocations,
  onSuccess
}: BudgetTransferDialogProps) {
  const { toast } = useToast();
  const { data: matterTypes } = useMatterTypes();
  const [targetAllocationId, setTargetAllocationId] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const targetAllocations = availableAllocations.filter(a => a.id !== sourceAllocation.id);
  const maxTransferAmount = sourceAllocation.allocated_amount - 
    (sourceAllocation.reserved_amount || 0) - 
    (sourceAllocation.consumed_amount || 0);
  
  const sourceMatterType = matterTypes?.find(mt => mt.matter_type === sourceAllocation.matter_type);

  const handleSubmit = async () => {
    if (!targetAllocationId || !amount || !reason) {
      toast({
        title: 'Fehlende Angaben',
        description: 'Bitte füllen Sie alle Pflichtfelder aus.',
        variant: 'destructive'
      });
      return;
    }

    const transferAmount = parseFloat(amount);
    if (isNaN(transferAmount) || transferAmount <= 0) {
      toast({
        title: 'Ungültiger Betrag',
        description: 'Bitte geben Sie einen gültigen Betrag ein.',
        variant: 'destructive'
      });
      return;
    }

    if (transferAmount > maxTransferAmount) {
      toast({
        title: 'Betrag zu hoch',
        description: `Maximal verfügbar: ${formatGermanCurrency(maxTransferAmount)}`,
        variant: 'destructive'
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await BudgetService.requestAdjustment({
        budget_allocation_id: sourceAllocation.id,
        adjustment_type: 'transfer',
        amount: transferAmount,
        reason,
        transfer_to_allocation_id: targetAllocationId
      });

      toast({
        title: 'Transfer beantragt',
        description: transferAmount >= 50000 
          ? 'Der Transfer wird zur Genehmigung weitergeleitet.'
          : 'Der Transfer wurde automatisch genehmigt.'
      });

      onSuccess?.();
      onOpenChange(false);
    } catch (error) {
      toast({
        title: 'Fehler beim Transfer',
        description: error instanceof Error ? error.message : 'Unbekannter Fehler',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Budget übertragen</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Von Budget</Label>
            <div className="rounded-md border p-3 bg-muted/50">
              <p className="font-medium">{sourceMatterType?.matter_name || sourceAllocation.matter_type}</p>
              <p className="text-sm text-muted-foreground">
                Verfügbar: {formatGermanCurrency(maxTransferAmount)}
              </p>
            </div>
          </div>

          <div className="flex justify-center">
            <ArrowRight className="h-5 w-5 text-muted-foreground" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="target">Zu Budget</Label>
            <Select value={targetAllocationId} onValueChange={setTargetAllocationId}>
              <SelectTrigger id="target">
                <SelectValue placeholder="Budget auswählen" />
              </SelectTrigger>
              <SelectContent className="bg-background z-50">
                {targetAllocations.map((allocation) => {
                  const targetMatterType = matterTypes?.find(mt => mt.matter_type === allocation.matter_type);
                  return (
                    <SelectItem key={allocation.id} value={allocation.id}>
                      {targetMatterType?.matter_name || allocation.matter_type}
                      {allocation.region && ` (${allocation.region})`}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Betrag (EUR)</Label>
            <Input
              id="amount"
              type="number"
              min="0"
              max={maxTransferAmount}
              step="1000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
            />
            <p className="text-xs text-muted-foreground">
              {parseFloat(amount) >= 50000 && 'Transfers über €50.000 erfordern eine Genehmigung'}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Begründung</Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Grund für den Transfer..."
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Abbrechen
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? 'Wird bearbeitet...' : 'Transfer beantragen'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
