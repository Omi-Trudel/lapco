import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { BudgetService } from '@/services/budgetService';
import { formatCurrency } from '@/domain/shared';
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
  const { t } = useTranslation(['budget', 'common']);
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
        title: t('budget:transferDialog.missingFields'),
        description: t('budget:transferDialog.missingFieldsDesc'),
        variant: 'destructive'
      });
      return;
    }

    const transferAmount = parseFloat(amount);
    if (isNaN(transferAmount) || transferAmount <= 0) {
      toast({
        title: t('budget:transferDialog.invalidAmount'),
        description: t('budget:transferDialog.invalidAmountDesc'),
        variant: 'destructive'
      });
      return;
    }

    if (transferAmount > maxTransferAmount) {
      toast({
        title: t('budget:transferDialog.amountTooHigh'),
        description: t('budget:transferDialog.amountTooHighDesc', { amount: formatCurrency(maxTransferAmount) }),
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
        title: t('budget:transferDialog.requested'),
        description: transferAmount >= 50000 
          ? t('budget:transferDialog.pendingApproval')
          : t('budget:transferDialog.autoApproved')
      });

      onSuccess?.();
      onOpenChange(false);
    } catch (error) {
      toast({
        title: t('budget:transferDialog.error'),
        description: error instanceof Error ? error.message : 'Unknown error',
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
          <DialogTitle>{t('budget:transferDialog.title')}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>{t('budget:transferDialog.fromBudget')}</Label>
            <div className="rounded-md border p-3 bg-muted/50">
              <p className="font-medium">{sourceMatterType?.matter_name || sourceAllocation.matter_type}</p>
              <p className="text-sm text-muted-foreground">
                {t('budget:transferDialog.available')}: {formatCurrency(maxTransferAmount)}
              </p>
            </div>
          </div>

          <div className="flex justify-center">
            <ArrowRight className="h-5 w-5 text-muted-foreground" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="target">{t('budget:transferDialog.toBudget')}</Label>
            <Select value={targetAllocationId} onValueChange={setTargetAllocationId}>
              <SelectTrigger id="target">
                <SelectValue placeholder={t('budget:transferDialog.selectBudget')} />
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
            <Label htmlFor="amount">{t('budget:transferDialog.amount')}</Label>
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
              {parseFloat(amount) >= 50000 && t('budget:transferDialog.approvalNote')}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">{t('budget:transferDialog.reason')}</Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t('budget:transferDialog.reasonPlaceholder')}
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('common:cancel')}
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? t('budget:transferDialog.processing') : t('budget:transferDialog.submit')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}