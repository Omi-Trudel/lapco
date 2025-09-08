import { supabase } from "@/integrations/supabase/client";
import type { ApiResponse } from "@/types";
import { isValidUUID } from "@/utils/uuidValidation";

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
   * Parses RFP structure from step_data.phases JSON instead of database tables
   */
  static async getRFPComparisonData(rfpId: string | null): Promise<ApiResponse<EnhancedRFPComparison>> {
    try {
      // Validate UUID format
      if (!isValidUUID(rfpId)) {
        console.log("Invalid or missing RFP ID:", rfpId);
        return { data: null, error: "Invalid or missing RFP ID" };
      }

      // Get RFP with mandate and step_data (containing phases structure)
      const { data: rfpData, error: rfpError } = await supabase
        .from("rfps")
        .select(`
          id,
          mandate_id,
          step_data,
          mandates!inner (
            id,
            title,
            matter_type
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

      // Get all work package submissions for this RFP
      const invitationIds = invitations.map(inv => inv.id);
      const { data: submissions, error: submissionsError } = await supabase
        .from("external_work_package_submissions")
        .select("*")
        .in("rfp_invitation_id", invitationIds);

      if (submissionsError) throw submissionsError;

      // Parse phases structure from step_data JSON
      const stepData = rfpData.step_data as any;
      const phasesFromJSON = stepData?.phases || [];

      console.log("Step data phases:", phasesFromJSON);
      console.log("Submissions:", submissions);

      // Transform JSON phases to our interface format
      const transformedPhases = phasesFromJSON.map((phase: any, index: number) => ({
        id: phase.id || `phase-${index}`,
        name: phase.name || phase.title || `Phase ${index + 1}`,
        position: index + 1,
        work_packages: (phase.work_packages || []).map((wp: any) => ({
          id: wp.id,
          title: wp.title,
          description: wp.description,
          phase_id: phase.id || `phase-${index}`,
          in_scope: Array.isArray(wp.in_scope) ? wp.in_scope : [],
          out_of_scope: Array.isArray(wp.out_of_scope) ? wp.out_of_scope : [],
          questions: Array.isArray(wp.questions) ? wp.questions : [],
          pricing_type: (wp.pricing_type === 'festpreis' || wp.pricing_type === 'aufwand') ? wp.pricing_type : 'aufwand',
          pricing_details: wp.pricing_details,
          annahme: wp.annahme
        }))
      }));

      // Transform submissions into structured format
      const anbieterSubmissions: AnbieterSubmission[] = invitations.map(invitation => {
        const relatedSubmissions = (submissions || []).filter(
          sub => sub.rfp_invitation_id === invitation.id
        );

        // Build submission data by work package ID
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

      // Add 'not_provided' status for work packages without submissions
      anbieterSubmissions.forEach(anbieterSubmission => {
        transformedPhases.forEach(phase => {
          phase.work_packages.forEach(wp => {
            if (!anbieterSubmission.submission_data[wp.id]) {
              anbieterSubmission.submission_data[wp.id] = {
                status: 'not_provided'
              };
            }
          });
        });
      });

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

      console.log("Final comparison data:", comparison);
      return { data: comparison, error: null };
    } catch (error: any) {
      console.error("Error fetching enhanced RFP comparison:", error);
      return { data: null, error: error.message };
    }
  }

  /**
   * Generate demo RFP comparison data for testing purposes
   */
  static getDemoRFPComparisonData(): Promise<ApiResponse<EnhancedRFPComparison>> {
    const demoData: EnhancedRFPComparison = {
      rfp_id: 'demo',
      mandate_title: 'Demo M&A Transaction - Strategic Acquisition',
      matter_type: 'M&A Transaction',
      phases: [
        {
          id: 'phase-1',
          name: 'Due Diligence',
          position: 1,
          work_packages: [
            {
              id: 'wp-1',
              title: 'Legal Due Diligence',
              description: 'Comprehensive legal review of target company',
              phase_id: 'phase-1',
              in_scope: ['Corporate structure review', 'Contract analysis', 'Compliance audit'],
              out_of_scope: ['Tax advisory', 'IT due diligence'],
              questions: ['What is your estimated timeline?', 'What resources will be dedicated?'],
              pricing_type: 'aufwand',
              annahme: 'Standard due diligence scope'
            }
          ]
        },
        {
          id: 'phase-2',
          name: 'Transaction Documentation',
          position: 2,
          work_packages: [
            {
              id: 'wp-2',
              title: 'Purchase Agreement',
              description: 'Draft and negotiate main transaction documents',
              phase_id: 'phase-2',
              in_scope: ['SPA drafting', 'Disclosure schedules', 'Closing conditions'],
              out_of_scope: ['Financing documents'],
              questions: ['Experience with similar transactions?', 'Negotiation strategy?'],
              pricing_type: 'festpreis'
            }
          ]
        }
      ],
      anbieter_submissions: [
        {
          anbieter_id: 'anbieter-1',
          anbieter_name: 'Global Legal Partners',
          submission_data: {
            'wp-1': {
              hourly_rates: { 'Partner': 850, 'Senior Associate': 450, 'Associate': 280 },
              question_answers: { 
                'What is your estimated timeline?': '6-8 weeks for comprehensive review',
                'What resources will be dedicated?': '1 Partner, 2 Senior Associates, 1 Associate'
              },
              hours_estimate: 120,
              status: 'submitted'
            },
            'wp-2': {
              fixed_fee: 75000,
              question_answers: {
                'Experience with similar transactions?': '15+ M&A transactions in past 2 years',
                'Negotiation strategy?': 'Collaborative approach with clear milestone tracking'
              },
              status: 'submitted'
            }
          },
          overall_status: 'submitted',
          submitted_at: '2024-01-15T10:30:00Z'
        },
        {
          anbieter_id: 'anbieter-2',
          anbieter_name: 'Corporate Excellence LLC',
          submission_data: {
            'wp-1': {
              hourly_rates: { 'Partner': 800, 'Senior Associate': 420, 'Associate': 250 },
              question_answers: { 
                'What is your estimated timeline?': '4-6 weeks with dedicated team',
                'What resources will be dedicated?': '1 Partner, 3 Senior Associates'
              },
              hours_estimate: 100,
              status: 'submitted'
            },
            'wp-2': {
              fixed_fee: 65000,
              question_answers: {
                'Experience with similar transactions?': '20+ transactions, specialist in tech M&A',
                'Negotiation strategy?': 'Aggressive but fair, focus on deal certainty'
              },
              status: 'submitted'
            }
          },
          overall_status: 'submitted',
          submitted_at: '2024-01-14T14:20:00Z'
        },
        {
          anbieter_id: 'anbieter-3',
          anbieter_name: 'Boutique Advisory',
          submission_data: {},
          overall_status: 'draft'
        }
      ],
      selected_anbieter: [
        { id: 'anbieter-1', name: 'Global Legal Partners' },
        { id: 'anbieter-2', name: 'Corporate Excellence LLC' },
        { id: 'anbieter-3', name: 'Boutique Advisory' }
      ]
    };

    return Promise.resolve({ data: demoData, error: null });
  }
}