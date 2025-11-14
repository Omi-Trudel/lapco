import { useState } from "react";
import { format } from "date-fns";
import { GitCompare, Eye, ChevronRight, Brain } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { InvoiceStatusBadge } from "./InvoiceStatusBadge";
import { AllocationStatusCell } from "./AllocationStatusCell";
import type { InvoiceWithDetails } from "@/types/invoice";

interface InvoiceListTableProps {
  invoices: InvoiceWithDetails[];
  onSelectInvoice: (invoice: InvoiceWithDetails) => void;
  onViewAnalysis?: (invoice: InvoiceWithDetails) => void;
  onViewComparison?: (invoice: InvoiceWithDetails) => void;
}

export function InvoiceListTable({
  invoices,
  onSelectInvoice,
  onViewAnalysis,
  onViewComparison,
}: InvoiceListTableProps) {
  if (invoices.length === 0) {
    return (
      <div className="border rounded-lg p-12 text-center">
        <p className="text-muted-foreground">No invoices found</p>
      </div>
    );
  }

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice Number</TableHead>
            <TableHead>Mandate</TableHead>
            <TableHead>Anbieter</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Total Amount</TableHead>
            <TableHead>Line Items</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Allocation</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => (
            <TableRow key={invoice.id} className="cursor-pointer hover:bg-muted/50">
              <TableCell className="font-medium">
                {invoice.invoice_number}
                {invoice.version_number > 1 && (
                  <span className="ml-2 text-xs text-muted-foreground">
                    v{invoice.version_number}
                  </span>
                )}
              </TableCell>
              <TableCell>{invoice.mandate?.title || "—"}</TableCell>
              <TableCell>{invoice.anbieter?.name || "—"}</TableCell>
              <TableCell>
                {format(new Date(invoice.invoice_date), "dd MMM yyyy")}
              </TableCell>
              <TableCell className="text-right font-medium">
                {invoice.currency} {invoice.total_amount.toLocaleString("de-DE", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2 text-sm">
                  <span>{invoice.line_items?.length || 0}</span>
                  {invoice.line_items && (
                    <div className="flex gap-1 text-xs text-muted-foreground">
                      <span className="text-green-600">
                        {invoice.line_items.filter((item) => item.status === "approved").length}✓
                      </span>
                      <span className="text-red-600">
                        {invoice.line_items.filter((item) => item.status === "rejected").length}✗
                      </span>
                    </div>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <InvoiceStatusBadge status={invoice.status} />
              </TableCell>
              <TableCell>
                <AllocationStatusCell 
                  invoiceId={invoice.id} 
                  invoiceStatus={invoice.status}
                />
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  {invoice.version_number > 1 && onViewComparison && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onViewComparison(invoice);
                      }}
                    >
                      <GitCompare className="h-4 w-4 mr-1" />
                      Compare
                    </Button>
                  )}
                  {onViewAnalysis && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onViewAnalysis(invoice);
                      }}
                    >
                      <Brain className="h-4 w-4 mr-1" />
                      Analysis
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onSelectInvoice(invoice)}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    Review
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
