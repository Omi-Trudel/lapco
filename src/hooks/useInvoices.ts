import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { InvoiceService } from "@/services/invoiceService";
import { useToast } from "@/hooks/use-toast";
import type { InvoiceWithDetails } from "@/types/invoice";

export function useInvoices(mandateId?: string) {
  return useQuery({
    queryKey: ["invoices", mandateId],
    queryFn: async () => {
      const { data, error } = await InvoiceService.getInvoices(mandateId);
      if (error) throw error;
      return data || [];
    },
  });
}

export function useInvoiceById(invoiceId?: string) {
  return useQuery({
    queryKey: ["invoice", invoiceId],
    queryFn: async () => {
      if (!invoiceId) return null;
      const { data, error } = await InvoiceService.getInvoiceById(invoiceId);
      if (error) throw error;
      return data;
    },
    enabled: !!invoiceId,
  });
}

export function useRejectionReasons() {
  return useQuery({
    queryKey: ["rejection-reasons"],
    queryFn: async () => {
      const { data, error } = await InvoiceService.getRejectionReasons();
      if (error) throw error;
      return data || [];
    },
  });
}

export function useReviewLineItem() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({
      lineItemId,
      action,
      rejectionReason,
      comments,
    }: {
      lineItemId: string;
      action: "approve" | "reject";
      rejectionReason?: string;
      comments?: string;
    }) => {
      return InvoiceService.reviewLineItem(
        lineItemId,
        action,
        rejectionReason,
        comments
      );
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      queryClient.invalidateQueries({ queryKey: ["invoice"] });
      queryClient.invalidateQueries({ queryKey: ["mandate"] });
      toast({
        title: "Line item updated",
        description: `Line item ${variables.action === "approve" ? "approved" : "rejected"} successfully`,
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update line item",
        variant: "destructive",
      });
    },
  });
}

export function useUpdateInvoiceStatus() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({
      invoiceId,
      status,
      rejectionReason,
      comments,
    }: {
      invoiceId: string;
      status: "approved" | "rejected" | "corrections_required";
      rejectionReason?: string;
      comments?: string;
    }) => {
      return InvoiceService.updateInvoiceStatus(
        invoiceId,
        status,
        rejectionReason,
        comments
      );
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      queryClient.invalidateQueries({ queryKey: ["invoice", variables.invoiceId] });
      toast({
        title: "Invoice updated",
        description: `Invoice ${variables.status} successfully`,
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update invoice",
        variant: "destructive",
      });
    },
  });
}

export function useDeleteInvoice() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (invoiceId: string) => {
      return InvoiceService.deleteInvoice(invoiceId);
    },
    onSuccess: (result, invoiceId) => {
      if (result.success) {
        queryClient.invalidateQueries({ queryKey: ["invoices"] });
        queryClient.invalidateQueries({ queryKey: ["invoice", invoiceId] });
        toast({
          title: "Invoice deleted",
          description: "The invoice and all related data have been permanently deleted.",
        });
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to delete invoice",
          variant: "destructive",
        });
      }
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete invoice",
        variant: "destructive",
      });
    },
  });
}
