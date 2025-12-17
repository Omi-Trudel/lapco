import { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Eye, TrendingUp } from 'lucide-react';
import { formatGermanNumber } from '@/domain/shared/currency.formatters';
import { BudgetAllocationDrawer } from './BudgetAllocationDrawer';
import type { BudgetAllocation } from '@/types/budget';
import { useMatterTypes } from '@/hooks/useMatterTypes';

interface BudgetAllocationTableProps {
  allocations: BudgetAllocation[];
  onUpdate?: () => void;
}

export function BudgetAllocationTable({ allocations, onUpdate }: BudgetAllocationTableProps) {
  const [selectedAllocation, setSelectedAllocation] = useState<BudgetAllocation | null>(null);
  const { data: matterTypes } = useMatterTypes();

  const getUtilizationColor = (pct: number): 'default' | 'destructive' | 'secondary' => {
    if (pct >= 90) return 'destructive';
    if (pct >= 75) return 'secondary';
    return 'default';
  };

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Mandatstyp</TableHead>
              <TableHead>Region</TableHead>
              <TableHead>Org-Einheit</TableHead>
              <TableHead className="text-right">Allokiert</TableHead>
              <TableHead className="text-right">Reserviert</TableHead>
              <TableHead className="text-right">Verbraucht</TableHead>
              <TableHead className="text-right">Verfügbar</TableHead>
              <TableHead>Auslastung</TableHead>
              <TableHead className="text-right">Aktionen</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {allocations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center text-muted-foreground">
                  Keine Budgetallokationen vorhanden
                </TableCell>
              </TableRow>
            ) : (
              allocations.map((allocation) => {
                const available = allocation.allocated_amount - allocation.reserved_amount - allocation.consumed_amount;
                const utilization = ((allocation.reserved_amount + allocation.consumed_amount) / allocation.allocated_amount) * 100;
                const matterType = matterTypes?.find(mt => mt.matter_type === allocation.matter_type);
                const orgUnit = (allocation as any).organizational_units;

                return (
                  <TableRow key={allocation.id}>
                    <TableCell>
                      <Badge variant="outline">{matterType?.matter_name || allocation.matter_type}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {allocation.region || '-'}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {orgUnit?.unit_name || '-'}
                    </TableCell>
                    <TableCell className="text-right">€{formatGermanNumber(allocation.allocated_amount)}</TableCell>
                    <TableCell className="text-right">€{formatGermanNumber(allocation.reserved_amount)}</TableCell>
                    <TableCell className="text-right">€{formatGermanNumber(allocation.consumed_amount)}</TableCell>
                    <TableCell className="text-right font-medium">€{formatGermanNumber(available)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge variant={getUtilizationColor(utilization)}>
                          {utilization.toFixed(0)}%
                        </Badge>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedAllocation(allocation)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <BudgetAllocationDrawer
        open={!!selectedAllocation}
        onOpenChange={(open) => !open && setSelectedAllocation(null)}
        allocation={selectedAllocation}
        availableAllocations={allocations.filter(a => a.id !== selectedAllocation?.id)}
        onUpdate={onUpdate}
      />
    </>
  );
}
