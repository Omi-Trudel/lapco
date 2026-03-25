import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatCurrency } from '@/domain/shared';
import { validateAllocationAmount, calculateUtilizationPercentage, getAlertLevel } from '@/domain/budget';
import { useBudgetCommitments } from '@/hooks/useBudgetCommitments';
import { BudgetCommitmentsList } from './BudgetCommitmentsList';
import { BudgetTransferDialog } from './BudgetTransferDialog';
import { BudgetAdjustmentDialog } from './BudgetAdjustmentDialog';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { BudgetAllocation } from '@/types/budget';
import { ArrowRightLeft, TrendingUp, AlertCircle, Pencil, X, Check } from 'lucide-react';
import { useMatterTypes } from '@/hooks/useMatterTypes';
import { useOrganizationalUnits } from '@/hooks/useOrganizationalUnits';
import { BudgetService } from '@/services/budgetService';
import { useToast } from '@/hooks/use-toast';

interface BudgetAllocationDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  allocation: BudgetAllocation | null;
  availableAllocations: BudgetAllocation[];
  onUpdate?: () => void;
}

export function BudgetAllocationDrawer({
  open,
  onOpenChange,
  allocation,
  availableAllocations,
  onUpdate
}: BudgetAllocationDrawerProps) {
  const { t } = useTranslation(['budget', 'common']);
  const [showTransferDialog, setShowTransferDialog] = useState(false);
  const [showAdjustmentDialog, setShowAdjustmentDialog] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // Edit form state
  const [editAmount, setEditAmount] = useState(allocation?.allocated_amount.toString() || '');
  const [editRegion, setEditRegion] = useState(allocation?.region || '');
  const [editOrgUnitId, setEditOrgUnitId] = useState(allocation?.organizational_unit_id || '');
  const [editNotes, setEditNotes] = useState(allocation?.notes || '');
  
  const { data: commitments = [], isLoading: commitmentsLoading } = useBudgetCommitments(
    allocation?.id
  );
  const { data: matterTypes } = useMatterTypes();
  const { units: orgUnits } = useOrganizationalUnits();
  const { toast } = useToast();

  if (!allocation) return null;

  // Reset edit state when allocation changes
  const handleEditStart = () => {
    setEditAmount(allocation.allocated_amount.toString());
    setEditRegion(allocation.region || '');
    setEditOrgUnitId(allocation.organizational_unit_id || '');
    setEditNotes(allocation.notes || '');
    setIsEditing(true);
  };

  const handleEditCancel = () => {
    setIsEditing(false);
  };

  const handleEditSave = async () => {
    const newAmount = parseFloat(editAmount);
    
    // Validation
    if (isNaN(newAmount) || newAmount <= 0) {
      toast({
        title: t('budget:drawer.invalidAmount'),
        description: t('budget:drawer.invalidAmountDesc'),
        variant: 'destructive'
      });
      return;
    }
    
    const minAmount = (allocation.reserved_amount || 0) + (allocation.consumed_amount || 0);
    if (newAmount < minAmount) {
      toast({
        title: t('budget:drawer.amountTooLow'),
        description: t('budget:drawer.amountTooLowDesc', { 
          amount: formatCurrency(newAmount), 
          minAmount: formatCurrency(minAmount) 
        }),
        variant: 'destructive'
      });
      return;
    }

    setIsSaving(true);
    try {
      await BudgetService.updateAllocation(allocation.id, {
        allocated_amount: newAmount,
        region: editRegion || null,
        organizational_unit_id: editOrgUnitId || null,
        notes: editNotes || null
      });

      toast({
        title: t('budget:drawer.success'),
        description: t('budget:drawer.allocationUpdated')
      });

      setIsEditing(false);
      onUpdate?.();
    } catch (error) {
      toast({
        title: t('budget:drawer.error'),
        description: error instanceof Error ? error.message : t('budget:drawer.updateFailed'),
        variant: 'destructive'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const matterType = matterTypes?.find(mt => mt.matter_type === allocation.matter_type);
  const orgUnit = (allocation as any).organizational_units;

  const allocated = allocation.allocated_amount;
  const reserved = allocation.reserved_amount || 0;
  const consumed = allocation.consumed_amount || 0;
  const available = allocated - reserved - consumed;
  const utilizationPct = allocated > 0 ? ((reserved + consumed) / allocated) * 100 : 0;

  const getUtilizationColor = () => {
    if (utilizationPct >= 100) return 'text-destructive';
    if (utilizationPct >= 90) return 'text-orange-600';
    if (utilizationPct >= 80) return 'text-yellow-600';
    return 'text-green-600';
  };

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="sm:max-w-2xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{t(`common:matterTypes.${allocation.matter_type}`, matterType?.matter_name || allocation.matter_type)}</SheetTitle>
          </SheetHeader>

          <div className="space-y-6 py-6">
            {/* Edit Mode or Status Overview */}
            {isEditing ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium">{t('budget:drawer.editAllocation')}</h3>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={handleEditCancel} disabled={isSaving}>
                      <X className="h-4 w-4 mr-1" />
                      {t('common:cancel')}
                    </Button>
                    <Button size="sm" onClick={handleEditSave} disabled={isSaving}>
                      <Check className="h-4 w-4 mr-1" />
                      {t('common:save')}
                    </Button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <Label htmlFor="edit-amount">{t('budget:drawer.allocatedAmount')} *</Label>
                    <Input
                      id="edit-amount"
                      type="number"
                      step="0.01"
                      value={editAmount}
                      onChange={(e) => setEditAmount(e.target.value)}
                      placeholder="500000.00"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      {t('budget:drawer.minimum')}: {formatCurrency((allocation.reserved_amount || 0) + (allocation.consumed_amount || 0))}
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="edit-region">{t('budget:drawer.region')}</Label>
                    <Input
                      id="edit-region"
                      value={editRegion}
                      onChange={(e) => setEditRegion(e.target.value)}
                      placeholder={t('budget:drawer.regionPlaceholder')}
                    />
                  </div>

                  <div>
                    <Label htmlFor="edit-org-unit">{t('budget:drawer.orgUnit')}</Label>
                    <Select value={editOrgUnitId} onValueChange={setEditOrgUnitId}>
                      <SelectTrigger id="edit-org-unit">
                        <SelectValue placeholder={t('budget:drawer.selectOrgUnit')} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">{t('budget:drawer.none')}</SelectItem>
                        {orgUnits.map((unit) => (
                          <SelectItem key={unit.id} value={unit.id}>
                            {unit.unit_name} ({unit.unit_type})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="edit-notes">{t('budget:drawer.notes')}</Label>
                    <Textarea
                      id="edit-notes"
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      placeholder={t('budget:drawer.notesPlaceholder')}
                      rows={3}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium">{t('budget:drawer.budgetStatus')}</h3>
                  <Button size="sm" variant="ghost" onClick={handleEditStart}>
                    <Pencil className="h-3 w-3 mr-1" />
                    {t('budget:drawer.edit')}
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-lg border p-3">
                    <p className="text-xs text-muted-foreground">{t('budget:drawer.assigned')}</p>
                    <p className="text-2xl font-bold">{formatCurrency(allocated)}</p>
                  </div>
                  <div className="rounded-lg border p-3">
                    <p className="text-xs text-muted-foreground">{t('budget:drawer.reserved')}</p>
                    <p className="text-2xl font-bold">{formatCurrency(reserved)}</p>
                  </div>
                  <div className="rounded-lg border p-3">
                    <p className="text-xs text-muted-foreground">{t('budget:drawer.consumed')}</p>
                    <p className="text-2xl font-bold">{formatCurrency(consumed)}</p>
                  </div>
                  <div className="rounded-lg border p-3">
                    <p className="text-xs text-muted-foreground">{t('budget:drawer.available')}</p>
                    <p className="text-2xl font-bold">{formatCurrency(available)}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Utilization */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium">{t('budget:drawer.utilization')}</h3>
                <span className={`text-sm font-semibold ${getUtilizationColor()}`}>
                  {utilizationPct.toFixed(1)}%
                </span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    utilizationPct >= 100 ? 'bg-destructive' :
                    utilizationPct >= 90 ? 'bg-orange-500' :
                    utilizationPct >= 80 ? 'bg-yellow-500' :
                    'bg-green-500'
                  }`}
                  style={{ width: `${Math.min(utilizationPct, 100)}%` }}
                />
              </div>
              {utilizationPct >= 90 && (
                <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                  <AlertCircle className="h-3 w-3" />
                  {t('budget:drawer.budgetNearlyExhausted')}
                </div>
              )}
            </div>

            {/* Allocation Details - removed old fields */}
            <Separator />

            <Separator />

            {/* Actions */}
            <div className="space-y-2">
              <h3 className="text-sm font-medium mb-3">{t('budget:drawer.actions')}</h3>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowTransferDialog(true)}
                  disabled={available <= 0}
                >
                  <ArrowRightLeft className="h-4 w-4 mr-2" />
                  {t('budget:drawer.transfer')}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowAdjustmentDialog(true)}
                >
                  <TrendingUp className="h-4 w-4 mr-2" />
                  {t('budget:drawer.adjust')}
                </Button>
              </div>
            </div>

            <Separator />

            {/* Commitments List */}
            <BudgetCommitmentsList
              commitments={commitments}
              isLoading={commitmentsLoading}
            />
          </div>
        </SheetContent>
      </Sheet>

      {/* Transfer Dialog */}
      {allocation && (
        <BudgetTransferDialog
          open={showTransferDialog}
          onOpenChange={setShowTransferDialog}
          sourceAllocation={allocation}
          availableAllocations={availableAllocations}
          onSuccess={() => {
            onUpdate?.();
            setShowTransferDialog(false);
          }}
        />
      )}

      {/* Adjustment Dialog */}
      {allocation && (
        <BudgetAdjustmentDialog
          open={showAdjustmentDialog}
          onOpenChange={setShowAdjustmentDialog}
          allocation={allocation}
          onSuccess={() => {
            onUpdate?.();
            setShowAdjustmentDialog(false);
          }}
        />
      )}
    </>
  );
}