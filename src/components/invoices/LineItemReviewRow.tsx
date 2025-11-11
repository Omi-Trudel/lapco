import { useState } from "react";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { InvoiceStatusBadge } from "./InvoiceStatusBadge";
import { InvoiceAnalysisCard } from "./InvoiceAnalysisCard";
import type { InvoiceLineItem, InvoiceRejectionReason } from "@/types/invoice";

interface LineItemReviewRowProps {
  lineItem: InvoiceLineItem & {
    analysis?: any; // Add analysis data
  };
  rejectionReasons: InvoiceRejectionReason[];
  onReview: (
    lineItemId: string,
    action: "approve" | "reject",
    rejectionReason?: string,
    comments?: string
  ) => void;
  disabled?: boolean;
}

export function LineItemReviewRow({
  lineItem,
  rejectionReasons,
  onReview,
  disabled,
}: LineItemReviewRowProps) {
  const [isReviewing, setIsReviewing] = useState(false);
  const [action, setAction] = useState<"approve" | "reject" | null>(null);
  const [selectedReason, setSelectedReason] = useState("");
  const [comments, setComments] = useState("");

  const handleStartReview = (reviewAction: "approve" | "reject") => {
    setAction(reviewAction);
    setIsReviewing(true);
  };

  const handleConfirm = () => {
    if (action === "reject" && !selectedReason) {
      return; // Require rejection reason
    }
    
    onReview(lineItem.id, action!, selectedReason, comments);
    setIsReviewing(false);
    setAction(null);
    setSelectedReason("");
    setComments("");
  };

  const handleCancel = () => {
    setIsReviewing(false);
    setAction(null);
    setSelectedReason("");
    setComments("");
  };

  const selectedReasonData = rejectionReasons.find(
    (r) => r.reason_code === selectedReason
  );

  const isReviewed = lineItem.status !== "pending";

  return (
    <div className="border rounded-lg p-4 space-y-3">
      <div className="flex items-start justify-between">
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-3">
            <span className="font-mono text-sm font-medium">
              {lineItem.timesheet_code}
            </span>
            <span className="text-xs text-muted-foreground uppercase">
              {lineItem.line_type}
            </span>
            <InvoiceStatusBadge status={lineItem.status} />
          </div>

          {lineItem.narrative && (
            <p className="text-sm text-muted-foreground">{lineItem.narrative}</p>
          )}

          <div className="flex gap-4 text-sm">
            {lineItem.hours_worked && (
              <div>
                <span className="text-muted-foreground">Hours: </span>
                <span className="font-medium">{lineItem.hours_worked}</span>
              </div>
            )}
            {lineItem.hourly_rate && (
              <div>
                <span className="text-muted-foreground">Rate: </span>
                <span className="font-medium">€{lineItem.hourly_rate}</span>
              </div>
            )}
            {lineItem.lawyer_name && (
              <div>
                <span className="text-muted-foreground">Lawyer: </span>
                <span className="font-medium">{lineItem.lawyer_name}</span>
              </div>
            )}
            {lineItem.seniority_level && (
              <div>
                <span className="text-muted-foreground">Level: </span>
                <span className="font-medium">{lineItem.seniority_level}</span>
              </div>
            )}
            {lineItem.billing_period && (
              <div>
                <span className="text-muted-foreground">Period: </span>
                <span className="font-medium">{lineItem.billing_period}</span>
              </div>
            )}
          </div>

          <div className="text-lg font-semibold">
            €{lineItem.line_amount.toLocaleString("de-DE", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>

          {isReviewed && lineItem.rejection_reason && (
            <div className="bg-red-50 border border-red-200 rounded p-2 text-sm">
              <p className="font-medium text-red-900">Rejection Reason:</p>
              <p className="text-red-700">{lineItem.rejection_reason}</p>
              {lineItem.reviewer_comments && (
                <p className="text-red-600 mt-1 italic">
                  {lineItem.reviewer_comments}
                </p>
              )}
            </div>
          )}
        </div>

        {!isReviewed && !disabled && (
          <div className="flex gap-2 ml-4">
            {!isReviewing ? (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-green-500 text-green-600 hover:bg-green-50"
                  onClick={() => handleStartReview("approve")}
                >
                  <Check className="h-4 w-4 mr-1" />
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-red-500 text-red-600 hover:bg-red-50"
                  onClick={() => handleStartReview("reject")}
                >
                  <X className="h-4 w-4 mr-1" />
                  Reject
                </Button>
              </>
            ) : (
              <div className="flex gap-2">
                <Button size="sm" onClick={handleConfirm}>
                  Confirm
                </Button>
                <Button size="sm" variant="outline" onClick={handleCancel}>
                  Cancel
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* AI Analysis Card */}
      {lineItem.analysis && (
        <div className="mt-3">
          <InvoiceAnalysisCard analysis={lineItem.analysis} />
        </div>
      )}

      {isReviewing && action === "reject" && (
        <div className="space-y-3 pt-3 border-t">
          <div>
            <label className="text-sm font-medium mb-2 block">
              Rejection Reason <span className="text-red-500">*</span>
            </label>
            <Select value={selectedReason} onValueChange={setSelectedReason}>
              <SelectTrigger>
                <SelectValue placeholder="Select reason..." />
              </SelectTrigger>
              <SelectContent>
                {rejectionReasons.map((reason) => (
                  <SelectItem key={reason.id} value={reason.reason_code}>
                    {reason.reason_label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">
              Comments
              {selectedReasonData?.requires_detailed_comment && (
                <span className="text-red-500"> *</span>
              )}
            </label>
            <Textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Add comments about this rejection..."
              rows={3}
            />
          </div>
        </div>
      )}
    </div>
  );
}
