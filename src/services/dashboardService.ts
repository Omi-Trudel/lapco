import { supabase } from "@/integrations/supabase/client";
import { formatGermanCurrency } from "@/utils/currencyUtils";

export interface DashboardStats {
  totalAcceptedFixedFees: number;
  formattedTotalAcceptedFixedFees: string;
}

export class DashboardService {
  /**
   * Get total value of all accepted fixed fee proposals for a user
   */
  static async getAcceptedFixedFeesTotal(userId: string, organizationId?: string): Promise<DashboardStats> {
    try {
      // First, get accepted invitations
      const { data: acceptedInvitations, error: invitationsError } = await supabase
        .from('rfp_invitations')
        .select(`
          id,
          rfp_id,
          anbieter_id,
          accepted_at
        `)
        .not('accepted_at', 'is', null); // Only accepted invitations

      if (invitationsError) {
        console.error('Error fetching accepted invitations:', invitationsError);
        throw invitationsError;
      }

      if (!acceptedInvitations || acceptedInvitations.length === 0) {
        return {
          totalAcceptedFixedFees: 0,
          formattedTotalAcceptedFixedFees: this.formatCurrencyForDisplay(0)
        };
      }

      // Get RFP data with mandate/organization filtering
      const rfpIds = acceptedInvitations.map(inv => inv.rfp_id);
      
      let rfpQuery = supabase
        .from('rfps')
        .select(`
          id,
          user_id,
          mandate_id,
          mandates!rfps_mandate_id_fkey!inner(
            id,
            organization_id
          )
        `)
        .eq('user_id', userId)
        .in('id', rfpIds);

      // Filter by organization if provided
      if (organizationId) {
        rfpQuery = rfpQuery.eq('mandates.organization_id', organizationId);
      }

      const { data: userRfps, error: rfpsError } = await rfpQuery;

      if (rfpsError) {
        console.error('Error fetching user RFPs:', rfpsError);
        throw rfpsError;
      }

      if (!userRfps || userRfps.length === 0) {
        return {
          totalAcceptedFixedFees: 0,
          formattedTotalAcceptedFixedFees: this.formatCurrencyForDisplay(0)
        };
      }

      const validRfpIds = userRfps.map(rfp => rfp.id);
      
      // Filter accepted invitations to only include user's RFPs
      const validAcceptedInvitations = acceptedInvitations.filter(inv => 
        validRfpIds.includes(inv.rfp_id)
      );

      // Get board data for these accepted invitations
      const { data: boardData, error: boardError } = await supabase
        .from('anbieter_rfp_boards')
        .select('rfp_id, anbieter_id, total_festpreis_amount')
        .in('rfp_id', validAcceptedInvitations.map(inv => inv.rfp_id));

      if (boardError) {
        console.error('Error fetching board data:', boardError);
        throw boardError;
      }

      // Calculate total fixed fees from accepted proposals
      let totalAcceptedFixedFees = 0;

      if (boardData && boardData.length > 0) {
        for (const invitation of validAcceptedInvitations) {
          // Find matching board data for this invitation
          const board = boardData.find(b => 
            b.rfp_id === invitation.rfp_id && b.anbieter_id === invitation.anbieter_id
          );
          
          if (board && board.total_festpreis_amount) {
            totalAcceptedFixedFees += Number(board.total_festpreis_amount);
          }
        }
      }

      return {
        totalAcceptedFixedFees,
        formattedTotalAcceptedFixedFees: this.formatCurrencyForDisplay(totalAcceptedFixedFees)
      };
    } catch (error) {
      console.error('Error in getAcceptedFixedFeesTotal:', error);
      throw error;
    }
  }

  /**
   * Format currency for dashboard display (e.g., €3.5M)
   */
  private static formatCurrencyForDisplay(amount: number): string {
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
}