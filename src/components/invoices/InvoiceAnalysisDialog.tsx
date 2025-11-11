import { Brain, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { InvoiceAnalysisDashboard } from "./InvoiceAnalysisDashboard";

interface InvoiceAnalysisDialogProps {
  invoiceId: string | null;
  invoiceNumber?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InvoiceAnalysisDialog({
  invoiceId,
  invoiceNumber,
  open,
  onOpenChange,
}: InvoiceAnalysisDialogProps) {
  if (!invoiceId) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Brain className="h-5 w-5 text-primary" />
              <span>AI Analysis Dashboard</span>
              {invoiceNumber && (
                <span className="text-sm text-muted-foreground font-normal">
                  Invoice: {invoiceNumber}
                </span>
              )}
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

        <div className="overflow-y-auto max-h-[calc(90vh-120px)]">
          <InvoiceAnalysisDashboard invoiceId={invoiceId} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
