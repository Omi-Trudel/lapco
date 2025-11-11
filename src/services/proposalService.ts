import { supabase } from "@/integrations/supabase/client";
import { SupabaseService } from './supabaseService';
import type { ApiResponse } from "@/types";

export interface ProposalData {
  id: string;
  rfp_id: string;
  anbieter_id: string;
  external_user_id: string;
  status: string;
  submitted_at: string | null;
  created_at: string;
  updated_at: string;
  progress_percentage: number;
  pricing_data: any;
  question_answers: any;
  work_package_submissions: WorkPackageSubmission[];
  anbieter: {
    id: string;
    name: string;
    logo_url?: string;
    description?: string;
    size_desc?: string;
    specialties?: any;
    afa_rate?: number;
  };
  rfp: {
    id: string;
    mandate_id: string;
    status: string;
    step_data: any;
    mandate: {
      id: string;
      title: string;
      matter_type: string;
    };
  };
}

export interface WorkPackageSubmission {
  id: string;
  work_package_id: string;
  pricing_data: any;
  question_answers: any;
  status: string;
  progress_percentage: number;
}

export interface ProposalComparison {
  rfp_id: string;
  mandate_title: string;
  matter_type: string;
  proposals: ProposalData[];
  total_proposals: number;
  submitted_proposals: number;
  draft_proposals: number;
  completion_rate: number;
}

export interface MarketBenchmark {
  category: string;
  average_stars: number;
  peer_group_avg?: number;
  proposal_count: number;
  min_price: number;
  max_price: number;
  median_price: number;
}

export class ProposalService {
  /**
   * Get proposals for a specific RFP
   */
  static async getProposalsForRFP(rfpId: string): Promise<ApiResponse<ProposalComparison>> {
    try {
      // Get RFP invitations with related data
      const { data: invitations, error: invitationsError } = await SupabaseService.query<any>("rfp_invitations", {
        select: `
          id,
          rfp_id,
          anbieter_id,
          status,
          created_at,
          updated_at,
          rfps!inner (
            id,
            mandate_id,
            status,
            step_data,
            mandates!rfps_mandate_id_fkey!inner (
              id,
              title,
              matter_type
            )
          ),
          anbieter!inner (
            id,
            name,
            logo_url,
            description,
            size_desc,
            specialties,
            afa_rate
          )
        `,
        filters: { rfp_id: rfpId }
      });

      if (invitationsError) throw invitationsError;

      if (!invitations || invitations.length === 0) {
        return {
          data: null,
          error: "No invitations found for this RFP"
        };
      }

      // Get work package submissions for all invitations
      const invitationIds = invitations.map((inv: any) => inv.id);
      const { data: submissions, error: submissionsError } = await SupabaseService.query<any>("external_work_package_submissions", {
        select: "*",
        filters: { rfp_invitation_id: { in: invitationIds } }
      });

      if (submissionsError) throw submissionsError;

      // Transform data into proposal format
      const proposals: ProposalData[] = invitations.map((invitation: any) => {
        const relatedSubmissions = (submissions || []).filter(
          (sub: any) => sub.rfp_invitation_id === invitation.id
        );

        // Calculate overall progress
        const totalProgress = relatedSubmissions.reduce(
          (sum: number, sub: any) => sum + (sub.progress_percentage || 0), 0
        );
        const avgProgress = relatedSubmissions.length > 0 
          ? Math.round(totalProgress / relatedSubmissions.length) 
          : 0;

        // Determine overall status
        const hasSubmitted = relatedSubmissions.some((sub: any) => sub.submitted_at);
        const overallStatus = hasSubmitted ? 'submitted' : 'draft';

        return {
          id: invitation.id,
          rfp_id: invitation.rfp_id,
          anbieter_id: invitation.anbieter_id,
          external_user_id: '', // Will be populated if needed
          status: overallStatus,
          submitted_at: hasSubmitted 
            ? relatedSubmissions.find((sub: any) => sub.submitted_at)?.submitted_at || null
            : null,
          created_at: invitation.created_at,
          updated_at: invitation.updated_at,
          progress_percentage: avgProgress,
          pricing_data: this.aggregatePricingData(relatedSubmissions),
          question_answers: this.aggregateQuestionAnswers(relatedSubmissions),
          work_package_submissions: relatedSubmissions,
          anbieter: invitation.anbieter,
          rfp: {
            ...invitation.rfps,
            mandate: invitation.rfps.mandates
          }
        };
      });

      // Calculate summary statistics
      const submittedCount = proposals.filter(p => p.status === 'submitted').length;
      const draftCount = proposals.filter(p => p.status === 'draft').length;
      const completionRate = proposals.length > 0 
        ? Math.round((submittedCount / proposals.length) * 100) 
        : 0;

      const comparison: ProposalComparison = {
        rfp_id: rfpId,
        mandate_title: invitations[0]?.rfps?.mandates?.title || '',
        matter_type: invitations[0]?.rfps?.mandates?.matter_type || '',
        proposals,
        total_proposals: proposals.length,
        submitted_proposals: submittedCount,
        draft_proposals: draftCount,
        completion_rate: completionRate
      };

      return { data: comparison, error: null };
    } catch (error: any) {
      console.error("Error fetching proposals:", error);
      return { data: null, error: error.message };
    }
  }

