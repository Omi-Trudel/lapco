import { useState } from "react";
import { GitCompare, Download, TrendingUp, TrendingDown, AlertTriangle, Check, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useInvoiceComparison, useInvoiceDeltaReport } from "@/hooks/useInvoiceComparison";
import { InvoiceComparisonService } from "@/services/invoice/InvoiceComparisonService";
import { InvoiceService } from "@/services/invoiceService";
import { useRejectionReasons, useReviewLineItem, useUpdateInvoiceStatus } from "@/hooks/useInvoices";
import { toast } from "sonner";
import { format } from "date-fns";

interface InvoiceComparisonDialogProps {
  invoiceId: string | null;
  invoiceNumber?: string;
  currentVersion?: number;
  previousVersion?: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InvoiceComparisonDialog({
  invoiceId,
  invoiceNumber,
  currentVersion,
  previousVersion,
  open,
  onOpenChange,
}: InvoiceComparisonDialogProps) {
  const [reviewingItemId, setReviewingItemId] = useState<string | null>(null);
  const [reviewAction, setReviewAction] = useState<'approve' | 'reject' | null>(null);
  const [selectedRejectionReason, setSelectedRejectionReason] = useState("");
  const [reviewComments, setReviewComments] = useState("");
  const [showFinalizeDialog, setShowFinalizeDialog] = useState(false);

  const { data: comparison, isLoading: comparisonLoading, refetch: refetchComparison } = useInvoiceComparison(
    invoiceId,
    currentVersion,
    previousVersion
  );

  const { data: deltaReport, isLoading: reportLoading } = useInvoiceDeltaReport(
    invoiceId,
    currentVersion,
    previousVersion
  );

  const { data: rejectionReasons } = useRejectionReasons();
  const reviewLineItem = useReviewLineItem();
  const updateInvoiceStatus = useUpdateInvoiceStatus();

  const handleExportCSV = () => {
    if (!comparison) return;
    
    const csv = InvoiceComparisonService.exportComparisonAsCSV(comparison);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-comparison-${comparison.invoiceNumber}-v${comparison.previousVersion}-v${comparison.currentVersion}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Comparison exported to CSV');
  };

  const handleApproveInComparison = async (lineItemId: string) => {
    setReviewingItemId(lineItemId);
    setReviewAction('approve');
    
    try {
      await reviewLineItem.mutateAsync({
        lineItemId,
        action: 'approve',
        comments: `Approved in comparison view (v${comparison?.previousVersion} → v${comparison?.currentVersion})`,
      });
      
      toast.success('Line item approved');
      refetchComparison();
    } catch (error) {
      toast.error('Failed to approve line item');
    } finally {
      setReviewingItemId(null);
      setReviewAction(null);
    }
  };

  const handleRejectInComparison = (lineItemId: string) => {
    setReviewingItemId(lineItemId);
    setReviewAction('reject');
  };

  const handleConfirmReject = async () => {
    if (!reviewingItemId || !selectedRejectionReason) {
      toast.error('Please select a rejection reason');
      return;
    }

    try {
      await reviewLineItem.mutateAsync({
        lineItemId: reviewingItemId,
        action: 'reject',
        rejectionReason: selectedRejectionReason,
        comments: reviewComments,
      });

      toast.success('Line item rejected');
      refetchComparison();
      
      // Reset state
      setReviewingItemId(null);
      setReviewAction(null);
      setSelectedRejectionReason("");
      setReviewComments("");
    } catch (error) {
      toast.error('Failed to reject line item');
    }
  };

  const handleFinalizeReview = async () => {
    if (!invoiceId || !comparison) return;

    try {
      // Get all line items from current version
      const { data: invoiceDetails } = await InvoiceService.getInvoiceById(invoiceId);
      
      if (!invoiceDetails) {
        toast.error('Could not load invoice details');
        return;
      }

      const lineItems = invoiceDetails.line_items || [];
      const pendingCount = lineItems.filter(item => item.status === 'pending').length;
      const rejectedCount = lineItems.filter(item => item.status === 'rejected').length;

      if (pendingCount > 0) {
        toast.error(`Please review all items. ${pendingCount} items still pending.`);
        return;
      }

      if (rejectedCount > 0) {
        // Invoice has rejections - mark as rejected and notify external counsel
        await updateInvoiceStatus.mutateAsync({
          invoiceId,
          status: 'rejected',
          comments: 'Invoice rejected after comparison review',
        });

        toast.info('Invoice rejected. External counsel will be notified to resubmit.');
      } else {
        // All approved
        await updateInvoiceStatus.mutateAsync({
          invoiceId,
          status: 'approved',
          comments: 'All items approved after comparison review',
        });

        toast.success('Invoice approved! Payment process will be initiated (not in MVP).');
      }

      setShowFinalizeDialog(false);
      onOpenChange(false);
    } catch (error) {
      toast.error('Failed to finalize review');
    }
  };

  if (!invoiceId) return null;

  const isLoading = comparisonLoading || reportLoading;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <GitCompare className="h-5 w-5 text-primary" />
            <span>Invoice Comparison</span>
            {invoiceNumber && (
              <span className="text-sm text-muted-foreground font-normal">
                {invoiceNumber}
              </span>
            )}
          </DialogTitle>
          <DialogDescription>
            {comparison && (
              <>
                Comparing version {comparison.previousVersion} with version {comparison.currentVersion}
              </>
            )}
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : comparison && deltaReport ? (
          <ScrollArea className="max-h-[calc(90vh-150px)]">
            <div className="space-y-6 pr-4">
              {/* Review Progress Indicator */}
              {(() => {
                const itemsNeedingReview = deltaReport.sections.added.length + deltaReport.sections.modified.length;
                const reviewedItems = [...deltaReport.sections.added, ...deltaReport.sections.modified].filter(
                  change => change.lineItem.status === 'approved' || change.lineItem.status === 'rejected'
                ).length;
                const progressPercentage = itemsNeedingReview > 0 ? (reviewedItems / itemsNeedingReview) * 100 : 0;

                return (
                  <Card className="border-primary/30 bg-primary/5">
                    <CardContent className="pt-6">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="space-y-1">
                            <p className="text-sm font-medium">Review Progress</p>
                            <p className="text-xs text-muted-foreground">
                              {reviewedItems} of {itemsNeedingReview} items reviewed
                            </p>
                          </div>
                          <Badge variant={reviewedItems === itemsNeedingReview ? "default" : "secondary"}>
                            {reviewedItems === itemsNeedingReview ? "Complete" : "In Progress"}
                          </Badge>
                        </div>
                        <div className="w-full bg-secondary rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full transition-all duration-300"
                            style={{ width: `${progressPercentage}%` }}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })()}

              {/* Summary Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold text-primary">
                      {comparison.totalChanges}
                    </div>
                    <p className="text-xs text-muted-foreground">Total Changes</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold text-green-600">
                      +{comparison.addedCount}
                    </div>
                    <p className="text-xs text-muted-foreground">Added</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold text-red-600">
                      -{comparison.removedCount}
                    </div>
                    <p className="text-xs text-muted-foreground">Removed</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold text-amber-600">
                      {comparison.modifiedCount}
                    </div>
                    <p className="text-xs text-muted-foreground">Modified</p>
                  </CardContent>
                </Card>
              </div>

              {/* Financial Impact */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {comparison.financialImpact.delta >= 0 ? (
                      <TrendingUp className="h-5 w-5 text-green-600" />
                    ) : (
                      <TrendingDown className="h-5 w-5 text-red-600" />
                    )}
                    Financial Impact
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Previous Total</p>
                      <p className="text-lg font-semibold">
                        €{comparison.financialImpact.previousTotal.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Current Total</p>
                      <p className="text-lg font-semibold">
                        €{comparison.financialImpact.currentTotal.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Delta</p>
                      <p className={`text-lg font-semibold ${
                        comparison.financialImpact.delta >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {comparison.financialImpact.delta >= 0 ? '+' : ''}
                        €{Math.abs(comparison.financialImpact.delta).toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Change %</p>
                      <p className={`text-lg font-semibold ${
                        comparison.financialImpact.deltaPercentage >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {comparison.financialImpact.deltaPercentage >= 0 ? '+' : ''}
                        {comparison.financialImpact.deltaPercentage.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Risk Flags */}
              {deltaReport.details.riskFlags.length > 0 && (
                <Card className="border-amber-200 bg-amber-50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-amber-900">
                      <AlertTriangle className="h-5 w-5" />
                      Risk Flags
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {deltaReport.details.riskFlags.map((flag, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-amber-900">
                          <span className="text-amber-600">•</span>
                          {flag}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* Detailed Changes Tabs */}
              <Tabs defaultValue="rejected-history" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="rejected-history">
                    <span className="flex items-center gap-2">
                      Abgelehnt (v{comparison.previousVersion})
                      {(comparison.rejectedItemsFromPreviousVersion?.length || 0) > 0 && (
                        <Badge variant="destructive" className="ml-1 text-xs">
                          {comparison.rejectedItemsFromPreviousVersion?.length || 0}
                        </Badge>
                      )}
                    </span>
                  </TabsTrigger>
                  <TabsTrigger value="modified">
                    Geändert ({comparison.modifiedCount})
                  </TabsTrigger>
                  <TabsTrigger value="added">
                    Hinzugefügt ({comparison.addedCount})
                  </TabsTrigger>
                  <TabsTrigger value="removed">
                    Entfernt ({comparison.removedCount})
                  </TabsTrigger>
                </TabsList>

                {/* NEW: Rejected Items from Previous Version Tab */}
                <TabsContent value="rejected-history" className="space-y-4 mt-4">
                  {(!comparison.rejectedItemsFromPreviousVersion || comparison.rejectedItemsFromPreviousVersion.length === 0) ? (
                    <Card>
                      <CardContent className="pt-6">
                        <p className="text-sm text-muted-foreground text-center">
                          No rejected items in version {comparison.previousVersion}
                        </p>
                      </CardContent>
                    </Card>
                  ) : (
                    (comparison.rejectedItemsFromPreviousVersion || []).map((rejected) => (
                      <Card key={rejected.lineItem.id} className="border-destructive/30">
                        <CardContent className="pt-6 space-y-4">
                          {/* Line Item Header */}
                          <div className="flex justify-between items-start">
                            <div className="space-y-1 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <Badge variant="destructive">
                                  Rejected in v{rejected.version_number}
                                </Badge>
                                {!rejected.stillPresentInCurrentVersion && (
                                  <Badge variant="outline" className="border-amber-500 text-amber-600">
                                    Removed in v{comparison.currentVersion}
                                  </Badge>
                                )}
                              </div>
                              <p className="font-mono text-sm font-medium">
                                {rejected.lineItem.timesheet_code}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {rejected.lineItem.narrative}
                              </p>
                              {rejected.lineItem.lawyer_name && (
                                <p className="text-xs text-muted-foreground">
                                  {rejected.lineItem.lawyer_name} • {rejected.lineItem.seniority_level}
                                </p>
                              )}
                            </div>
                            <div className="text-right ml-4">
                              <p className="font-bold text-lg">
                                €{rejected.lineItem.line_amount.toLocaleString()}
                              </p>
                              {rejected.lineItem.hours_worked && (
                                <p className="text-xs text-muted-foreground">
                                  {rejected.lineItem.hours_worked}h @ €{rejected.lineItem.hourly_rate}/h
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Rejection Details */}
                          <Alert variant="destructive">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertTitle>
                              {rejected.rejectionReason?.reason_label || 'Rejected'}
                            </AlertTitle>
                            <AlertDescription className="space-y-2">
                              {rejected.rejection_comments && (
                                <p className="text-sm mt-2">{rejected.rejection_comments}</p>
                              )}
                              {rejected.reviewer_comments && (
                                <p className="text-xs text-muted-foreground mt-1">
                                  Reviewer: {rejected.reviewer_comments}
                                </p>
                              )}
                              <p className="text-xs text-muted-foreground">
                                Rejected on {format(new Date(rejected.archived_at), 'PPp')}
                              </p>
                            </AlertDescription>
                          </Alert>

                          {/* Action Buttons - Only show if item still exists */}
                          {rejected.stillPresentInCurrentVersion && rejected.currentVersionLineItemId && (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                className="flex-1"
                                onClick={() => handleApproveInComparison(rejected.currentVersionLineItemId!)}
                                disabled={reviewLineItem.isPending}
                              >
                                <Check className="h-4 w-4 mr-2" />
                                Approve Now
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                className="flex-1"
                                onClick={() => handleRejectInComparison(rejected.currentVersionLineItemId!)}
                                disabled={reviewLineItem.isPending}
                              >
                                <X className="h-4 w-4 mr-2" />
                                Reject Again
                              </Button>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))
                  )}
                </TabsContent>

                <TabsContent value="added" className="space-y-4">
                  {deltaReport.sections.added.map((change, idx) => (
                    <Card key={idx} className="border-green-200">
                      <CardContent className="pt-6">
                        <div className="space-y-4">
                          <div className="flex items-start justify-between">
                            <div className="space-y-1 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <Badge variant="default" className="bg-green-600">Added</Badge>
                                {change.lineItem.status === 'approved' && (
                                  <Badge variant="default" className="bg-green-600">
                                    <Check className="h-3 w-3 mr-1" /> Approved
                                  </Badge>
                                )}
                                {change.lineItem.status === 'rejected' && (
                                  <Badge variant="destructive">
                                    <X className="h-3 w-3 mr-1" /> Rejected
                                  </Badge>
                                )}
                                {change.lineItem.status === 'pending' && (
                                  <Badge variant="secondary">Pending Review</Badge>
                                )}
                                <span className="font-medium">{change.lineItem.lawyer_name}</span>
                                <span className="text-sm text-muted-foreground">
                                  {change.lineItem.entry_date}
                                </span>
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {change.lineItem.narrative}
                              </p>
                              <div className="flex gap-4 text-sm">
                                <span>{change.lineItem.hours_worked}h</span>
                                <span>@ €{change.lineItem.hourly_rate}/h</span>
                                <span className="font-semibold">
                                  €{change.lineItem.line_amount}
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          {/* Inline Review Actions */}
                          {change.lineItem.status === 'pending' && (
                            <div className="flex gap-2 pt-4 border-t">
                              <Button
                                size="sm"
                                variant="outline"
                                className="flex-1"
                                onClick={() => handleApproveInComparison(change.lineItem.id)}
                                disabled={reviewLineItem.isPending}
                              >
                                <Check className="h-4 w-4 mr-2" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                className="flex-1"
                                onClick={() => handleRejectInComparison(change.lineItem.id)}
                                disabled={reviewLineItem.isPending}
                              >
                                <X className="h-4 w-4 mr-2" />
                                Reject
                              </Button>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {deltaReport.sections.added.length === 0 && (
                    <p className="text-center text-muted-foreground py-8">
                      No line items added
                    </p>
                  )}
                </TabsContent>

                <TabsContent value="modified" className="space-y-4">
                  {deltaReport.sections.modified.map((change, idx) => (
                    <Card key={idx} className="border-amber-200">
                      <CardContent className="pt-6">
                        <div className="space-y-4">
                          <div className="space-y-3">
                            <div className="flex items-center gap-2 flex-wrap">
                              <Badge variant="default" className="bg-amber-600">Modified</Badge>
                              {change.lineItem.status === 'approved' && (
                                <Badge variant="default" className="bg-green-600">
                                  <Check className="h-3 w-3 mr-1" /> Approved
                                </Badge>
                              )}
                              {change.lineItem.status === 'rejected' && (
                                <Badge variant="destructive">
                                  <X className="h-3 w-3 mr-1" /> Rejected
                                </Badge>
                              )}
                              {change.lineItem.status === 'pending' && (
                                <Badge variant="secondary">Pending Review</Badge>
                              )}
                              <span className="font-medium">{change.lineItem.lawyer_name}</span>
                              <span className="text-sm text-muted-foreground">
                                {change.lineItem.entry_date}
                              </span>
                            </div>
                            {change.changes && change.changes.length > 0 && (
                              <div className="space-y-2 pl-4 border-l-2 border-amber-300">
                                {change.changes.map((fieldChange, fIdx) => (
                                  <div key={fIdx} className="text-sm">
                                    <span className="font-medium">{fieldChange.label}:</span>
                                    <span className="text-muted-foreground ml-2">
                                      {String(fieldChange.oldValue)}
                                    </span>
                                    <span className="mx-2">→</span>
                                    <span className="font-semibold">
                                      {String(fieldChange.newValue)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Inline Review Actions */}
                          {change.lineItem.status === 'pending' && (
                            <div className="flex gap-2 pt-4 border-t">
                              <Button
                                size="sm"
                                variant="outline"
                                className="flex-1"
                                onClick={() => handleApproveInComparison(change.lineItem.id)}
                                disabled={reviewLineItem.isPending}
                              >
                                <Check className="h-4 w-4 mr-2" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                className="flex-1"
                                onClick={() => handleRejectInComparison(change.lineItem.id)}
                                disabled={reviewLineItem.isPending}
                              >
                                <X className="h-4 w-4 mr-2" />
                                Reject
                              </Button>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {deltaReport.sections.modified.length === 0 && (
                    <p className="text-center text-muted-foreground py-8">
                      No line items modified
                    </p>
                  )}
                </TabsContent>

                <TabsContent value="removed" className="space-y-4">
                  {deltaReport.sections.removed.map((change, idx) => (
                    <Card key={idx} className="border-red-200">
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                          <div className="space-y-1 flex-1 opacity-75">
                            <div className="flex items-center gap-2">
                              <Badge variant="default" className="bg-red-600">Removed</Badge>
                              <span className="font-medium">{change.lineItem.lawyer_name}</span>
                              <span className="text-sm text-muted-foreground">
                                {change.lineItem.entry_date}
                              </span>
                            </div>
                            <p className="text-sm text-muted-foreground line-through">
                              {change.lineItem.narrative}
                            </p>
                            <div className="flex gap-4 text-sm">
                              <span>{change.lineItem.hours_worked}h</span>
                              <span>@ €{change.lineItem.hourly_rate}/h</span>
                              <span className="font-semibold">
                                €{change.lineItem.line_amount}
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {deltaReport.sections.removed.length === 0 && (
                    <p className="text-center text-muted-foreground py-8">
                      No line items removed
                    </p>
                  )}
                </TabsContent>
              </Tabs>

              {/* Footer Actions */}
              <Separator className="mt-6" />
              <div className="flex gap-2 justify-end pt-4">
                <Button variant="outline" onClick={() => onOpenChange(false)}>
                  Close
                </Button>
                <Button variant="outline" onClick={handleExportCSV}>
                  <Download className="h-4 w-4 mr-2" />
                  Export to CSV
                </Button>
                <Button onClick={() => setShowFinalizeDialog(true)}>
                  Finalize Review & Apply Decisions
                </Button>
              </div>
            </div>
          </ScrollArea>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            No comparison data available
          </div>
        )}
      </DialogContent>

      {/* Rejection Dialog */}
      <AlertDialog open={reviewAction === 'reject'} onOpenChange={(open) => {
        if (!open) {
          setReviewingItemId(null);
          setReviewAction(null);
          setSelectedRejectionReason("");
          setReviewComments("");
        }
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reject Line Item in Current Version</AlertDialogTitle>
            <AlertDialogDescription>
              This will reject the line item in version {comparison?.currentVersion}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Rejection Reason</label>
              <Select value={selectedRejectionReason} onValueChange={setSelectedRejectionReason}>
                <SelectTrigger>
                  <SelectValue placeholder="Select rejection reason" />
                </SelectTrigger>
                <SelectContent>
                  {rejectionReasons?.map((reason) => (
                    <SelectItem key={reason.id} value={reason.reason_code}>
                      {reason.reason_label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium">Comments (optional)</label>
              <Textarea
                placeholder="Add additional comments..."
                value={reviewComments}
                onChange={(e) => setReviewComments(e.target.value)}
                rows={3}
              />
            </div>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmReject} disabled={!selectedRejectionReason}>
              Reject Line Item
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Finalize Review Confirmation Dialog */}
      <AlertDialog open={showFinalizeDialog} onOpenChange={setShowFinalizeDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Finalize Invoice Review</AlertDialogTitle>
            <AlertDialogDescription>
              This will finalize the invoice review and apply all decisions to version {comparison?.currentVersion}.
              <br /><br />
              • If any items are rejected, the entire invoice will be marked as rejected and external counsel will be notified.
              <br />
              • If all items are approved, the invoice will be marked as approved and the payment process will be initiated (not in MVP).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleFinalizeReview}>
              Finalize Review
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
}
