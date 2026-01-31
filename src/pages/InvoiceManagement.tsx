import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Plus, Filter, TestTube, Building2 } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useMandatesQuery } from "@/hooks/queries/useMandatesQuery";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { InvoiceUploadDialogNew } from "@/components/invoices/InvoiceUploadDialogNew";
import { InvoiceListTable } from "@/components/invoices/InvoiceListTable";
import { InvoiceReviewDialog } from "@/components/invoices/InvoiceReviewDialog";
import { InvoiceAnalysisDialog } from "@/components/invoices/InvoiceAnalysisDialog";
import { InvoiceComparisonDialog } from "@/components/invoices/InvoiceComparisonDialog";
import { useInvoices, useDeleteInvoice } from "@/hooks/useInvoices";
import type { InvoiceWithDetails } from "@/types/invoice";
import { importTimesheetTestData } from "@/services/timesheetTestDataGenerator";

export default function InvoiceManagement() {
  const { t } = useTranslation(['invoices', 'common']);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceWithDetails | null>(null);
  const [analysisInvoice, setAnalysisInvoice] = useState<InvoiceWithDetails | null>(null);
  const [comparisonInvoice, setComparisonInvoice] = useState<InvoiceWithDetails | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [mandateFilter, setMandateFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  // Fetch all invoices (no mandate filter by default)
  const { data: invoices = [], isLoading } = useInvoices(
    mandateFilter === "all" ? undefined : mandateFilter
  );
  
  // Fetch mandates for filter dropdown
  const { mandates } = useMandatesQuery();

  // Delete invoice mutation
  const deleteInvoiceMutation = useDeleteInvoice();

  // MVP: Check if user is authorized (at@legal-operations.com)
  const isAuthorized = true; // TODO: Implement actual authorization check

  const handleGenerateTestData = async () => {
    setIsGenerating(true);
    try {
      toast.info('Generating 300 test timesheet items for Project Exit...');
      
      const result = await importTimesheetTestData(
        'a45c1cca-b705-4e42-a448-4a75be5f5493', // Project Exit mandate_id
        '550e8400-e29b-41d4-a716-446655440003'  // Big Law anbieter_id
      );
      
      if (result.success) {
        toast.success(`Successfully imported 300 timesheet items! Batch ID: ${result.batchId}`);
      } else {
        toast.error(`Import failed: ${result.error}`);
      }
    } catch (error) {
      console.error('Failed to generate test data:', error);
      toast.error('Failed to generate test data');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDeleteInvoice = async (invoiceId: string) => {
    await deleteInvoiceMutation.mutateAsync(invoiceId);
  };

  // Filter invoices
  const filteredInvoices = invoices.filter((invoice) => {
    const matchesStatus = statusFilter === "all" || invoice.status === statusFilter;
    const matchesSearch =
      searchQuery === "" ||
      invoice.invoice_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.anbieter?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.mandate?.title?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  if (!isAuthorized) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="flex-1 overflow-auto p-8">
            <div className="max-w-7xl mx-auto">
              <div className="text-center py-12">
                <h2 className="text-2xl font-semibold mb-2">{t('invoices:accessDenied')}</h2>
                <p className="text-muted-foreground">
                  {t('invoices:noPermission')}
                </p>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 overflow-auto p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Page header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-semibold">{t('invoices:title')}</h1>
                <p className="text-muted-foreground mt-1">
                  {t('invoices:subtitle')}
                </p>
              </div>
              <div className="flex gap-2">
                <Button 
                  variant="outline"
                  onClick={handleGenerateTestData}
                  disabled={isGenerating}
                >
                  <TestTube className="h-4 w-4 mr-2" />
                  {isGenerating ? t('invoices:actions.generating') : t('invoices:actions.generateTestData')}
                </Button>
                <Button onClick={() => setUploadDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  {t('invoices:actions.uploadInvoice')}
                </Button>
              </div>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <Input
                  placeholder={t('invoices:filters.searchPlaceholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Select value={mandateFilter} onValueChange={setMandateFilter}>
                <SelectTrigger className="w-[250px]">
                  <Building2 className="h-4 w-4 mr-2" />
                  <SelectValue placeholder={t('invoices:filters.allMandates')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('invoices:filters.allMandates')}</SelectItem>
                  {mandates.map((mandate) => (
                    <SelectItem key={mandate.id} value={mandate.id}>
                      {mandate.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[200px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder={t('invoices:filters.filterByStatus')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('invoices:filters.allStatuses')}</SelectItem>
                  <SelectItem value="pending_review">{t('invoices:status.pendingReview')}</SelectItem>
                  <SelectItem value="approved">{t('invoices:status.approved')}</SelectItem>
                  <SelectItem value="rejected">{t('invoices:status.rejected')}</SelectItem>
                  <SelectItem value="corrections_required">
                    {t('invoices:status.correctionsRequired')}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Invoice List */}
            {isLoading ? (
              <div className="border rounded-lg p-12 text-center">
                <p className="text-muted-foreground">{t('invoices:loading')}</p>
              </div>
            ) : (
              <InvoiceListTable
                invoices={filteredInvoices}
                onSelectInvoice={setSelectedInvoice}
                onViewAnalysis={setAnalysisInvoice}
                onViewComparison={setComparisonInvoice}
                onDeleteInvoice={handleDeleteInvoice}
              />
            )}
          </div>
        </main>
      </div>

      <InvoiceUploadDialogNew
        open={uploadDialogOpen}
        onOpenChange={setUploadDialogOpen}
      />

      <InvoiceReviewDialog
        invoice={selectedInvoice}
        open={selectedInvoice !== null}
        onOpenChange={(open) => !open && setSelectedInvoice(null)}
      />

      <InvoiceAnalysisDialog
        invoiceId={analysisInvoice?.id || null}
        invoiceNumber={analysisInvoice?.invoice_number}
        open={analysisInvoice !== null}
        onOpenChange={(open) => !open && setAnalysisInvoice(null)}
      />

      <InvoiceComparisonDialog
        invoiceId={comparisonInvoice?.id || null}
        invoiceNumber={comparisonInvoice?.invoice_number}
        currentVersion={comparisonInvoice?.version_number}
        open={comparisonInvoice !== null}
        onOpenChange={(open) => !open && setComparisonInvoice(null)}
      />
    </div>
  );
}