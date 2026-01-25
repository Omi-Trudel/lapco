import { supabase } from "@/integrations/supabase/client";

export interface AllocationResult {
  success: boolean;
  allocations_created?: number;
  total_allocated?: number;
  mandate_id?: string;
  errors?: string[];
  error?: string;
}

export interface AllocationStatus {
  isAllocated: boolean;
  allocatedCount: number;
  totalAmount: number;
  allocatedAt?: string;
}

/**
 * Service for allocating invoice line items to work packages via timesheet codes
 */
export class InvoiceAllocationService {
  /**
   * Allocate approved invoice line items to work packages
   */
  static async allocateInvoice(invoiceId: string): Promise<AllocationResult> {
    try {
      const { data, error } = await supabase.rpc('allocate_invoice_to_work_packages' as any, {
        p_invoice_id: invoiceId,
        p_allocations: []
      });

      if (error) {
        console.error('Error allocating invoice:', error);
        return {
          success: false,
          error: error.message
        };
      }

      return data as unknown as AllocationResult;
    } catch (error) {
      console.error('Error in allocateInvoice:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Reverse allocation (deallocate invoice from work packages)
   */
  static async deallocateInvoice(invoiceId: string): Promise<AllocationResult> {
    try {
      const { data, error } = await supabase.rpc('deallocate_invoice' as any, {
        p_invoice_id: invoiceId
      });

      if (error) {
        console.error('Error deallocating invoice:', error);
        return {
          success: false,
          error: error.message
        };
      }

      return data as unknown as AllocationResult;
    } catch (error) {
      console.error('Error in deallocateInvoice:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Get allocation status for an invoice
   */
  static async getAllocationStatus(invoiceId: string): Promise<AllocationStatus> {
    try {
      const { data, error } = await supabase
        .from('invoice_work_package_allocations')
        .select('*')
        .eq('invoice_id', invoiceId);

      if (error) {
        console.error('Error fetching allocation status:', error);
        return {
          isAllocated: false,
          allocatedCount: 0,
          totalAmount: 0
        };
      }

      const allocations = data || [];
      const totalAmount = allocations.reduce((sum, alloc) => sum + Number(alloc.allocated_amount || 0), 0);
      const allocatedAt = allocations.length > 0 ? allocations[0].allocated_at : undefined;

      return {
        isAllocated: allocations.length > 0,
        allocatedCount: allocations.length,
        totalAmount,
        allocatedAt
      };
    } catch (error) {
      console.error('Error in getAllocationStatus:', error);
      return {
        isAllocated: false,
        allocatedCount: 0,
        totalAmount: 0
      };
    }
  }

  /**
   * Get allocated work packages for an invoice
   */
  static async getAllocatedWorkPackages(invoiceId: string) {
    try {
      const { data, error } = await supabase
        .from('invoice_work_package_allocations')
        .select(`
          *,
          mandate_work_packages!inner(
            work_package_id,
            title,
            timesheet_code
          )
        `)
        .eq('invoice_id', invoiceId);

      if (error) {
        console.error('Error fetching allocated work packages:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error in getAllocatedWorkPackages:', error);
      return [];
    }
  }
}
