import { useState } from "react";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";
import { de, enGB } from "date-fns/locale";
import { GitCompare, Eye, ChevronRight, Brain, Trash2 } from "lucide-react";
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
import { DeleteConfirmationDialog } from "@/components/ui/delete-confirmation-dialog";
import type { InvoiceWithDetails } from "@/types/invoice";

interface InvoiceListTableProps {
  invoices: InvoiceWithDetails[];
  onSelectInvoice: (invoice: InvoiceWithDetails) => void;
  onViewAnalysis?: (invoice: InvoiceWithDetails) => void;
  onViewComparison?: (invoice: InvoiceWithDetails) => void;
  onDeleteInvoice?: (invoiceId: string) => void;
}

export function InvoiceListTable({
  invoices,
  onSelectInvoice,
  onViewAnalysis,
  onViewComparison,
  onDeleteInvoice,
}: InvoiceListTableProps) {
  const { t, i18n } = useTranslation(['invoices', 'common']);
  const [deleteInvoiceId, setDeleteInvoiceId] = useState<string | null>(null);
  
  const dateLocale = i18n.language === 'de' ? de : enGB;
  const numberLocale = i18n.language === 'de' ? 'de-DE' : 'en-GB';
  
  if (invoices.length === 0) {
    return (
      <div className="border rounded-lg p-12 text-center">
        <p className="text-muted-foreground">{t('invoices:table.noInvoices')}</p>
      </div>
    );
  }

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('invoices:table.invoiceNumber')}</TableHead>
            <TableHead>{t('invoices:table.version')}</TableHead>
            <TableHead>{t('invoices:table.mandate')}</TableHead>
            <TableHead>{t('invoices:table.anbieter')}</TableHead>
            <TableHead>{t('invoices:table.date')}</TableHead>
            <TableHead className="text-right">{t('invoices:table.totalAmount')}</TableHead>
            <TableHead>{t('invoices:table.lineItems')}</TableHead>
            <TableHead>{t('invoices:table.status')}</TableHead>
            <TableHead>{t('invoices:table.allocation')}</TableHead>
            <TableHead className="text-right">{t('invoices:table.actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => (
            <TableRow key={invoice.id} className="cursor-pointer hover:bg-muted/50">
              <TableCell className="font-medium">
                {invoice.invoice_number}
              </TableCell>
              <TableCell>
                <span className="text-sm font-medium">
                  v{invoice.version_number}
                </span>
              </TableCell>
              <TableCell>{invoice.mandate?.title || "—"}</TableCell>
              <TableCell>{invoice.anbieter?.name || "—"}</TableCell>
              <TableCell>
                {format(new Date(invoice.invoice_date), "dd MMM yyyy", { locale: dateLocale })}
              </TableCell>
              <TableCell className="text-right font-medium">
                {invoice.currency} {invoice.total_amount.toLocaleString(numberLocale, {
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
                      {t('invoices:tableActions.compare')}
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
                      {t('invoices:tableActions.analysis')}
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onSelectInvoice(invoice)}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    {t('invoices:tableActions.review')}
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteInvoiceId(invoice.id);
                    }}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    title={t('invoices:tableActions.delete')}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <DeleteConfirmationDialog
        open={deleteInvoiceId !== null}
        onOpenChange={(open) => !open && setDeleteInvoiceId(null)}
        onConfirm={() => {
          if (deleteInvoiceId && onDeleteInvoice) {
            onDeleteInvoice(deleteInvoiceId);
            setDeleteInvoiceId(null);
          }
        }}
        title={t('invoices:deleteDialog.title')}
        description={t('invoices:deleteDialog.description')}
        confirmText={t('invoices:deleteDialog.confirmText')}
      />
    </div>
  );
}