  /**
   * Get market benchmarks for comparison
   */
  static async getMarketBenchmarks(matterType?: string): Promise<ApiResponse<MarketBenchmark[]>> {
    try {
      const filters = matterType ? { category: matterType } : {};
      const { data, error } = await SupabaseService.query<any>("benchmark", {
        select: "*",
        filters
      });
      if (error) throw error;

      const benchmarks: MarketBenchmark[] = (data || []).map(item => ({
        category: item.category,
        average_stars: item.average_stars,
        peer_group_avg: item.peer_group_avg,
        proposal_count: 0, // TODO: Calculate from historical data
        min_price: 0, // TODO: Calculate from proposals
        max_price: 0, // TODO: Calculate from proposals
        median_price: 0 // TODO: Calculate from proposals
      }));

      return { data: benchmarks, error: null };
    } catch (error: any) {
      console.error("Error fetching market benchmarks:", error);
      return { data: null, error: error.message };
    }
  }

  /**
   * Get all RFPs with proposal status for overview
   */
  static async getRFPsWithProposalStatus(userId: string): Promise<ApiResponse<any[]>> {
    try {
      const { data: rfps, error } = await SupabaseService.query<any>("rfps", {
        select: `
          id,
          status,
          step_data,
          current_step,
          created_at,
          updated_at,
          mandates!rfps_mandate_id_fkey!inner (
            id,
            title,
            description,
            matter_type
          )
        `,
        filters: { user_id: userId },
        orderBy: { column: "updated_at", ascending: false }
      });

      if (error) throw error;

      // Get invitation counts for each RFP
      const rfpIds = (rfps || []).map((rfp: any) => rfp.id);
      const { data: invitations, error: invitationsError } = await SupabaseService.query<any>("rfp_invitations", {
        select: "rfp_id, status",
        filters: { rfp_id: { in: rfpIds } }
      });

      if (invitationsError) throw invitationsError;

      // Enhance RFPs with proposal statistics
      const enhancedRfps = (rfps || []).map((rfp: any) => {
        const rfpInvitations = (invitations || []).filter((inv: any) => inv.rfp_id === rfp.id);
        const submittedCount = rfpInvitations.filter((inv: any) => inv.status === 'submitted').length;
        const totalInvited = rfpInvitations.length;

        return {
          ...rfp,
          mandate: rfp.mandates,
          proposal_stats: {
            total_invited: totalInvited,
            submitted: submittedCount,
            pending: totalInvited - submittedCount,
            completion_rate: totalInvited > 0 ? Math.round((submittedCount / totalInvited) * 100) : 0
          },
          has_proposals: totalInvited > 0
        };
      });

      return { data: enhancedRfps, error: null };
    } catch (error: any) {
      console.error("Error fetching RFPs with proposal status:", error);
      return { data: null, error: error.message };
    }
  }

  /**
   * Helper: Aggregate pricing data from multiple submissions
   */
  private static aggregatePricingData(submissions: any[]): any {
    const totalPricing = submissions.reduce((acc, sub) => {
      const pricing = sub.pricing_data || {};
      if (pricing.fixed_price) {
        acc.total_fixed_price = (acc.total_fixed_price || 0) + Number(pricing.fixed_price);
      }
      if (pricing.hourly_rate) {
        acc.hourly_rates = acc.hourly_rates || [];
        acc.hourly_rates.push(pricing.hourly_rate);
      }
      return acc;
    }, {} as any);

    // Calculate blended rate if hourly rates exist
    if (totalPricing.hourly_rates?.length > 0) {
      totalPricing.blended_rate = totalPricing.hourly_rates.reduce((sum: number, rate: number) => sum + rate, 0) / totalPricing.hourly_rates.length;
    }

    return totalPricing;
  }

  /**
   * Helper: Aggregate question answers from multiple submissions
   */
  private static aggregateQuestionAnswers(submissions: any[]): any {
    return submissions.reduce((acc, sub) => {
      return { ...acc, ...sub.question_answers };
    }, {});
  }
}