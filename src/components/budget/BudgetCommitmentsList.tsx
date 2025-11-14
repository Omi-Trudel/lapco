import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatGermanCurrency } from '@/utils/currencyUtils';
import { format } from 'date-fns';
import type { BudgetCommitment } from '@/types/budget';

interface BudgetCommitmentsListProps {
  commitments: BudgetCommitment[];
  isLoading?: boolean;
}

export function BudgetCommitmentsList({ commitments, isLoading }: BudgetCommitmentsListProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Aktive Mandate</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-2">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-12 bg-muted rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (commitments.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Aktive Mandate</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Keine aktiven Mandate vorhanden</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Aktive Mandate ({commitments.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Mandat</TableHead>
              <TableHead className="text-right">TBV</TableHead>
              <TableHead className="text-right">Verbraucht</TableHead>
              <TableHead className="text-right">Verbleibend</TableHead>
              <TableHead className="text-right">Auslastung</TableHead>
              <TableHead>Datum</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {commitments.map((commitment) => {
              const consumed = commitment.consumed_amount || 0;
              const total = commitment.commitment_amount;
              const remaining = total - consumed;
              const utilizationPct = total > 0 ? (consumed / total) * 100 : 0;

              return (
                <TableRow key={commitment.id}>
                  <TableCell className="font-medium">
                    {commitment.mandate_title || `Mandat ${commitment.mandate_id.slice(0, 8)}`}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatGermanCurrency(total)}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatGermanCurrency(consumed)}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatGermanCurrency(remaining)}
                  </TableCell>
                  <TableCell className="text-right">
                    <span className={
                      utilizationPct >= 90 ? 'text-destructive font-semibold' :
                      utilizationPct >= 80 ? 'text-orange-600 font-semibold' :
                      'text-foreground'
                    }>
                      {utilizationPct.toFixed(0)}%
                    </span>
                  </TableCell>
                  <TableCell>
                    {format(new Date(commitment.commitment_date), 'dd.MM.yyyy')}
                  </TableCell>
                  <TableCell>
                    <Badge variant={
                      commitment.status === 'active' ? 'default' :
                      commitment.status === 'completed' ? 'secondary' :
                      'outline'
                    }>
                      {commitment.status === 'active' ? 'Aktiv' :
                       commitment.status === 'completed' ? 'Abgeschlossen' :
                       'Storniert'}
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
