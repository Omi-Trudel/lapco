import { useMutation, useQueryClient } from "@tanstack/react-query";
import { InvoiceImportService } from "@/services/invoice/InvoiceImportService";
import type { InvoiceImportResult } from "@/services/invoice/InvoiceImportService";
import { toast } from "sonner";

/**
 * Hook for importing invoices from CSV with validation and version tracking
 */
export function useInvoiceImport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      file,
      mandateId,
      anbieterId,
    }: {
      file: File;
      mandateId: string;
      anbieterId: string;
    }): Promise<InvoiceImportResult> => {
      return await InvoiceImportService.importFromCSV(file, mandateId, anbieterId);
    },
    onSuccess: (result) => {
      if (result.success) {
        if (result.isResubmission) {
          toast.success(
            `Invoice resubmitted successfully (Version ${result.newVersion})`,
            {
              description: `${result.lineItemsProcessed} line items processed. ${result.lineItemsChanged || 0} changed, ${result.lineItemsAdded || 0} added, ${result.lineItemsRemoved || 0} removed.`,
            }
          );
        } else {
          toast.success("Invoice imported successfully", {
            description: `${result.lineItemsProcessed} line items imported.`,
          });
        }

        // Invalidate relevant queries
        queryClient.invalidateQueries({ queryKey: ["invoices"] });
        queryClient.invalidateQueries({ queryKey: ["mandates"] });
      } else {
        // Show validation errors
        if (result.errors && result.errors.length > 0) {
          const firstErrors = result.errors.slice(0, 3);
          const errorMessages = firstErrors
            .map((err) => `Row ${err.row}, ${err.field}: ${err.message}`)
            .join("; ");

          const additionalErrors =
            result.errors.length > 3
              ? ` (+${result.errors.length - 3} more errors)`
              : "";

          toast.error("Invoice import failed", {
            description: errorMessages + additionalErrors,
            duration: 8000,
          });
        } else {
          toast.error("Invoice import failed", {
            description: "Unknown error occurred",
          });
        }
      }
    },
    onError: (error) => {
      console.error("Invoice import error:", error);
      toast.error("Invoice import failed", {
        description: error instanceof Error ? error.message : "Unknown error",
      });
    },
  });
}
