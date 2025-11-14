import { supabase } from '@/integrations/supabase/client';
import type { CreateAllocationParams } from '@/types/budget';

export class BudgetCommitmentService {
  /**
   * Automatically create budget commitment when mandate is awarded to an Anbieter
   */
  static async createCommitmentForMandate(
    mandateId: string,
    budgetAllocationId: string,
    estimatedAmount: number,
    rfpInvitationId?: string
  ) {
    const { data, error } = await supabase
      .from('budget_commitments')
      .insert({
        budget_allocation_id: budgetAllocationId,
        mandate_id: mandateId,
        commitment_amount: estimatedAmount,
        rfp_invitation_id: rfpInvitationId,
        status: 'active'
      })
      .select()
      .single();

    if (error) throw error;

    // Update allocation reserved amount
    await this.updateAllocationReserved(budgetAllocationId);

    return data;
  }

  /**
   * Update consumed amount when invoice is approved
   */
  static async updateConsumptionFromInvoice(
    mandateId: string,
    invoiceAmount: number
  ) {
    // Find the commitment for this mandate
    const { data: commitment, error: findError } = await supabase
      .from('budget_commitments')
      .select('*')
      .eq('mandate_id', mandateId)
      .eq('status', 'active')
      .single();

    if (findError) throw findError;
    if (!commitment) return null;

    // Update consumed amount
    const newConsumed = (commitment.consumed_amount || 0) + invoiceAmount;
    const { data, error } = await supabase
      .from('budget_commitments')
      .update({ consumed_amount: newConsumed })
      .eq('id', commitment.id)
      .select()
      .single();

    if (error) throw error;

    // Update allocation consumed amount
    await this.updateAllocationConsumed(commitment.budget_allocation_id);

    return data;
  }

  /**
   * Release commitment when mandate is cancelled
   */
  static async releaseCommitment(mandateId: string) {
    const { data: commitment, error: findError } = await supabase
      .from('budget_commitments')
      .select('*')
      .eq('mandate_id', mandateId)
      .eq('status', 'active')
      .single();

    if (findError) throw findError;
    if (!commitment) return null;

    const { data, error } = await supabase
      .from('budget_commitments')
      .update({ status: 'cancelled' })
      .eq('id', commitment.id)
      .select()
      .single();

    if (error) throw error;

    // Update allocation reserved amount
    await this.updateAllocationReserved(commitment.budget_allocation_id);

    return data;
  }

  /**
   * Complete commitment when mandate is finished
   */
  static async completeCommitment(mandateId: string) {
    const { data, error } = await supabase
      .from('budget_commitments')
      .update({ status: 'completed' })
      .eq('mandate_id', mandateId)
      .select()
      .single();

    if (error) throw error;

    return data;
  }

  /**
   * Update allocation reserved amount based on active commitments
   */
  private static async updateAllocationReserved(allocationId: string) {
    const { data: commitments, error: queryError } = await supabase
      .from('budget_commitments')
      .select('commitment_amount')
      .eq('budget_allocation_id', allocationId)
      .eq('status', 'active');

    if (queryError) throw queryError;

    const totalReserved = commitments?.reduce(
      (sum, c) => sum + (c.commitment_amount || 0),
      0
    ) || 0;

    const { error: updateError } = await supabase
      .from('budget_allocations')
      .update({ reserved_amount: totalReserved })
      .eq('id', allocationId);

    if (updateError) throw updateError;
  }

  /**
   * Update allocation consumed amount based on commitments
   */
  private static async updateAllocationConsumed(allocationId: string) {
    const { data: commitments, error: queryError } = await supabase
      .from('budget_commitments')
      .select('consumed_amount')
      .eq('budget_allocation_id', allocationId)
      .in('status', ['active', 'completed']);

    if (queryError) throw queryError;

    const totalConsumed = commitments?.reduce(
      (sum, c) => sum + (c.consumed_amount || 0),
      0
    ) || 0;

    const { error: updateError } = await supabase
      .from('budget_allocations')
      .update({ consumed_amount: totalConsumed })
      .eq('id', allocationId);

    if (updateError) throw updateError;
  }

  /**
   * Get commitment for a mandate
   */
  static async getCommitmentForMandate(mandateId: string) {
    const { data, error } = await supabase
      .from('budget_commitments')
      .select(`
        *,
        budget_allocation:budget_allocations(*)
      `)
      .eq('mandate_id', mandateId)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }
}
