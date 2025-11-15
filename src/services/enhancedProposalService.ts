import { supabase } from "@/integrations/supabase/client";
import { SupabaseService } from './supabaseService';
import type { ApiResponse } from "@/types";
import { isValidUUID } from "@/utils/uuidValidation";
import { ErrorHandler } from '@/utils/errorHandler';
import type { WorkPackageDetail, AnbieterSubmission, EnhancedRFPComparison } from '@/types/proposal';
import { PricingDataBridge } from './PricingDataBridge';

interface TransformedPhase {
  id: string;
  name: string;
  position: number;
  work_packages: any[];
}

export class EnhancedProposalService {
  /**
   * Calculate total proposal amount by summing all pricing values based on template pricing_type
   * This matches the logic in excelStyleProposalService.ts
   */
  private static calculateAnbieterTotal(
    externalSubmissions: any[],
    anbieterId: string,
    phases: TransformedPhase[]
  ): number {
    let total = 0;
    
    // Iterate through all work packages in all phases
    for (const phase of phases) {
      for (const wp of phase.work_packages) {
        const submission = externalSubmissions?.find(sub => 
          sub.rfp_invitations?.anbieter_id === anbieterId && 
          sub.work_package_id === wp.id
        );
        
        if (!submission || submission.status === 'not_provided') continue;
        
        const pricingData = (submission.pricing_data as any) || {};
        // Trust the template's pricing_type
        const pricingType = wp.pricing_type || wp.pricing || 'festpreis';
        
        // Sum based on pricing type
        if (pricingType === 'festpreis') {
          // Fixed price: single value
          const amount = pricingData.fixed_price || pricingData.total_amount || pricingData.festpreis;
          if (amount !== undefined && amount !== null) {
            const numAmount = parseFloat(String(amount));
            if (!isNaN(numAmount) && numAmount > 0) {
              total += numAmount;
            }
          }
        } else if (pricingType === 'cap') {
          // Cap: use cap_amount
          const capAmount = pricingData.cap_amount || pricingData.cap;
          if (capAmount !== undefined && capAmount !== null) {
            const numAmount = parseFloat(String(capAmount));
            if (!isNaN(numAmount) && numAmount > 0) {
              total += numAmount;
            }
          }
        } else {
          // Aufwand: use indicative_amount
          const indicativeAmount = pricingData.indicative_amount || 
                                  pricingData.indikative_gesamtsumme ||
                                  pricingData.total_estimate ||
                                  pricingData.estimated_total;
          if (indicativeAmount !== undefined && indicativeAmount !== null) {
            const numAmount = parseFloat(String(indicativeAmount));
            if (!isNaN(numAmount) && numAmount > 0) {
              total += numAmount;
            }
          }
        }
      }
    }
    
    return total;
  }

