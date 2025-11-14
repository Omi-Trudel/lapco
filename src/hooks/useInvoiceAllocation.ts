import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { InvoiceAllocationService } from "@/services/invoiceAllocationService";
import { toast } from "sonner";

/**
 * Hook for allocating invoices to work packages
 */
export function useAllocateInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (invoiceId: string) => InvoiceAllocationService.allocateInvoice(invoiceId),
    onSuccess: (result) => {
      if (result.success) {
        toast.success("Invoice allocated successfully", {
          description: `${result.allocations_created} line items allocated (€${result.total_allocated?.toLocaleString('de-DE', { minimumFractionDigits: 2 })})`
        });
        
        // Invalidate relevant queries
        queryClient.invalidateQueries({ queryKey: ['invoices'] });
        queryClient.invalidateQueries({ queryKey: ['invoice-allocations'] });
        queryClient.invalidateQueries({ queryKey: ['mandates'] });
        
        // Show errors if any
        if (result.errors && result.errors.length > 0) {
          result.errors.forEach(error => {
            toast.warning(error);
          });
        }
      } else {
        toast.error("Failed to allocate invoice", {
          description: result.error
        });
      }
    },
    onError: (error: Error) => {
      toast.error("Error allocating invoice", {
        description: error.message
      });
    }
  });
}

/**
 * Hook for deallocating invoices
 */
export function useDeallocateInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (invoiceId: string) => InvoiceAllocationService.deallocateInvoice(invoiceId),
    onSuccess: (result) => {
      if (result.success) {
        toast.success("Invoice deallocated successfully");
        
        // Invalidate relevant queries
        queryClient.invalidateQueries({ queryKey: ['invoices'] });
        queryClient.invalidateQueries({ queryKey: ['invoice-allocations'] });
        queryClient.invalidateQueries({ queryKey: ['mandates'] });
      } else {
        toast.error("Failed to deallocate invoice", {
          description: result.error
        });
      }
    },
    onError: (error: Error) => {
      toast.error("Error deallocating invoice", {
        description: error.message
      });
    }
  });
}

/**
 * Hook to fetch allocation status for an invoice
 */
export function useAllocationStatus(invoiceId?: string) {
  return useQuery({
    queryKey: ['invoice-allocation-status', invoiceId],
    queryFn: () => invoiceId ? InvoiceAllocationService.getAllocationStatus(invoiceId) : null,
    enabled: !!invoiceId
  });
}

/**
 * Hook to fetch allocated work packages for an invoice
 */
export function useAllocatedWorkPackages(invoiceId?: string) {
  return useQuery({
    queryKey: ['invoice-allocated-workpackages', invoiceId],
    queryFn: () => invoiceId ? InvoiceAllocationService.getAllocatedWorkPackages(invoiceId) : [],
    enabled: !!invoiceId
  });
}
