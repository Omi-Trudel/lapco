import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Link2, Loader2 } from "lucide-react";
import { useAllocationStatus } from "@/hooks/useInvoiceAllocation";

interface AllocationStatusCellProps {
  invoiceId: string;
  invoiceStatus: string;
}

export function AllocationStatusCell({ invoiceId, invoiceStatus }: AllocationStatusCellProps) {
  const { data: allocationStatus, isLoading } = useAllocationStatus(invoiceId);

  if (invoiceStatus !== 'approved') {
    return <span className="text-xs text-muted-foreground">N/A</span>;
  }

  if (isLoading) {
    return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />;
  }

  if (!allocationStatus) {
    return <span className="text-xs text-muted-foreground">-</span>;
  }

  if (allocationStatus.isAllocated) {
    return (
      <Badge variant="secondary" className="gap-1 bg-success/10 text-success border-success/20">
        <CheckCircle2 className="h-3 w-3" />
        Allocated
      </Badge>
    );
  }

  return (
    <Badge variant="outline" className="gap-1 text-warning border-warning/20">
      <Link2 className="h-3 w-3" />
      Not Allocated
    </Badge>
  );
}
