import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { CheckCircle, XCircle, Clock, ArrowRight } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { format } from 'date-fns';
import { de, enGB } from 'date-fns/locale';
import { useBudgetApprovals } from '@/hooks/useBudgetApprovals';
import { useOrganization } from '@/providers/OrganizationProvider';

export function BudgetApprovalQueue() {
  const { t, i18n } = useTranslation(['budget', 'common']);
  const { activeOrgId } = useOrganization();
  const { pendingApprovals, isLoading, approve, reject, isApproving, isRejecting } = useBudgetApprovals(activeOrgId || undefined);
  const [selectedAdjustment, setSelectedAdjustment] = useState<any>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectDialog, setShowRejectDialog] = useState(false);

  const dateLocale = i18n.language === 'de' ? de : enGB;

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t('budget:approvalQueue.title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-2">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-muted rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const handleApprove = (adjustment: any) => {
    approve(adjustment.id);
  };

  const handleReject = (adjustment: any) => {
    setSelectedAdjustment(adjustment);
    setShowRejectDialog(true);
  };

  const confirmReject = () => {
    if (selectedAdjustment && rejectReason.trim()) {
      reject({ adjustmentId: selectedAdjustment.id, reason: rejectReason });
      setShowRejectDialog(false);
      setRejectReason('');
      setSelectedAdjustment(null);
    }
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      increase: t('budget:approvalQueue.increase'),
      decrease: t('budget:approvalQueue.decrease'),
      transfer: t('budget:approvalQueue.transfer')
    };
    return labels[type] || type;
  };

  const getTypeBadgeColor = (type: string) => {
    if (type === 'increase') return 'default';
    if (type === 'decrease') return 'destructive';
    return 'secondary';
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                {t('budget:approvalQueue.title')}
              </CardTitle>
              <CardDescription>
                {t('budget:approvalQueue.description')}
              </CardDescription>
            </div>
            <Badge variant="secondary" className="text-lg">
              {pendingApprovals.length}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {pendingApprovals.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500" />
              <p>{t('budget:approvalQueue.noPending')}</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('budget:approvalQueue.type')}</TableHead>
                  <TableHead>{t('budget:approvalQueue.budget')}</TableHead>
                  <TableHead className="text-right">{t('budget:approvalQueue.amount')}</TableHead>
                  <TableHead>{t('budget:approvalQueue.reason')}</TableHead>
                  <TableHead>{t('budget:approvalQueue.requestedAt')}</TableHead>
                  <TableHead className="text-right">{t('budget:approvalQueue.actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendingApprovals.map((adjustment) => (
                  <TableRow key={adjustment.id}>
                    <TableCell>
                      <Badge variant={getTypeBadgeColor(adjustment.adjustment_type)}>
                        {getTypeLabel(adjustment.adjustment_type)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{adjustment.budget_allocation?.allocation_key}</p>
                        {adjustment.adjustment_type === 'transfer' && adjustment.transfer_to && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <ArrowRight className="h-3 w-3" />
                            {adjustment.transfer_to.allocation_key}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(adjustment.amount)}
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {adjustment.reason}
                    </TableCell>
                    <TableCell>
                      {format(new Date(adjustment.created_at), 'dd.MM.yyyy HH:mm', { locale: dateLocale })}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => handleApprove(adjustment)}
                          disabled={isApproving || isRejecting}
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          {t('budget:approvalQueue.approve')}
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleReject(adjustment)}
                          disabled={isApproving || isRejecting}
                        >
                          <XCircle className="h-4 w-4 mr-1" />
                          {t('budget:approvalQueue.reject')}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('budget:approvalQueue.rejectDialog.title')}</DialogTitle>
            <DialogDescription>
              {t('budget:approvalQueue.rejectDialog.description')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="rejectReason">{t('budget:approvalQueue.rejectDialog.reasonLabel')}</Label>
              <Textarea
                id="rejectReason"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder={t('budget:approvalQueue.rejectDialog.reasonPlaceholder')}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>
              {t('common:cancel')}
            </Button>
            <Button
              variant="destructive"
              onClick={confirmReject}
              disabled={!rejectReason.trim()}
            >
              {t('budget:approvalQueue.reject')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}