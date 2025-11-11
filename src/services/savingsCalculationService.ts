import { supabase } from "@/integrations/supabase/client";
import { formatGermanCurrency } from "@/utils/currencyUtils";

export interface SavingsStats {
  totalSavings: number;
  formattedTotalSavings: string;
  savingsCount: number;
}

export class SavingsCalculationService {
  /**
   * Get total savings for a user across all their RFPs with accepted proposals
   */
  static async getUserSavings(userId: string, organizationId?: string): Promise<SavingsStats> {
    try {
      // Build query to get RFPs with calculated savings
      let query = supabase
        .from('rfps')
        .select(`
          id,
          savings_fixed_caps,
          mandates!rfps_mandate_id_fkey!inner(
            id,
            organization_id
          )
        `)
        .eq('user_id', userId)
        .not('savings_fixed_caps', 'is', null)
        .gt('savings_fixed_caps', 0);

      // Filter by organization if provided
      if (organizationId) {
        query = query.eq('mandates.organization_id', organizationId);
      }

      const { data: rfpsWithSavings, error } = await query;

      if (error) {
        console.error('Error fetching RFP savings:', error);
        throw error;
      }

      if (!rfpsWithSavings || rfpsWithSavings.length === 0) {
        return {
          totalSavings: 0,
          formattedTotalSavings: this.formatSavingsForDisplay(0),
          savingsCount: 0
        };
      }

      // Calculate total savings
      const totalSavings = rfpsWithSavings.reduce((sum, rfp) => {
        return sum + (Number(rfp.savings_fixed_caps) || 0);
      }, 0);

      return {
        totalSavings,
        formattedTotalSavings: this.formatSavingsForDisplay(totalSavings),
        savingsCount: rfpsWithSavings.length
      };
    } catch (error) {
      console.error('Error in getUserSavings:', error);
      throw error;
    }
  }

  /**
   * Manually trigger savings calculation for a specific RFP
   * This can be called when a proposal is accepted
   */
  static async calculateRfpSavings(rfpId: string): Promise<number> {
    try {
      const { data, error } = await supabase.rpc('calculate_and_update_rfp_savings', {
        _rfp_id: rfpId
      });

      if (error) {
        console.error('Error calculating RFP savings:', error);
        throw error;
      }

      return Number(data) || 0;
    } catch (error) {
      console.error('Error in calculateRfpSavings:', error);
      throw error;
    }
  }

  /**
   * Update fixed cap totals for all bidders in an RFP
   * This should be called when proposals are submitted or updated
   */
  static async updateFixedCapTotals(rfpId: string): Promise<void> {
    try {
      // Get all submitted invitations for this RFP
      const { data: invitations, error: invitationsError } = await supabase
        .from('rfp_invitations')
        .select('id, anbieter_id')
        .eq('rfp_id', rfpId)
        .eq('status', 'submitted');

      if (invitationsError) {
        console.error('Error fetching RFP invitations:', invitationsError);
        throw invitationsError;
      }

      if (!invitations || invitations.length === 0) {
        console.log('No submitted invitations found for RFP:', rfpId);
        return;
      }

      // Calculate and update ttl_fixed_cap for each invitation
      for (const invitation of invitations) {
        const { data: fixedCapTotal, error: calcError } = await supabase.rpc('calculate_fixed_cap_total', {
          _rfp_id: rfpId,
          _anbieter_id: invitation.anbieter_id
        });

        if (calcError) {
          console.error('Error calculating fixed cap total:', calcError);
          continue;
        }

        // Update the invitation with the calculated total
        const { error: updateError } = await supabase
          .from('rfp_invitations')
          .update({ ttl_fixed_cap: Number(fixedCapTotal) || 0 })
          .eq('id', invitation.id);

        if (updateError) {
          console.error('Error updating ttl_fixed_cap:', updateError);
        }
      }
    } catch (error) {
      console.error('Error in updateFixedCapTotals:', error);
      throw error;
    }
  }

  /**
   * Format savings amount for display (e.g., €340k, €1.5M)
   */
  private static formatSavingsForDisplay(amount: number): string {
    if (amount === 0) return "€0";
    
    if (amount >= 1000000) {
      // Format in millions
      const millions = amount / 1000000;
      if (millions % 1 === 0) {
        return `€${millions}M`;
      } else {
        return `€${millions.toFixed(1)}M`;
      }
    } else if (amount >= 1000) {
      // Format in thousands
      const thousands = amount / 1000;
      if (thousands % 1 === 0) {
        return `€${thousands}k`;
      } else {
        return `€${thousands.toFixed(1)}k`;
      }
    } else {
      // Format normally
      return `€${formatGermanCurrency(amount)}`;
    }
  }

  /**
   * Get detailed savings breakdown for a specific RFP
   */
  static async getRfpSavingsDetails(rfpId: string): Promise<{
    acceptedBidder: any;
    marketAverage: number;
    savingsAmount: number;
    bidderCount: number;
  } | null> {
    try {
      // Get RFP savings
      const { data: rfp, error: rfpError } = await supabase
        .from('rfps')
        .select('savings_fixed_caps')
        .eq('id', rfpId)
        .single();

      if (rfpError || !rfp) {
        console.error('Error fetching RFP:', rfpError);
        return null;
      }

      // Get accepted bidder and all submissions
      const { data: invitations, error: invitationsError } = await supabase
        .from('rfp_invitations')
        .select(`
          anbieter_id,
          ttl_fixed_cap,
          accepted_at,
          status,
          anbieter!inner(name, logo_url)
        `)
        .eq('rfp_id', rfpId)
        .eq('status', 'submitted');

      if (invitationsError || !invitations) {
        console.error('Error fetching invitations:', invitationsError);
        return null;
      }

      const acceptedInvitation = invitations.find(inv => inv.accepted_at !== null);
      const validTotals = invitations
        .filter(inv => inv.ttl_fixed_cap && inv.ttl_fixed_cap > 0)
        .map(inv => Number(inv.ttl_fixed_cap));

      const marketAverage = validTotals.length > 0 
        ? validTotals.reduce((sum, total) => sum + total, 0) / validTotals.length 
        : 0;

      return {
        acceptedBidder: acceptedInvitation ? {
          id: acceptedInvitation.anbieter_id,
          name: acceptedInvitation.anbieter.name,
          logo_url: acceptedInvitation.anbieter.logo_url,
          ttl_fixed_cap: acceptedInvitation.ttl_fixed_cap
        } : null,
        marketAverage,
        savingsAmount: Number(rfp.savings_fixed_caps) || 0,
        bidderCount: validTotals.length
      };
    } catch (error) {
      console.error('Error in getRfpSavingsDetails:', error);
      return null;
    }
  }
}