  /**
   * Get detailed RFP comparison data using matter template structure and anbieter board responses
   * Uses the matter template attached to the RFP mandate for left column structure
   */
  static async getRFPComparisonData(rfpId: string | null): Promise<ApiResponse<EnhancedRFPComparison>> {
    try {
      // Validate UUID format
      if (!isValidUUID(rfpId)) {
        return { data: null, error: "Invalid or missing RFP ID" };
      }

      // Parallelize independent queries to reduce cascade effects
      const [rfpResult, invitationsResult, boardsResult, submissionsResult] = await Promise.all([
        // Query 1: RFP with mandate data
        SupabaseService.query<any>("rfps", {
          select: `
            id,
            mandate_id,
            mandates!rfps_mandate_id_fkey!inner (
              id,
              title,
              matter_type,
              template_id
            )
          `,
          filters: { id: rfpId }
        }),
        
        // Query 2: RFP invitations
        SupabaseService.query<any>("rfp_invitations", {
          select: `
            id,
            anbieter_id,
            status,
            anbieter!inner (
              id,
              name,
              logo_url
            )
          `,
          filters: { rfp_id: rfpId }
        }),
        
        // Query 3: Anbieter boards
        SupabaseService.query<any>("anbieter_rfp_boards", {
          select: "*, total_festpreis_amount",
          filters: { rfp_id: rfpId }
        }),
        
        // Query 4: External submissions
        supabase
          .from("external_work_package_submissions")
          .select(`
            *,
            external_users!inner (
              id,
              user_id
            ),
            rfp_invitations!inner (
              id,
              anbieter_id,
              rfp_id
            )
          `)
          .eq("rfp_invitations.rfp_id", rfpId)
      ]);

      // Check for errors from parallel queries
      if (rfpResult.error || !rfpResult.data?.[0]) throw rfpResult.error || new Error('RFP not found');
      if (invitationsResult.error) throw invitationsResult.error;
      if (boardsResult.error) throw boardsResult.error;
      if (submissionsResult.error) throw submissionsResult.error;

      const rfpData = rfpResult.data[0];
      const invitations = invitationsResult.data || [];
      const anbieterBoards = boardsResult.data || [];
      const externalSubmissions = submissionsResult.data || [];

      if (invitations.length === 0) {
        return { data: null, error: "No anbieter selected for this RFP" };
      }

      // Get matter template using the template_id from the mandate (separate query to avoid cascades)
      let matterTemplate = null;
      const templateId = rfpData.mandates.template_id;
      
      if (templateId) {
        const { data: templateArray, error: templateError } = await SupabaseService.query<{ phases: any }>("matter_templates", {
          select: "phases",
          filters: { id: templateId }
        });
        
        if (!templateError && templateArray?.[0]) {
          matterTemplate = templateArray[0];
        }
      }

      // Parse template structure (phases and work packages)
      const templatePhases = matterTemplate?.phases as any || { buckets: [], workPackages: [] };
      const buckets = (templatePhases.buckets || []) as any[];
      const workPackages = (templatePhases.workPackages || []) as any[];

      // Transform template structure to our interface format
      const transformedPhases = buckets.map((bucket: any, index: number) => {
        // Find work packages for this phase/bucket using bucket_id
        const phaseWorkPackages = workPackages.filter((wp: any) => 
          wp.bucket_id === bucket.id || wp.phaseId === bucket.id || wp.phase_id === bucket.id
        );
        
        return {
          id: bucket.id || `phase-${index}`,
          name: bucket.title || bucket.name || `Phase ${index + 1}`,
          position: index + 1,
          work_packages: phaseWorkPackages.map((wp: any) => ({
            id: wp.id,
            title: wp.title,
            description: wp.description || '',
            phase_id: bucket.id || `phase-${index}`,
            in_scope: Array.isArray(wp.in_scope) ? wp.in_scope : [],
            out_of_scope: Array.isArray(wp.out_of_scope) ? wp.out_of_scope : [],
            questions: Array.isArray(wp.questions) ? wp.questions : [],
            pricing_type: (wp.fee_model === 'Festpreis' || wp.pricing === 'Festpreis' || wp.pricing_type === 'festpreis') ? 'festpreis' as const : 'aufwand' as const,
            pricing_details: wp.pricing_details,
            annahme: wp.assumptions || wp.annahme
          }))
        };
      });

      // Transform anbieter board responses into structured format
      const anbieterSubmissions: AnbieterSubmission[] = invitations.map(invitation => {
        const anbieterBoard = anbieterBoards?.find(board => board.anbieter_id === invitation.anbieter_id);
        const boardData = (anbieterBoard?.board_data as any) || {};
        const boardWorkPackages = (boardData.work_packages || []) as any[];


        // Build submission data by work package ID
        const submissionData: { [work_package_id: string]: any } = {};
        
        // First, get external submissions for this anbieter
        const anbieterExternalSubmissions = externalSubmissions?.filter(sub => 
          sub.rfp_invitations?.anbieter_id === invitation.anbieter_id
        ) || [];

        // Process external submissions first (they have the latest data)
        anbieterExternalSubmissions.forEach((extSub: any) => {
          const questionAnswers = extSub.question_answers || {};
          const pricingData = (extSub.pricing_data as any) || {};
          
          console.log('Processing external submission for work package:', extSub.work_package_id, 'with pricing data:', pricingData);
          
          let fixedFee: number | undefined;

          // Extract fixed price (field is 'fixed_price', not 'total_amount')
          if (pricingData.fixed_price !== undefined && pricingData.fixed_price !== null) {
            fixedFee = Number(pricingData.fixed_price);
          }

          // Extract hourly rates from external submission pricing data using PricingDataBridge
          let extHourlyRates: { [role: string]: number } = {};
          
          if (pricingData) {
            extHourlyRates = PricingDataBridge.getHourlyRatesForDisplay(pricingData);
            
            // Log pricing format for debugging
            PricingDataBridge.logPricingFormats(pricingData, `ExternalSubmission ${invitation.anbieter.name} WP ${extSub.work_package_id}`);
          }

          submissionData[extSub.work_package_id] = {
            fixed_fee: fixedFee,
            hourly_rates: extHourlyRates,
            question_answers: questionAnswers,
            assumptions: pricingData.assumptions || pricingData.annahme,
            cap_amount: pricingData.cap_amount ? Number(pricingData.cap_amount) : undefined,
            hours_estimate: pricingData.hours_estimate ? Number(pricingData.hours_estimate) : undefined,
            status: extSub.status === 'submitted' ? 'submitted' : 'draft'
          };

          console.log('Mapped external submission for work package:', extSub.work_package_id, {
            fixed_fee: fixedFee,
            hourly_rates: extHourlyRates,
            question_count: Object.keys(questionAnswers).length,
            status: extSub.status
          });
        });

        // Then map anbieter board work packages to submission data (fallback for items not in external submissions)
        boardWorkPackages.forEach((boardWp: any) => {
          // Skip if we already have external submission data for this work package
          if (submissionData[boardWp.id]) {
            return;
          }

          const questionAnswers: { [question: string]: string } = {};
          
          // Extract question answers from board work package
          if (Array.isArray(boardWp.questions)) {
            boardWp.questions.forEach((q: any) => {
              if (q.question && q.answer) {
                questionAnswers[q.question] = q.answer;
              }
            });
          }

          // Extract pricing information using PricingDataBridge for consistency
          const pricingDetails = boardWp.pricing_details || {};
          let fixedFee: number | undefined;
          let hourlyRates: { [role: string]: number } = {};

          if (boardWp.fee_model === 'Festpreis' && pricingDetails.total_amount) {
            fixedFee = Number(pricingDetails.total_amount);
          }

          if (boardWp.fee_model === 'Aufwand') {
            // Use PricingDataBridge to get hourly rates from either format
            hourlyRates = PricingDataBridge.getHourlyRatesForDisplay(pricingDetails);
            
            // Log pricing format for debugging
            PricingDataBridge.logPricingFormats(pricingDetails, `AnbieterBoard ${invitation.anbieter.name} WP ${boardWp.id}`);
          }
          
          submissionData[boardWp.id] = {
            fixed_fee: fixedFee,
            hourly_rates: hourlyRates,
            question_answers: questionAnswers,
            assumptions: boardWp.assumptions || boardWp.annahme,
            cap_amount: pricingDetails.cap_amount ? Number(pricingDetails.cap_amount) : undefined,
            hours_estimate: pricingDetails.hours_estimate ? Number(pricingDetails.hours_estimate) : undefined,
            status: anbieterBoard?.status === 'submitted' ? 'submitted' : 'draft'
          };
        });

        // Determine overall status more robustly - prioritize invitation status first
        let overallStatus: 'submitted' | 'draft' = 'draft';
        let submittedAt: string | undefined = undefined;
        
        // Check invitation status first (this is the authoritative source)
        if (invitation.status === 'submitted') {
          overallStatus = 'submitted';
          submittedAt = anbieterBoard?.updated_at;
        } else if (anbieterBoard) {
          // Fallback to board status if invitation is not submitted
          if (anbieterBoard.status === 'submitted') {
            overallStatus = 'submitted';
            submittedAt = anbieterBoard.updated_at;
          } else if (anbieterBoard.status === 'draft' || anbieterBoard.status === 'in_progress') {
            overallStatus = 'draft';
          }
        }
        // If no anbieter board exists, status remains 'draft' (not started)
        

        return {
          anbieter_id: invitation.anbieter_id,
          anbieter_name: invitation.anbieter.name,
          submission_data: submissionData,
          overall_status: overallStatus,
          submitted_at: submittedAt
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

      const selectedAnbieter = invitations.map(inv => {
        // Calculate total dynamically from submissions instead of using stale database value
        const total = this.calculateAnbieterTotal(
          externalSubmissions,
          inv.anbieter_id,
          transformedPhases
        );
        
        return {
          id: inv.anbieter.id,
          name: inv.anbieter.name,
          logo_url: inv.anbieter.logo_url,
          total_festpreis_amount: total
        };
      });

      const comparison: EnhancedRFPComparison = {
        rfp_id: rfpId,
        mandate_id: rfpData.mandate_id,
        mandate_title: rfpData.mandates.title,
        matter_type: rfpData.mandates.matter_type || '',
        phases: transformedPhases,
        anbieter_submissions: anbieterSubmissions,
        selected_anbieter: selectedAnbieter
      };

      return { data: comparison, error: null };
    } catch (error: any) {
      return { 
        data: null, 
        error: ErrorHandler.handle(error, {
          showToast: false,
          title: "Fehler beim Laden der RFP-Vergleichsdaten",
          description: "Die Daten konnten nicht abgerufen werden."
        }).message 
      };
    }
  }

  /**
   * Accept a proposal for an RFP - Updates mandate status to 'active' and marks proposal as accepted
   */
  static async acceptProposal(rfpId: string, anbieterId: string): Promise<ApiResponse<void>> {
    try {
      console.log('[acceptProposal] Starting', { rfpId, anbieterId });
      
      // Validate UUID formats
      if (!isValidUUID(rfpId)) {
        console.error('[acceptProposal] Invalid RFP ID format:', rfpId);
        return { data: null, error: "Invalid RFP ID format" };
      }
      if (!isValidUUID(anbieterId)) {
        console.error('[acceptProposal] Invalid Anbieter ID format:', anbieterId);
        return { data: null, error: "Invalid Anbieter ID format" };
      }

      console.log('[acceptProposal] UUIDs validated, calling RPC');

      // Call the secure database function that handles all status updates
      const { data, error } = await supabase.rpc('accept_rfp_proposal', {
        _rfp_id: rfpId,
        _anbieter_id: anbieterId
      });

      console.log('[acceptProposal] RPC response:', { data, error });

      if (error) {
        console.error('[acceptProposal] RPC error details:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        });
        throw new Error(error.message || 'Fehler beim Akzeptieren des Angebots');
      }

      // Check if the function returned an error (type cast for JSONB return)
      const result = data as { success: boolean; error?: string } | null;
      console.log('[acceptProposal] Function result:', result);
      
      if (result && !result.success) {
        console.error('[acceptProposal] Function returned error:', result.error);
        throw new Error(result.error || 'Fehler beim Akzeptieren des Angebots');
      }

      console.log('[acceptProposal] Success!');
      return { data: null, error: null };
    } catch (error: any) {
      console.error('[acceptProposal] Caught error:', {
        name: error.name,
        message: error.message,
        stack: error.stack
      });
      
      return { 
        data: null, 
        error: ErrorHandler.handle(error, {
          showToast: false,
          title: "Fehler beim Akzeptieren",
          description: error.message || "Das Angebot konnte nicht akzeptiert werden."
        }).message 
      };
    }
  }

  /**
   * Generate demo RFP comparison data for testing purposes
   */
  static getDemoRFPComparisonData(): Promise<ApiResponse<EnhancedRFPComparison>> {
    const demoData: EnhancedRFPComparison = {
      rfp_id: 'demo',
      mandate_id: 'demo-mandate',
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