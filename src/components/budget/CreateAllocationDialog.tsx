import { useState } from 'react';
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation(['budget', 'common']);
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
      toast({ title: t('common:error'), description: t('budget:validation.selectMatterType'), variant: 'destructive' });
      return;
    }
    if (!allocatedAmount || parseFloat(allocatedAmount) <= 0) {
      toast({ title: t('common:error'), description: t('budget:validation.invalidAmount'), variant: 'destructive' });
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

      toast({ title: t('common:success'), description: t('budget:createAllocationDialog.success') });
      onOpenChange(false);
      onSuccess?.();
      setMatterType(''); setRegion(''); setCustomRegion(''); setOrganizationalUnitId(''); setAllocatedAmount(''); setNotes('');
    } catch (error: any) {
      toast({ title: t('common:error'), description: error.message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getUnitTypeLabel = (unitType: string) => {
    return unitType === 'department' ? t('budget:createAllocationDialog.department') : t('budget:createAllocationDialog.company');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader><DialogTitle>{t('budget:createAllocationDialog.title')}</DialogTitle></DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="matterType" className="flex items-center gap-1">{t('budget:createAllocationDialog.matterType')} <span className="text-destructive">*</span></Label>
            <Select value={matterType} onValueChange={setMatterType} disabled={isMatterTypesLoading}>
              <SelectTrigger id="matterType"><SelectValue placeholder={isMatterTypesLoading ? t('budget:createAllocationDialog.loading') : t('budget:createAllocationDialog.selectMatterType')} /></SelectTrigger>
              <SelectContent className="bg-background z-50">{matterTypes?.map(mt => <SelectItem key={mt.id} value={mt.matter_type}>{t(`common:matterTypes.${mt.matter_type}`, mt.matter_name)}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="region">{t('budget:createAllocationDialog.region')}</Label>
            <Select value={region} onValueChange={setRegion}>
              <SelectTrigger id="region"><SelectValue placeholder={t('budget:createAllocationDialog.selectRegion')} /></SelectTrigger>
              <SelectContent className="bg-background z-50">
                {REGION_OPTIONS.map(r => <SelectItem key={r} value={r}>{t(`budget:createAllocationDialog.regions.${r}`, r)}</SelectItem>)}
                <SelectItem value="custom">{t('budget:createAllocationDialog.customRegion')}</SelectItem>
              </SelectContent>
            </Select>
            {region === 'custom' && <Input value={customRegion} onChange={(e) => setCustomRegion(e.target.value)} placeholder={t('budget:createAllocationDialog.customRegionPlaceholder')} className="mt-2" />}
          </div>
          <div className="space-y-2">
            <Label htmlFor="orgUnit">{t('budget:createAllocationDialog.orgUnit')}</Label>
            <Select value={organizationalUnitId} onValueChange={setOrganizationalUnitId} disabled={isUnitsLoading}>
              <SelectTrigger id="orgUnit"><SelectValue placeholder={isUnitsLoading ? t('budget:createAllocationDialog.loading') : t('budget:createAllocationDialog.selectOrgUnit')} /></SelectTrigger>
              <SelectContent className="bg-background z-50">{units.map(unit => <SelectItem key={unit.id} value={unit.id}>{unit.unit_name} ({getUnitTypeLabel(unit.unit_type)})</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount" className="flex items-center gap-1">{t('budget:createAllocationDialog.amount')} <span className="text-destructive">*</span></Label>
            <Input id="amount" type="number" value={allocatedAmount} onChange={(e) => setAllocatedAmount(e.target.value)} placeholder="0.00" step="0.01" min="0" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">{t('budget:createAllocationDialog.notes')}</Label>
            <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t('budget:createAllocationDialog.notesPlaceholder')} rows={3} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{t('common:cancel')}</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting || !matterType || !allocatedAmount}>{isSubmitting ? t('budget:createAllocationDialog.creating') : t('common:create')}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}