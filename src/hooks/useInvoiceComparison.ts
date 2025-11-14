import { useQuery } from '@tanstack/react-query';
import { InvoiceComparisonService, ComparisonResult, DeltaReport } from '@/services/invoice/InvoiceComparisonService';

export function useInvoiceComparison(
  invoiceId: string | null,
  currentVersion?: number,
  previousVersion?: number
) {
  return useQuery({
    queryKey: ['invoice-comparison', invoiceId, currentVersion, previousVersion],
    queryFn: () => {
      if (!invoiceId) throw new Error('Invoice ID is required');
      return InvoiceComparisonService.compareInvoiceVersions(
        invoiceId,
        currentVersion,
        previousVersion
      );
    },
    enabled: !!invoiceId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useInvoiceDeltaReport(
  invoiceId: string | null,
  currentVersion?: number,
  previousVersion?: number
) {
  return useQuery({
    queryKey: ['invoice-delta-report', invoiceId, currentVersion, previousVersion],
    queryFn: () => {
      if (!invoiceId) throw new Error('Invoice ID is required');
      return InvoiceComparisonService.generateDeltaReport(
        invoiceId,
        currentVersion,
        previousVersion
      );
    },
    enabled: !!invoiceId,
    staleTime: 5 * 60 * 1000,
  });
}

export function useInvoiceComparisonHistory(invoiceId: string | null) {
  return useQuery({
    queryKey: ['invoice-comparison-history', invoiceId],
    queryFn: () => {
      if (!invoiceId) throw new Error('Invoice ID is required');
      return InvoiceComparisonService.getComparisonHistory(invoiceId);
    },
    enabled: !!invoiceId,
    staleTime: 5 * 60 * 1000,
  });
}
