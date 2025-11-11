import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useInvoiceAnalysis(invoiceId: string | null | undefined) {
  return useQuery({
    queryKey: ["invoice-analysis", invoiceId],
    queryFn: async () => {
      if (!invoiceId) return [];

      const { data, error } = await supabase
        .from("invoice_line_item_analysis")
        .select("*")
        .eq("invoice_id", invoiceId);

      if (error) throw error;
      return data || [];
    },
    enabled: !!invoiceId,
  });
}

export function useLineItemAnalysis(lineItemId: string | null | undefined) {
  return useQuery({
    queryKey: ["line-item-analysis", lineItemId],
    queryFn: async () => {
      if (!lineItemId) return null;

      const { data, error } = await supabase
        .from("invoice_line_item_analysis")
        .select("*")
        .eq("line_item_id", lineItemId)
        .single();

      if (error) {
        if (error.code === "PGRST116") return null; // No rows found
        throw error;
      }
      return data;
    },
    enabled: !!lineItemId,
  });
}
