import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { BudgetService } from '@/services/budgetService';
import { formatCurrency } from '@/domain/shared';
import { validateBudgetAmount } from '@/domain/budget';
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
  const { t } = useTranslation(['budget', 'common']);
  const [amount, setAmount] = useState(currentAmount.toString());
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const newAmount = parseFloat(amount);
    
    // Use domain validator for budget validation
    const validation = validateBudgetAmount(newAmount, totalAllocated);
    
    if (!validation.valid) {
      toast({
        title: t('budget:editTotalBudgetDialog.invalidAmount'),
        description: validation.errors.join('. '),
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
        title: t('budget:editTotalBudgetDialog.success'),
        description: t('budget:editTotalBudgetDialog.budgetUpdated', { year: fiscalYear })
      });

      onSuccess();
      onOpenChange(false);
    } catch (error) {
      toast({
        title: t('budget:editTotalBudgetDialog.error'),
        description: error instanceof Error ? error.message : t('budget:editTotalBudgetDialog.updateFailed'),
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
          <DialogTitle>{t('budget:editTotalBudgetDialog.title')}</DialogTitle>
          <DialogDescription>
            {t('budget:editTotalBudgetDialog.currentBudget')}: {formatCurrency(currentAmount)}
            <br />
            {t('budget:editTotalBudgetDialog.alreadyAllocated')}: {formatCurrency(totalAllocated)}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="amount">{t('budget:editTotalBudgetDialog.newTotalBudget')} *</Label>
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
              {t('budget:editTotalBudgetDialog.minimumAllocated', { amount: formatCurrency(totalAllocated) })}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">{t('budget:editTotalBudgetDialog.reason')}</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t('budget:editTotalBudgetDialog.reasonPlaceholder')}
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
              {t('common:cancel')}
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t('common:save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}