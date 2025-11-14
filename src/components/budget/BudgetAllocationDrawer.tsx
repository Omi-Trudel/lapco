import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { formatGermanCurrency } from '@/utils/currencyUtils';
import { useBudgetCommitments } from '@/hooks/useBudgetCommitments';
import { BudgetCommitmentsList } from './BudgetCommitmentsList';
import { BudgetTransferDialog } from './BudgetTransferDialog';
import { BudgetAdjustmentDialog } from './BudgetAdjustmentDialog';
import { useState } from 'react';
import type { BudgetAllocation } from '@/types/budget';
import { ArrowRightLeft, TrendingUp, AlertCircle } from 'lucide-react';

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
  const [showTransferDialog, setShowTransferDialog] = useState(false);
  const [showAdjustmentDialog, setShowAdjustmentDialog] = useState(false);
  
  const { data: commitments = [], isLoading: commitmentsLoading } = useBudgetCommitments(
    allocation?.id
  );

  if (!allocation) return null;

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
            <SheetTitle>{allocation.allocation_key}</SheetTitle>
          </SheetHeader>

          <div className="space-y-6 py-6">
            {/* Status Overview */}
            <div>
              <h3 className="text-sm font-medium mb-3">Budget Status</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">Zugewiesen</p>
                  <p className="text-2xl font-bold">{formatGermanCurrency(allocated)}</p>
                </div>
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">Reserviert</p>
                  <p className="text-2xl font-bold">{formatGermanCurrency(reserved)}</p>
                </div>
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">Verbraucht</p>
                  <p className="text-2xl font-bold">{formatGermanCurrency(consumed)}</p>
                </div>
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">Verfügbar</p>
                  <p className="text-2xl font-bold">{formatGermanCurrency(available)}</p>
                </div>
              </div>
            </div>

            {/* Utilization */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium">Auslastung</h3>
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
                  Budget fast ausgeschöpft
                </div>
              )}
            </div>

            <Separator />

            {/* Allocation Info */}
            <div>
              <h3 className="text-sm font-medium mb-3">Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Typ</span>
                  <Badge variant="outline">{allocation.allocation_type}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Schlüssel</span>
                  <span className="font-medium">{allocation.allocation_key}</span>
                </div>
                {allocation.notes && (
                  <div>
                    <span className="text-muted-foreground">Notizen</span>
                    <p className="mt-1 text-xs">{allocation.notes}</p>
                  </div>
                )}
              </div>
            </div>

            <Separator />

            {/* Actions */}
            <div className="space-y-2">
              <h3 className="text-sm font-medium mb-3">Aktionen</h3>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowTransferDialog(true)}
                  disabled={available <= 0}
                >
                  <ArrowRightLeft className="h-4 w-4 mr-2" />
                  Transfer
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowAdjustmentDialog(true)}
                >
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Anpassen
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
