import { useState } from 'react';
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
import { useBudgetApprovals } from '@/hooks/useBudgetApprovals';
import { useOrganization } from '@/providers/OrganizationProvider';

export function BudgetApprovalQueue() {
  const { activeOrgId } = useOrganization();
  const { pendingApprovals, isLoading, approve, reject, isApproving, isRejecting } = useBudgetApprovals(activeOrgId || undefined);
  const [selectedAdjustment, setSelectedAdjustment] = useState<any>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectDialog, setShowRejectDialog] = useState(false);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Genehmigungswarteschlange</CardTitle>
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
      increase: 'Erhöhung',
      decrease: 'Verringerung',
      transfer: 'Transfer'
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
                Genehmigungswarteschlange
              </CardTitle>
              <CardDescription>
                Budgetanpassungen, die Ihre Genehmigung benötigen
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
              <p>Keine ausstehenden Genehmigungen</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Typ</TableHead>
                  <TableHead>Budget</TableHead>
                  <TableHead className="text-right">Betrag</TableHead>
                  <TableHead>Begründung</TableHead>
                  <TableHead>Beantragt am</TableHead>
                  <TableHead className="text-right">Aktionen</TableHead>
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
                      {format(new Date(adjustment.created_at), 'dd.MM.yyyy HH:mm')}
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
                          Genehmigen
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleReject(adjustment)}
                          disabled={isApproving || isRejecting}
                        >
                          <XCircle className="h-4 w-4 mr-1" />
                          Ablehnen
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
            <DialogTitle>Budgetanpassung ablehnen</DialogTitle>
            <DialogDescription>
              Bitte geben Sie einen Grund für die Ablehnung an.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="rejectReason">Ablehnungsgrund</Label>
              <Textarea
                id="rejectReason"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Begründung für die Ablehnung..."
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>
              Abbrechen
            </Button>
            <Button
              variant="destructive"
              onClick={confirmReject}
              disabled={!rejectReason.trim()}
            >
              Ablehnen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
