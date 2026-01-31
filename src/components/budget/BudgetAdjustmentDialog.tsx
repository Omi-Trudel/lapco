import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { BudgetService } from '@/services/budgetService';
import { formatCurrency } from '@/domain/shared';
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
  const { t } = useTranslation(['budget', 'common']);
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
        title: t('budget:adjustmentDialog.missingFields'),
        description: t('budget:adjustmentDialog.missingFieldsDesc'),
        variant: 'destructive'
      });
      return;
    }

    const adjustmentAmount = parseFloat(amount);
    if (isNaN(adjustmentAmount) || adjustmentAmount <= 0) {
      toast({
        title: t('budget:adjustmentDialog.invalidAmount'),
        description: t('budget:adjustmentDialog.invalidAmountDesc'),
        variant: 'destructive'
      });
      return;
    }

    if (adjustmentType === 'decrease' && adjustmentAmount > maxDecrease) {
      toast({
        title: t('budget:adjustmentDialog.amountTooHigh'),
        description: t('budget:adjustmentDialog.amountTooHighDesc', { amount: formatCurrency(maxDecrease) }),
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
        title: t('budget:adjustmentDialog.requested'),
        description: t('budget:adjustmentDialog.requestedDesc')
      });

      onSuccess?.();
      onOpenChange(false);
    } catch (error) {
      toast({
        title: t('budget:adjustmentDialog.error'),
        description: error instanceof Error ? error.message : 'Unknown error',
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
          <DialogTitle>{t('budget:adjustmentDialog.title')}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>{t('budget:adjustmentDialog.budget')}</Label>
            <div className="rounded-md border p-3 bg-muted/50">
              <p className="font-medium">{matterType?.matter_name || allocation.matter_type}</p>
              <p className="text-sm text-muted-foreground">
                {t('budget:adjustmentDialog.current')}: {formatCurrency(allocation.allocated_amount)}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label>{t('budget:adjustmentDialog.adjustmentType')}</Label>
            <RadioGroup value={adjustmentType} onValueChange={(v) => setAdjustmentType(v as 'increase' | 'decrease')}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="increase" id="increase" />
                <Label htmlFor="increase" className="font-normal cursor-pointer">
                  {t('budget:adjustmentDialog.increase')}
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="decrease" id="decrease" />
                <Label htmlFor="decrease" className="font-normal cursor-pointer">
                  {t('budget:adjustmentDialog.decrease')}
                </Label>
              </div>
            </RadioGroup>
            {adjustmentType === 'decrease' && (
              <p className="text-xs text-muted-foreground">
                {t('budget:adjustmentDialog.maxDecrease', { amount: formatCurrency(maxDecrease) })}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">{t('budget:adjustmentDialog.amount')}</Label>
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
                {t('budget:adjustmentDialog.newAmount', { 
                  amount: formatCurrency(
                    allocation.allocated_amount + 
                    (adjustmentType === 'increase' ? 1 : -1) * parseFloat(amount || '0')
                  )
                })}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">{t('budget:adjustmentDialog.reason')}</Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t('budget:adjustmentDialog.reasonPlaceholder')}
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('common:cancel')}
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? t('budget:adjustmentDialog.processing') : t('budget:adjustmentDialog.submit')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}