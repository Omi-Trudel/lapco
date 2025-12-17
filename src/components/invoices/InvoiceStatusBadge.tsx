import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, Clock, AlertCircle } from "lucide-react";
import type { InvoiceStatus, LineItemStatus } from "@/types/invoice";
import { getStatusDisplayConfig } from "@/domain/shared/status.rules";

interface InvoiceStatusBadgeProps {
  status: InvoiceStatus | LineItemStatus;
  className?: string;
}

// Invoice-specific status configurations that extend the base domain rules
const invoiceStatusIcons: Record<string, typeof Clock> = {
  draft: Clock,
  pending_review: Clock,
  pending: Clock,
  approved: CheckCircle2,
  rejected: XCircle,
  corrections_required: AlertCircle,
};

export function InvoiceStatusBadge({ status, className }: InvoiceStatusBadgeProps) {
  // Get base configuration from domain layer
  const baseConfig = getStatusDisplayConfig(status);
  
  // Use domain config with invoice-specific icon mapping
  const Icon = invoiceStatusIcons[status] || AlertCircle;

  return (
    <Badge variant="outline" className={`${baseConfig.colorClass} ${className || ''}`}>
      <Icon className="h-3 w-3 mr-1" />
      {baseConfig.label}
    </Badge>
  );
}