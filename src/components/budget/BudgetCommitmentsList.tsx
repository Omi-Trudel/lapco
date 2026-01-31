import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency } from '@/lib/utils';
import { format } from 'date-fns';
import { de, enGB } from 'date-fns/locale';
import type { BudgetCommitment } from '@/types/budget';

interface BudgetCommitmentsListProps {
  commitments: BudgetCommitment[];
  isLoading?: boolean;
}

export function BudgetCommitmentsList({ commitments, isLoading }: BudgetCommitmentsListProps) {
  const { t, i18n } = useTranslation(['budget']);
  const dateLocale = i18n.language === 'de' ? de : enGB;

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t('budget:commitmentsList.title')}</CardTitle>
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
          <CardTitle>{t('budget:commitmentsList.title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{t('budget:commitmentsList.noCommitments')}</p>
        </CardContent>
      </Card>
    );
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active': return t('budget:commitmentsList.statusActive');
      case 'completed': return t('budget:commitmentsList.statusCompleted');
      default: return t('budget:commitmentsList.statusCancelled');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('budget:commitmentsList.titleWithCount', { count: commitments.length })}</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('budget:commitmentsList.mandate')}</TableHead>
              <TableHead className="text-right">{t('budget:commitmentsList.tbv')}</TableHead>
              <TableHead className="text-right">{t('budget:commitmentsList.consumed')}</TableHead>
              <TableHead className="text-right">{t('budget:commitmentsList.remaining')}</TableHead>
              <TableHead className="text-right">{t('budget:commitmentsList.utilization')}</TableHead>
              <TableHead>{t('budget:commitmentsList.date')}</TableHead>
              <TableHead>{t('budget:commitmentsList.status')}</TableHead>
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
                    {commitment.mandate_title || `${t('budget:commitmentsList.mandate')} ${commitment.mandate_id.slice(0, 8)}`}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(total)}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(consumed)}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(remaining)}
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
                    {format(new Date(commitment.commitment_date), 'dd.MM.yyyy', { locale: dateLocale })}
                  </TableCell>
                  <TableCell>
                    <Badge variant={
                      commitment.status === 'active' ? 'default' :
                      commitment.status === 'completed' ? 'secondary' :
                      'outline'
                    }>
                      {getStatusLabel(commitment.status)}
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