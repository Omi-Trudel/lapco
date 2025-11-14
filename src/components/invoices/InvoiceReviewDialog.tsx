import { useState, useEffect } from "react";
import { format } from "date-fns";
import { X, CheckCircle2, XCircle, AlertCircle, Link2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { InvoiceStatusBadge } from "./InvoiceStatusBadge";
import { LineItemReviewRow } from "./LineItemReviewRow";
import { useInvoiceById, useRejectionReasons, useReviewLineItem, useUpdateInvoiceStatus } from "@/hooks/useInvoices";
import { useInvoiceAnalysis } from "@/hooks/useInvoiceAnalysis";
import type { InvoiceWithDetails } from "@/types/invoice";
import { useAllocateInvoice, useAllocationStatus } from "@/hooks/useInvoiceAllocation";

interface InvoiceReviewDialogProps {
  invoice: InvoiceWithDetails | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InvoiceReviewDialog({
  invoice: initialInvoice,
  open,
  onOpenChange,
}: InvoiceReviewDialogProps) {
  const { data: invoice } = useInvoiceById(initialInvoice?.id);
  const { data: rejectionReasons = [] } = useRejectionReasons();
  const { data: analysisData = [] } = useInvoiceAnalysis(initialInvoice?.id);
  const reviewLineItem = useReviewLineItem();
  const updateInvoiceStatus = useUpdateInvoiceStatus();
  const allocateInvoiceMutation = useAllocateInvoice();
  const { data: allocationStatus } = useAllocationStatus(initialInvoice?.id);

  const currentInvoice = invoice || initialInvoice;

  // Map analysis data to line items
  const analysisMap = new Map(
    analysisData.map((analysis: any) => [analysis.line_item_id, analysis])
  );

  const handleReviewLineItem = async (
    lineItemId: string,
    action: "approve" | "reject",
    rejectionReason?: string,
    comments?: string
  ) => {
    await reviewLineItem.mutateAsync({
      lineItemId,
      action,
      rejectionReason,
      comments,
    });
  };

  const handleAllocateToWorkPackages = async () => {
    if (!currentInvoice?.id) return;
    
    await allocateInvoiceMutation.mutateAsync(currentInvoice.id);
  };

  const handleFinalizeReview = async () => {
    if (!currentInvoice) return;

    const lineItems = currentInvoice.line_items || [];
    const approvedCount = lineItems.filter((item) => item.status === "approved").length;
    const rejectedCount = lineItems.filter((item) => item.status === "rejected").length;
    const pendingCount = lineItems.filter((item) => item.status === "pending").length;

    if (pendingCount > 0) {
      alert("Please review all line items before finalizing.");
      return;
    }

    // If ANY line item is rejected, entire invoice is rejected
    const status = rejectedCount > 0 ? "rejected" : "approved";

    await updateInvoiceStatus.mutateAsync({
      invoiceId: currentInvoice.id,
      status,
      rejectionReason: rejectedCount > 0 ? "One or more line items rejected" : undefined,
      comments: rejectedCount > 0 
        ? `${rejectedCount} line item(s) rejected. Please review and resubmit with corrections.`
        : undefined,
    });

    // Trigger email notification for rejections
    if (rejectedCount > 0 && currentInvoice.submitted_by) {
      try {
        // Call edge function to send rejection email
        await fetch("https://xzwxcctxbwrqcrmwntja.supabase.co/functions/v1/send-invoice-rejection-email", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh6d3hjY3R4YndycWNybXdudGphIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU3NjM4MzQsImV4cCI6MjA3MTMzOTgzNH0.loF13y6C0Eg7Iq_xFAvaKmctdYiIRKj4S4aSndm68sI`,
          },
          body: JSON.stringify({
            invoiceId: currentInvoice.id,
            externalUserId: currentInvoice.submitted_by,
          }),
        });
      } catch (emailError) {
        console.error("Failed to send rejection email:", emailError);
        // Don't fail the whole operation if email fails
      }
    }

    onOpenChange(false);
  };

  if (!currentInvoice) return null;

  const lineItems = currentInvoice.line_items || [];
  const approvedCount = lineItems.filter((item) => item.status === "approved").length;
  const rejectedCount = lineItems.filter((item) => item.status === "rejected").length;
  const pendingCount = lineItems.filter((item) => item.status === "pending").length;

  const isReviewed = currentInvoice.status !== "pending_review";
  const canFinalize = pendingCount === 0 && !isReviewed;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span>Invoice Review</span>
              <InvoiceStatusBadge status={currentInvoice.status} />
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Invoice Header */}
          <div className="bg-muted/50 rounded-lg p-4 grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Invoice Number</p>
              <p className="font-medium">{currentInvoice.invoice_number}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Date</p>
              <p className="font-medium">
                {format(new Date(currentInvoice.invoice_date), "dd MMM yyyy")}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Mandate</p>
              <p className="font-medium">{currentInvoice.mandate?.title || "—"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Anbieter</p>
              <p className="font-medium">{currentInvoice.anbieter?.name || "—"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Total Amount</p>
              <p className="font-medium text-lg">
                {currentInvoice.currency} {currentInvoice.total_amount.toLocaleString("de-DE", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Line Items</p>
              <p className="font-medium">
                {lineItems.length} items
                {!isReviewed && (
                  <span className="ml-2 text-xs">
                    ({approvedCount}✓ {rejectedCount}✗ {pendingCount}⏳)
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Review Status Alert */}
          {!isReviewed && rejectedCount > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Warning:</strong> Rejecting any line item will result in the
                entire invoice being rejected. The external counsel will need to
                resubmit with corrections.
              </AlertDescription>
            </Alert>
          )}

          {isReviewed && (
            <Alert className={currentInvoice.status === "approved" ? "border-green-500" : "border-red-500"}>
              {currentInvoice.status === "approved" ? (
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              ) : (
                <XCircle className="h-4 w-4 text-red-600" />
              )}
              <AlertDescription>
                <strong>
                  Invoice {currentInvoice.status === "approved" ? "Approved" : "Rejected"}
                </strong>
                {currentInvoice.reviewed_at && (
                  <span className="block text-sm mt-1">
                    Reviewed on {format(new Date(currentInvoice.reviewed_at), "dd MMM yyyy HH:mm")}
                  </span>
                )}
                {currentInvoice.reviewer_comments && (
                  <p className="mt-2 text-sm">{currentInvoice.reviewer_comments}</p>
                )}
              </AlertDescription>
            </Alert>
          )}

          {/* Allocation Status - Show for approved invoices */}
          {currentInvoice.status === 'approved' && allocationStatus && (
            <Alert className={allocationStatus.isAllocated ? "border-success bg-success/10" : "border-warning bg-warning/10"}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {allocationStatus.isAllocated ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-success" />
                      <AlertTitle className="mb-0">Allocated to Work Packages</AlertTitle>
                    </>
                  ) : (
                    <>
                      <Link2 className="h-4 w-4 text-warning" />
                      <AlertTitle className="mb-0">Not Yet Allocated</AlertTitle>
                    </>
                  )}
                </div>
                {!allocationStatus.isAllocated && (
                  <Button
                    size="sm"
                    onClick={handleAllocateToWorkPackages}
                    disabled={allocateInvoiceMutation.isPending}
                  >
                    {allocateInvoiceMutation.isPending ? "Allocating..." : "Allocate to Work Packages"}
                  </Button>
                )}
              </div>
              {allocationStatus.isAllocated && (
                <AlertDescription className="mt-2">
                  {allocationStatus.allocatedCount} line items allocated totaling €{allocationStatus.totalAmount.toLocaleString('de-DE', { minimumFractionDigits: 2 })}
                  {allocationStatus.allocatedAt && ` on ${format(new Date(allocationStatus.allocatedAt), "dd MMM yyyy")}`}
                </AlertDescription>
              )}
            </Alert>
          )}

          {/* Line Items */}
          <div>
            <h3 className="text-sm font-medium mb-3">Line Items Review</h3>
            <ScrollArea className="h-[400px] pr-4">
              <div className="space-y-3">
                {lineItems.map((lineItem) => (
                  <LineItemReviewRow
                    key={lineItem.id}
                    lineItem={{
                      ...lineItem,
                      analysis: analysisMap.get(lineItem.id)
                    }}
                    rejectionReasons={rejectionReasons}
                    onReview={handleReviewLineItem}
                    disabled={isReviewed}
                  />
                ))}
              </div>
            </ScrollArea>
          </div>

          {/* Finalize Actions */}
          {!isReviewed && (
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleFinalizeReview}
                disabled={!canFinalize || updateInvoiceStatus.isPending}
              >
                {updateInvoiceStatus.isPending
                  ? "Finalizing..."
                  : rejectedCount > 0
                  ? "Reject Invoice"
                  : "Approve Invoice"}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
