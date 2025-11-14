import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, Clock, AlertCircle } from "lucide-react";
import type { InvoiceStatus, LineItemStatus } from "@/types/invoice";

interface InvoiceStatusBadgeProps {
  status: InvoiceStatus | LineItemStatus;
  className?: string;
}

export function InvoiceStatusBadge({ status, className }: InvoiceStatusBadgeProps) {
  const config = {
    draft: {
      label: "Draft",
      icon: Clock,
      className: "bg-gray-500/10 text-gray-600 border-gray-500/20",
    },
    pending_review: {
      label: "Pending Review",
      icon: Clock,
      className: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
    },
    pending: {
      label: "Pending",
      icon: Clock,
      className: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
    },
    approved: {
      label: "Approved",
      icon: CheckCircle2,
      className: "bg-green-500/10 text-green-600 border-green-500/20",
    },
    rejected: {
      label: "Rejected",
      icon: XCircle,
      className: "bg-red-500/10 text-red-600 border-red-500/20",
    },
    corrections_required: {
      label: "Corrections Required",
      icon: AlertCircle,
      className: "bg-orange-500/10 text-orange-600 border-orange-500/20",
    },
  };

  const statusConfig = config[status] || {
    label: status || "Unknown",
    icon: AlertCircle,
    className: "bg-gray-500/10 text-gray-600 border-gray-500/20",
  };
  const Icon = statusConfig.icon;

  return (
    <Badge variant="outline" className={`${statusConfig.className} ${className}`}>
      <Icon className="h-3 w-3 mr-1" />
      {statusConfig.label}
    </Badge>
  );
}
