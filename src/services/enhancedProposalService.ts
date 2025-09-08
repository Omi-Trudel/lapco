import { supabase } from "@/integrations/supabase/client";
import type { ApiResponse } from "@/types";

export interface WorkPackageDetail {
  id: string;
  title: string;
  description?: string;
  phase_id: string;
  in_scope: string[];
  out_of_scope: string[];
  questions: string[];
  pricing_type: 'festpreis' | 'aufwand';
  pricing_details?: any;
  annahme?: string;
}

export interface AnbieterSubmission {
  anbieter_id: string;
  anbieter_name: string;
  submission_data: {
    [work_package_id: string]: {
      fixed_fee?: number;
      hourly_rates?: { [role: string]: number };
      question_answers?: { [question: string]: string };
      assumptions?: string;
      cap_amount?: number;
      hours_estimate?: number;
      status: 'submitted' | 'draft' | 'not_provided';
    }
  };
  overall_status: 'submitted' | 'draft';
  submitted_at?: string;
}

export interface EnhancedRFPComparison {
  rfp_id: string;
  mandate_title: string;
  matter_type: string;
  phases: Array<{
    id: string;
    name: string;
    position: number;
    work_packages: WorkPackageDetail[];
  }>;
  anbieter_submissions: AnbieterSubmission[];
  selected_anbieter: Array<{
    id: string;
    name: string;
    logo_url?: string;
  }>;
}

export class EnhancedProposalService {
  /**
   * Get detailed RFP comparison data with real anbieter names and work package details
   */
  static async getRFPComparisonData(rfpId: string): Promise<ApiResponse<EnhancedRFPComparison>> {
    try {
      // Get RFP with mandate and template data
      const { data: rfpData, error: rfpError } = await supabase
        .from("rfps")
        .select(`
          id,
          mandate_id,
          step_data,
          mandates!inner (
            id,
            title,
            matter_type,
            template_id
          )
        `)
        .eq("id", rfpId)
        .single();

      if (rfpError) throw rfpError;

      // Get invited anbieter for this RFP
      const { data: invitations, error: invitationsError } = await supabase
        .from("rfp_invitations")
        .select(`
          id,
          anbieter_id,
          status,
          anbieter!inner (
            id,
            name,
            logo_url
          )
        `)
        .eq("rfp_id", rfpId);

      if (invitationsError) throw invitationsError;

      if (!invitations || invitations.length === 0) {
        return { data: null, error: "No anbieter selected for this RFP" };
      }

      // Get phases and work packages from the mandate template
      const { data: phases, error: phasesError } = await supabase
        .from("phases")
        .select(`
          id,
          name,
          position,
          work_packages (
            id,
            title,
            description,
            in_scope,
            out_of_scope,
            questions,
            pricing_type,
            pricing_details,
            annahme
          )
        `)
        .eq("mandate_id", rfpData.mandates.id)
        .order("position");

      if (phasesError) throw phasesError;

      // Get all work package submissions for this RFP
      const invitationIds = invitations.map(inv => inv.id);
      const { data: submissions, error: submissionsError } = await supabase
        .from("external_work_package_submissions")
        .select("*")
        .in("rfp_invitation_id", invitationIds);

      if (submissionsError) throw submissionsError;

      // Transform data into structured format
      const anbieterSubmissions: AnbieterSubmission[] = invitations.map(invitation => {
        const relatedSubmissions = (submissions || []).filter(
          sub => sub.rfp_invitation_id === invitation.id
        );

        // Build submission data by work package
        const submissionData: { [work_package_id: string]: any } = {};
        
        relatedSubmissions.forEach(sub => {
          const pricingData = (sub.pricing_data as any) || {};
          const questionAnswers = (sub.question_answers as any) || {};
          
          submissionData[sub.work_package_id] = {
            fixed_fee: pricingData.fixed_fee ? Number(pricingData.fixed_fee) : undefined,
            hourly_rates: pricingData.hourly_rates || {},
            question_answers: questionAnswers,
            assumptions: pricingData.assumptions || pricingData.annahme,
            cap_amount: pricingData.cap_amount ? Number(pricingData.cap_amount) : undefined,
            hours_estimate: pricingData.hours_estimate ? Number(pricingData.hours_estimate) : undefined,
            status: sub.submitted_at ? 'submitted' : 'draft'
          };
        });

        const hasSubmitted = relatedSubmissions.some(sub => sub.submitted_at);

        return {
          anbieter_id: invitation.anbieter_id,
          anbieter_name: invitation.anbieter.name,
          submission_data: submissionData,
          overall_status: hasSubmitted ? 'submitted' : 'draft',
          submitted_at: hasSubmitted 
            ? relatedSubmissions.find(sub => sub.submitted_at)?.submitted_at 
            : undefined
        };
      });

      // Transform phases data
      const transformedPhases = (phases || []).map(phase => ({
        id: phase.id,
        name: phase.name as string,
        position: phase.position,
        work_packages: (phase.work_packages || []).map(wp => ({
          id: wp.id,
          title: wp.title,
          description: wp.description,
          phase_id: phase.id,
          in_scope: wp.in_scope || [],
          out_of_scope: wp.out_of_scope || [],
          questions: wp.questions || [],
          pricing_type: (wp.pricing_type === 'festpreis' || wp.pricing_type === 'aufwand') ? wp.pricing_type : 'aufwand',
          pricing_details: wp.pricing_details,
          annahme: wp.annahme
        }))
      }));

      const selectedAnbieter = invitations.map(inv => ({
        id: inv.anbieter.id,
        name: inv.anbieter.name,
        logo_url: inv.anbieter.logo_url
      }));

      const comparison: EnhancedRFPComparison = {
        rfp_id: rfpId,
        mandate_title: rfpData.mandates.title,
        matter_type: rfpData.mandates.matter_type || '',
        phases: transformedPhases,
        anbieter_submissions: anbieterSubmissions,
        selected_anbieter: selectedAnbieter
      };

      return { data: comparison, error: null };
    } catch (error: any) {
      console.error("Error fetching enhanced RFP comparison:", error);
      return { data: null, error: error.message };
    }
  }
}