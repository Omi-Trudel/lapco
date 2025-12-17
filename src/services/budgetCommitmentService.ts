import { supabase } from '@/integrations/supabase/client';
import { Result, success, failure, ErrorCode } from '@/types/result';
import { mapSupabaseError } from '@/utils/errorMapper';

export class BudgetCommitmentService {
  /**
   * Automatically allocate budget for a mandate (called after RFP acceptance)
   */
  static async autoAllocateForMandate(
    mandateId: string,
    tbvAmount: number
  ): Promise<Result<{ commitmentId?: string; message: string }>> {
    try {
      const { data: mandate, error: mandateError } = await supabase
        .from('mandates')
        .select('organization_id, matter_type, source_rfp_id')
        .eq('id', mandateId)
        .single();

      if (mandateError || !mandate) {
        return failure(ErrorCode.NOT_FOUND, 'Mandate not found');
      }

      const { data: invitation } = await supabase
        .from('rfp_invitations')
        .select('id')
        .eq('rfp_id', mandate.source_rfp_id)
        .eq('status', 'awarded')
        .maybeSingle();

      const { data, error } = await supabase.rpc('auto_create_budget_commitment' as any, {
        p_mandate_id: mandateId,
        p_rfp_invitation_id: invitation?.id || null,
        p_tbv_amount: tbvAmount
      }) as { data: any; error: any };

      if (error) {
        return failure(mapSupabaseError(error).code, error.message);
      }

      return success({
        commitmentId: data?.commitment_id,
        message: data?.message || 'Budget commitment processed'
      });
    } catch (error: any) {
      console.error('Error auto-allocating budget:', error);
      return failure(ErrorCode.DATABASE_ERROR, error.message || 'Failed to auto-allocate budget');
    }
  }

  /**
   * Create budget commitment when mandate is awarded
   */
  static async createCommitmentForMandate(
    mandateId: string,
    budgetAllocationId: string,
    estimatedAmount: number,
    rfpInvitationId?: string
  ): Promise<Result<any>> {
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

    if (error) {
      return failure(mapSupabaseError(error).code, mapSupabaseError(error).message);
    }

    const updateResult = await this.updateAllocationReserved(budgetAllocationId);
    if (!updateResult.success) {
      return updateResult;
    }

    return success(data);
  }

  /**
   * Update consumed amount when invoice is approved
   */
  static async updateConsumptionFromInvoice(
    mandateId: string,
    invoiceAmount: number
  ): Promise<Result<any>> {
    const { data: commitment, error: findError } = await supabase
      .from('budget_commitments')
      .select('*')
      .eq('mandate_id', mandateId)
      .eq('status', 'active')
      .single();

    if (findError) {
      return failure(mapSupabaseError(findError).code, mapSupabaseError(findError).message);
    }
    if (!commitment) {
      return success(null);
    }

    const newConsumed = (commitment.consumed_amount || 0) + invoiceAmount;
    const { data, error } = await supabase
      .from('budget_commitments')
      .update({ consumed_amount: newConsumed })
      .eq('id', commitment.id)
      .select()
      .single();

    if (error) {
      return failure(mapSupabaseError(error).code, mapSupabaseError(error).message);
    }

    const updateResult = await this.updateAllocationConsumed(commitment.budget_allocation_id);
    if (!updateResult.success) {
      return updateResult;
    }

    return success(data);
  }

  /**
   * Release commitment when mandate is cancelled
   */
  static async releaseCommitment(mandateId: string): Promise<Result<any>> {
    const { data: commitment, error: findError } = await supabase
      .from('budget_commitments')
      .select('*')
      .eq('mandate_id', mandateId)
      .eq('status', 'active')
      .single();

    if (findError) {
      return failure(mapSupabaseError(findError).code, mapSupabaseError(findError).message);
    }
    if (!commitment) {
      return success(null);
    }

    const { data, error } = await supabase
      .from('budget_commitments')
      .update({ status: 'cancelled' })
      .eq('id', commitment.id)
      .select()
      .single();

    if (error) {
      return failure(mapSupabaseError(error).code, mapSupabaseError(error).message);
    }

    const updateResult = await this.updateAllocationReserved(commitment.budget_allocation_id);
    if (!updateResult.success) {
      return updateResult;
    }

    return success(data);
  }

  /**
   * Complete commitment when mandate is finished
   */
  static async completeCommitment(mandateId: string): Promise<Result<any>> {
    const { data, error } = await supabase
      .from('budget_commitments')
      .update({ status: 'completed' })
      .eq('mandate_id', mandateId)
      .select()
      .single();

    if (error) {
      return failure(mapSupabaseError(error).code, mapSupabaseError(error).message);
    }

    return success(data);
  }

  /**
   * Update allocation reserved amount based on active commitments
   */
  private static async updateAllocationReserved(allocationId: string): Promise<Result<void>> {
    const { data: commitments, error: queryError } = await supabase
      .from('budget_commitments')
      .select('commitment_amount')
      .eq('budget_allocation_id', allocationId)
      .eq('status', 'active');

    if (queryError) {
      return failure(mapSupabaseError(queryError).code, mapSupabaseError(queryError).message);
    }

    const totalReserved = commitments?.reduce(
      (sum, c) => sum + (c.commitment_amount || 0),
      0
    ) || 0;

    const { error: updateError } = await supabase
      .from('budget_allocations')
      .update({ reserved_amount: totalReserved })
      .eq('id', allocationId);

    if (updateError) {
      return failure(mapSupabaseError(updateError).code, mapSupabaseError(updateError).message);
    }

    return success(undefined);
  }

  /**
   * Update allocation consumed amount based on commitments
   */
  private static async updateAllocationConsumed(allocationId: string): Promise<Result<void>> {
    const { data: commitments, error: queryError } = await supabase
      .from('budget_commitments')
      .select('consumed_amount')
      .eq('budget_allocation_id', allocationId)
      .in('status', ['active', 'completed']);

    if (queryError) {
      return failure(mapSupabaseError(queryError).code, mapSupabaseError(queryError).message);
    }

    const totalConsumed = commitments?.reduce(
      (sum, c) => sum + (c.consumed_amount || 0),
      0
    ) || 0;

    const { error: updateError } = await supabase
      .from('budget_allocations')
      .update({ consumed_amount: totalConsumed })
      .eq('id', allocationId);

    if (updateError) {
      return failure(mapSupabaseError(updateError).code, mapSupabaseError(updateError).message);
    }

    return success(undefined);
  }

  /**
   * Get commitment for a mandate
   */
  static async getCommitmentForMandate(mandateId: string): Promise<Result<any>> {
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

    if (error && error.code !== 'PGRST116') {
      return failure(mapSupabaseError(error).code, mapSupabaseError(error).message);
    }
    
    return success(data);
  }
}
