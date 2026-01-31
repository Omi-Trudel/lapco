import { useState } from 'react';
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation(['budget', 'common']);
  const { activeOrgId } = useOrganization();
  const { toast } = useToast();
  const [fiscalYear, setFiscalYear] = useState(new Date().getFullYear());
  const [totalBudget, setTotalBudget] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!activeOrgId) {
      toast({ title: t('common:error'), description: t('budget:validation.noOrganization'), variant: 'destructive' });
      return;
    }

    if (!totalBudget || parseFloat(totalBudget) <= 0) {
      toast({ title: t('common:error'), description: t('budget:validation.invalidBudget'), variant: 'destructive' });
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

      toast({ title: t('common:success'), description: t('budget:createBudgetDialog.success') });
      onOpenChange(false);
      onSuccess?.();
      
      // Reset form
      setFiscalYear(new Date().getFullYear());
      setTotalBudget('');
      setNotes('');
    } catch (error: any) {
      toast({ title: t('common:error'), description: error.message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{t('budget:createBudgetDialog.title')}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="fiscalYear">{t('budget:createBudgetDialog.fiscalYear')}</Label>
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
            <Label htmlFor="totalBudget">{t('budget:createBudgetDialog.totalBudget')}</Label>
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
            <Label htmlFor="notes">{t('budget:createBudgetDialog.notes')}</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t('budget:createBudgetDialog.notesPlaceholder')}
              rows={3}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('common:cancel')}
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? t('budget:createBudgetDialog.creating') : t('common:create')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}