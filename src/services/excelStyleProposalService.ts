import { supabase } from "@/integrations/supabase/client";
import { SupabaseService } from './supabaseService';
import type { ApiResponse } from "@/types";
import { isValidUUID } from "@/utils/uuidValidation";
import { ErrorHandler } from '@/utils/errorHandler';
import type { TableRow, AnbieterColumn, ExcelStyleTableData } from '@/types/proposal';
import { RateCardComparisonService } from './rateCardComparisonService';
import { SENIORITY_LEVELS } from '@/constants/seniorityLevels';

export class ExcelStyleProposalService {
  /**
   * Get flattened table data with hierarchical structure for Excel-style display
   */
  static async getExcelStyleTableData(rfpId: string | null): Promise<ApiResponse<ExcelStyleTableData>> {
    try {
      console.log('[ExcelStyleProposalService] start getExcelStyleTableData', { rfpId });
      // Validate UUID format
      if (!isValidUUID(rfpId)) {
        console.warn('[ExcelStyleProposalService] invalid RFP ID');
        return { data: null, error: "Invalid or missing RFP ID" };
      }

      // Get RFP with mandate data to find the associated template
      const { data: rfpDataArray, error: rfpError } = await SupabaseService.query<any>("rfps", {
        select: `
          id,
          mandate_id,
          mandates!inner (
            id,
            title,
            matter_type,
            template_id
          )
        `,
        filters: { id: rfpId }
      });

      if (rfpError || !rfpDataArray?.[0]) throw rfpError || new Error('RFP not found');
      const rfpData = rfpDataArray[0];

      console.log('[ExcelStyleProposalService] rfp loaded', { rfpId: rfpData?.id, mandate: rfpData?.mandates?.id, title: rfpData?.mandates?.title });

      // Get invited anbieter for this RFP
      const { data: invitations, error: invitationsError } = await SupabaseService.query<any>("rfp_invitations", {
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
      });

      console.log('[ExcelStyleProposalService] invitations fetched', { count: invitations?.length || 0 });

      if (invitationsError) throw invitationsError;

      if (!invitations || invitations.length === 0) {
        console.warn('[ExcelStyleProposalService] no invitations found for this RFP');
      }

      // Get anbieter board data
      const { data: anbieterBoards, error: boardsError } = await SupabaseService.query<any>("anbieter_rfp_boards", {
        select: "*, total_festpreis_amount",
        filters: { rfp_id: rfpId }
      });

      console.log('[ExcelStyleProposalService] boards fetched', { count: anbieterBoards?.length || 0 });

      if (boardsError) throw boardsError;

      // Fetch rate cards for all invited anbieter (for rate compliance check)
      // MVP: Hard-code jurisdiction to 'Germany'
      const jurisdiction = 'Deutschland';
      
      const { data: rateCards, error: rateCardsError } = await supabase
        .from('anbieter_rate_cards')
        .select('anbieter_id, seniority_level, hourly_rate, organization_id, matter_type, jurisdiction')
        .in('anbieter_id', invitations?.map(inv => inv.anbieter_id) || [])
        .eq('matter_type', rfpData.mandates?.matter_type || 'contract')
        .eq('jurisdiction', jurisdiction as any)
        .order('organization_id', { ascending: false }); // Prioritize org-specific rates

      if (rateCardsError) {
        console.warn('[ExcelStyleProposalService] rate card fetch failed', rateCardsError);
      } else {
        console.log('[ExcelStyleProposalService] rate cards query params', {
          matterType: rfpData.mandates?.matter_type,
          jurisdiction,
          anbieterCount: invitations?.length || 0
        });
      }

      // Build rate card lookup map: {anbieter_id: {seniority_level: hourly_rate}}
      const rateCardMap = new Map<string, Map<string, number>>();
      (rateCards || []).forEach(card => {
        if (!rateCardMap.has(card.anbieter_id)) {
          rateCardMap.set(card.anbieter_id, new Map());
        }
        // Normalize the seniority_level key to match SENIORITY_LEVELS.key format
        // "Equity Partner" → "equity_partner", "Associate 1" → "associate_1"
        const normalizedKey = card.seniority_level
          .toLowerCase()
          .replace(/\s+/g, '_');
        
        rateCardMap.get(card.anbieter_id)!.set(normalizedKey, card.hourly_rate);
      });

      console.log('[ExcelStyleProposalService] rate cards loaded', { 
        matterType: rfpData.mandates?.matter_type,
        jurisdiction,
        anbieterCount: rateCardMap.size, 
        anbieterIds: Array.from(rateCardMap.keys()),
        totalRates: Array.from(rateCardMap.values()).reduce((sum, map) => sum + map.size, 0)
      });

      // Diagnostic: Log normalized rate card keys for each anbieter
      rateCardMap.forEach((rateMap, anbieterId) => {
        console.log(`[Rate Card Diagnostic] Anbieter ${anbieterId}:`, {
          normalizedKeys: Array.from(rateMap.keys()),
          rates: Object.fromEntries(rateMap.entries())
        });
      });

      // Get external work package submissions
      const { data: externalSubmissions, error: submissionsError } = await supabase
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
        .eq("rfp_invitations.rfp_id", rfpId);

      console.log('[ExcelStyleProposalService] external submissions fetched', { count: externalSubmissions?.length || 0 });

      if (submissionsError) throw submissionsError;

      // Derive structure from anbieter board_data
      const submittedIds = invitations
        .filter((inv) => inv.status === 'submitted')
        .map((inv) => inv.anbieter_id);

      let structureBoard = (anbieterBoards || []).find((b: any) => submittedIds.includes(b.anbieter_id));
      if (!structureBoard) {
        structureBoard = (anbieterBoards || []).find((b: any) => {
          const bd = (b?.board_data as any) || {};
          const hasPhases = Array.isArray(bd.phases) && bd.phases.length > 0;
          const hasBuckets = Array.isArray(bd.buckets) && bd.buckets.length > 0;
          const hasWorkPackages = Array.isArray(bd.work_packages) && bd.work_packages.length > 0;
          return hasPhases || hasBuckets || hasWorkPackages;
        }) || (anbieterBoards || [])[0];
      }

      const structureData = ((structureBoard?.board_data as any) || {}) as any;
      const buckets = (structureData.phases || structureData.buckets || []) as any[];
      const workPackages = (structureData.work_packages || structureData.workPackages || []) as any[];
      
      console.log('[ExcelStyleProposalService] structure derived', {
        buckets: buckets.length,
        workPackages: workPackages.length
      });

      // Find anbieter with at least one external submission
      const anbietersWithSubmissions = new Set(
        externalSubmissions?.map(sub => sub.rfp_invitations?.anbieter_id).filter(Boolean) || []
      );

      console.log('[ExcelStyleProposalService] anbieter with submissions', Array.from(anbietersWithSubmissions));

      // Build anbieter columns only for those with submissions
      let anbieterColumns: AnbieterColumn[] = [];
      if (invitations && invitations.length > 0) {
        anbieterColumns = invitations
          .filter(invitation => anbietersWithSubmissions.has(invitation.anbieter_id))
          .map(invitation => {
            return {
              id: invitation.anbieter_id,
              name: invitation.anbieter?.name || 'Anbieter',
              logo_url: invitation.anbieter?.logo_url,
              overall_status: invitation.status === 'submitted' ? 'submitted' : 'draft',
              total_festpreis_amount: this.calculateAnbieterTotal(
                externalSubmissions, 
                invitation.anbieter_id, 
                workPackages
              )
            };
          });
      } else {
        const uniqueIds = Array.from(anbietersWithSubmissions);
        if (uniqueIds.length > 0) {
          const { data: anbieterList } = await SupabaseService.query<any>('anbieter', {
            select: 'id, name, logo_url',
            filters: { id: { in: uniqueIds } }
          });
          anbieterColumns = (anbieterList || uniqueIds.map(id => ({ id, name: 'Anbieter', logo_url: null }))).map((a: any) => {
            return {
              id: a.id,
              name: a.name,
              logo_url: a.logo_url,
              overall_status: 'draft',
              total_festpreis_amount: this.calculateAnbieterTotal(
                externalSubmissions, 
                a.id, 
                workPackages
              )
            };
          });
        }
      }

      console.log('[ExcelStyleProposalService] anbieter columns built', { count: anbieterColumns.length, names: anbieterColumns.map(a => a.name) });

      // Build flat row structure
      const rows: TableRow[] = [];

      buckets.forEach((bucket, bucketIndex) => {
        // Phase row (Level 0)
        const phaseId = bucket.id || `phase-${bucketIndex}`;
        const phaseRow: TableRow = {
          id: phaseId,
          type: 'phase',
          level: 0,
          parent_id: null,
          title: bucket.title || bucket.name || `Phase ${bucketIndex + 1}`,
          description: bucket.description,
          expandable: true,
          anbieter_data: anbieterColumns.map(anbieter => {
            const invitation = invitations.find(inv => inv.anbieter_id === anbieter.id);
            return {
              status: invitation?.status === 'submitted' ? 'submitted' as const : 
                     invitation?.status === 'pending' ? 'draft' as const : 'not_provided' as const
            };
          })
        };
        rows.push(phaseRow);

        // Find work packages for this phase
        const phaseWorkPackages = workPackages.filter((wp: any) => 
          wp.bucket_id === bucket.id || wp.phaseId === bucket.id || wp.phase_id === bucket.id
        );

        // Matrix approach: Show ALL work packages for ALL anbieter with submissions
        phaseWorkPackages.forEach((wp: any) => {
          // Extract pricing type from work package
          const workPackagePricingType = wp.pricing_type || wp.pricing || 'festpreis';
          
          // 🔥 CONSISTENCY CHECK: Ensure pricing and fee_model match pricing_type
          let actualPricingType = workPackagePricingType;
          
          // Check if there's inconsistency between pricing_type and pricing/fee_model
          if (wp.pricing_type === 'cap' && (wp.pricing === 'Aufwand' || wp.fee_model === 'Aufwand')) {
            console.warn(`[ExcelStyleProposalService] WP "${wp.title}" has pricing_type='cap' but pricing/fee_model='Aufwand'. Correcting display.`);
            actualPricingType = 'cap';
          }
          
          // Trust the template's pricing_type as the single source of truth
          // No auto-detection needed - the template defines the pricing structure
          
          // Work Package row (Level 1) - Matrix approach: show for ALL anbieter with submissions
          const wpId = wp.id;
          const workPackageRow: TableRow = {
            id: wpId,
            type: 'work_package',
            level: 1,
            parent_id: phaseId,
            title: wp.title,
            description: wp.description,
            expandable: true,
            anbieter_data: anbieterColumns.map(anbieter => {
              const externalSubmission = externalSubmissions?.find(sub => {
                const anbieterId = sub.rfp_invitations?.anbieter_id || (sub as any).anbieter_id;
                return anbieterId === anbieter.id && sub.work_package_id === wp.id;
              });

              // Always show data for anbieter with submissions, "nicht angegeben" for missing data
              if (externalSubmission && (
                externalSubmission.status === 'final' || 
                externalSubmission.status === 'draft' || 
                externalSubmission.status === 'submitted'
              )) {
                const pricingData = (externalSubmission.pricing_data as any) || {};
                
                const hasFixedPrice = pricingData.fixed_price !== undefined || 
                                     pricingData.total_amount !== undefined ||
                                     pricingData.festpreis !== undefined;
                
                const hasHourlyRates = Object.keys(pricingData).some(key => 
                  key.startsWith('rate_') || 
                  ['equity_partner', 'partner', 'counsel', 'senior_associate', 'associate'].includes(key)
                );
                
                // Generate pricing summary based on template pricing_type
                let pricingSummary = '';
                if (actualPricingType === 'festpreis') {
                  // Fixed price: single value
                  const amount = pricingData.fixed_price || pricingData.festpreis || pricingData.total_amount;
                  if (amount !== undefined && amount !== null) {
                    pricingSummary = `Festpreis: €${Number(amount).toLocaleString('de-DE')}`;
                  } else {
                    pricingSummary = 'Festpreis: nicht angegeben';
                  }
                } else if (actualPricingType === 'cap') {
                  // Cap: hourly rates up to a cap amount
                  const capAmount = pricingData.cap_amount || pricingData.cap;
                  if (capAmount !== undefined && capAmount !== null) {
                    pricingSummary = `Cap: €${Number(capAmount).toLocaleString('de-DE')}`;
                  } else {
                    pricingSummary = 'Cap: nicht angegeben';
                  }
                } else {
                  // Aufwand: hourly rates with optional indicative total
                  if (pricingData.indicative_amount !== undefined && pricingData.indicative_amount !== null) {
                    pricingSummary = `Aufwand: ~€${Number(pricingData.indicative_amount).toLocaleString('de-DE')}`;
                  } else if (Object.keys(pricingData).some(key => key.includes('rate') || key.includes('stundensatz'))) {
                    pricingSummary = 'Aufwand (Stundensätze)';
                  } else {
                    pricingSummary = 'nicht angegeben';
                  }
                }
                
                return {
                  pricing_summary: pricingSummary,
                  status: externalSubmission.status === 'final' ? 'submitted' as const : 'draft' as const
                };
              }

              // Show "nicht angegeben" for anbieter with submissions but no data for this work package
              return {
                pricing_summary: 'nicht angegeben',
                status: 'not_provided' as const
              };
            })
          };
          rows.push(workPackageRow);

          // Questions discovery - only from external submissions
          const allQuestions = this.discoverAllQuestionsFromSubmissions(wp, externalSubmissions, anbieterColumns);
          
          if (allQuestions.length > 0) {
            const questionsId = `${wpId}_questions`;
            const questionsRow: TableRow = {
              id: questionsId,
              type: 'questions',
              level: 2,
              parent_id: wpId,
              title: 'Fragen',
              expandable: true,
              anbieter_data: anbieterColumns.map(() => ({ text: '' }))
            };
            rows.push(questionsRow);

            // Individual questions (Level 3)
            allQuestions.forEach((question: any, qIndex: number) => {
              const questionId = `${questionsId}_${question.id || qIndex}`;
              
              const questionRow: TableRow = {
                id: questionId,
                type: 'question_item',
                level: 3,
                parent_id: questionsId,
                title: question.text || question,
                expandable: false,
              anbieter_data: anbieterColumns.map(anbieter => {
                // Question answer extraction - only from external submissions
                const answerText = this.extractQuestionAnswerFromSubmissions(
                  externalSubmissions, 
                  anbieter.id, 
                  wp.id, 
                  question
                );
                
                const invitation = invitations.find(inv => inv.anbieter_id === anbieter.id);
                
                return {
                  text: answerText || 'nicht angegeben',
                  status: invitation?.status === 'submitted' ? 'submitted' as const : 
                         invitation?.status ? 'draft' as const : 'not_provided' as const
                };
              })
              };
              rows.push(questionRow);
            });
          }

          // Comments section (Level 2)
          const commentsId = `${wpId}_comments`;
          const commentsRow: TableRow = {
            id: commentsId,
            type: 'comments',
            level: 2,
            parent_id: wpId,
            title: 'Annahmen/Kommentare',
            expandable: false,
            anbieter_data: anbieterColumns.map(anbieter => {
              const invitation = invitations.find(inv => inv.anbieter_id === anbieter.id);

              const externalSubmission = externalSubmissions?.find(sub => 
                sub.rfp_invitations?.anbieter_id === anbieter.id && 
                sub.work_package_id === wp.id
              );

              // Comment extraction - only from external submissions
              let commentText = '';
              
              if (externalSubmission && (externalSubmission.status === 'final' || externalSubmission.status === 'draft' || externalSubmission.status === 'submitted')) {
                const pricingData = (externalSubmission.pricing_data as any) || {};
                commentText = pricingData.comments || pricingData.assumptions || '';
              }
              
              return {
                text: commentText || 'nicht angegeben',
                status: invitation?.status === 'submitted' ? 'submitted' as const : 
                       invitation?.status ? 'draft' as const : 'not_provided' as const
              };
            })
          };
          rows.push(commentsRow);

          // Pricing section (Level 2)
          const pricingId = `${wpId}_pricing`;
          const pricingRow: TableRow = {
            id: pricingId,
            type: 'pricing',
            level: 2,
            parent_id: wpId,
            title: 'Preisgestaltung',
            expandable: true,
            anbieter_data: anbieterColumns.map(() => ({ text: '' }))
          };
          rows.push(pricingRow);

          // Fixed Price item (Level 3) - Only show for non-Aufwand pricing types
          if (actualPricingType !== 'aufwand') {
            const fixedPriceRow: TableRow = {
              id: `${pricingId}_fixed`,
              type: 'pricing_item',
              level: 3,
              parent_id: pricingId,
              title: 'Festpreis',
              expandable: false,
              anbieter_data: anbieterColumns.map(anbieter => {
                const externalSubmission = externalSubmissions?.find(sub => 
                  sub.rfp_invitations?.anbieter_id === anbieter.id && 
                  sub.work_package_id === wp.id
                );

                let fixedPrice = null;
                let rate = '';

                // Fixed price extraction - only from external submissions
                if (externalSubmission && (externalSubmission.status === 'final' || externalSubmission.status === 'draft' || externalSubmission.status === 'submitted')) {
                  const pricingData = (externalSubmission.pricing_data as any) || {};
                  fixedPrice = pricingData.fixed_price || pricingData.total_amount || pricingData.festpreis;
                }

                if (fixedPrice !== null && fixedPrice !== undefined) {
                  rate = `€${Number(fixedPrice).toLocaleString('de-DE')}`;
                }

                const invitation = invitations.find(inv => inv.anbieter_id === anbieter.id);
                return {
                  fixedPrice: fixedPrice,
                  rate: rate,
                  status: invitation?.status === 'submitted' ? 'submitted' as const : 
                         invitation?.status ? 'draft' as const : 'not_provided' as const
                };
              })
            };
            rows.push(fixedPriceRow);
          }

          // Cap Amount item (Level 3) - Only show for Cap pricing type
          if (actualPricingType === 'cap') {
            const capRow: TableRow = {
              id: `${pricingId}_cap`,
              type: 'pricing_item',
              level: 3,
              parent_id: pricingId,
              title: 'Cap',
              expandable: false,
              anbieter_data: anbieterColumns.map(anbieter => {
                const externalSubmission = externalSubmissions?.find(sub => 
                  sub.rfp_invitations?.anbieter_id === anbieter.id && 
                  sub.work_package_id === wp.id
                );

                let capAmount = null;
                let rate = '';

                // Cap amount extraction - only from external submissions
                if (externalSubmission && (externalSubmission.status === 'final' || externalSubmission.status === 'draft' || externalSubmission.status === 'submitted')) {
                  const pricingData = (externalSubmission.pricing_data as any) || {};
                  capAmount = pricingData.cap_amount || pricingData.cap;
                }

                if (capAmount !== null && capAmount !== undefined) {
                  rate = `€${Number(capAmount).toLocaleString('de-DE')}`;
                }

                const invitation = invitations.find(inv => inv.anbieter_id === anbieter.id);
                return {
                  capAmount: capAmount,
                  rate: rate,
                  status: invitation?.status === 'submitted' ? 'submitted' as const : 
                         invitation?.status ? 'draft' as const : 'not_provided' as const
                };
              })
            };
            rows.push(capRow);
          }

          // Hourly rates items (Level 3) - Use standardized 11-level seniority structure
          const roles = SENIORITY_LEVELS.map(level => level.label);
          roles.forEach(role => {
            const roleRow: TableRow = {
              id: `${pricingId}_${role.toLowerCase().replace(/\s+/g, '_')}`,
              type: 'pricing_item',
              level: 3,
              parent_id: pricingId,
              title: role,
              expandable: false,
              anbieter_data: anbieterColumns.map(anbieter => {
                const externalSubmission = externalSubmissions?.find(sub => 
                  sub.rfp_invitations?.anbieter_id === anbieter.id && 
                  sub.work_package_id === wp.id
                );

                let rate = '';
                let hourlyRate = null;

                // Hourly rate extraction - only from external submissions
                if (externalSubmission && (externalSubmission.status === 'final' || externalSubmission.status === 'draft' || externalSubmission.status === 'submitted')) {
                  const pricingData = (externalSubmission.pricing_data as any) || {};
                  
                  // Map label to correct key for proper data extraction
                  const seniorityConfig = SENIORITY_LEVELS.find(s => s.label === role);
                  const correctKey = seniorityConfig?.key || role.toLowerCase().replace(/\s+/g, '_');
                  
                  // Try multiple rate key formats with correct mapping
                  hourlyRate = pricingData[`rate_${correctKey}`] ||  // Standard: rate_associate_8
                              pricingData[correctKey] ||              // Fallback: associate_8
                              pricingData[role] ||                    // Legacy: "Associate 8"
                              null;
                }

                if (hourlyRate !== null && hourlyRate !== undefined && hourlyRate !== '') {
                  rate = `€${Number(hourlyRate).toLocaleString('de-DE')}`;
                }

                // Rate card compliance check - use correct key for rate card lookup
                const seniorityConfig = SENIORITY_LEVELS.find(s => s.label === role);
                const correctKey = seniorityConfig?.key || role.toLowerCase().replace(/\s+/g, '_');
                const numericBidRate = hourlyRate !== null && hourlyRate !== undefined && hourlyRate !== '' ? Number(hourlyRate) : null;
                let cardRate = null;
                let comparisonResult = null;

                const anbieterRateCard = rateCardMap.get(anbieter.id);
                if (anbieterRateCard && numericBidRate !== null) {
                  cardRate = anbieterRateCard.get(correctKey) || null;
                  if (cardRate !== null) {
                    comparisonResult = RateCardComparisonService.compareRateWithCard(numericBidRate, cardRate);
                    
                    // Diagnostic: Log each rate comparison
                    console.log(`[Rate Comparison] ${anbieter.name} - ${role}:`, {
                      role,
                      correctKey,
                      bidRate: numericBidRate,
                      cardRate,
                      comparisonResult,
                      availableKeys: Array.from(anbieterRateCard.keys())
                    });
                  }
                }

                const invitation = invitations.find(inv => inv.anbieter_id === anbieter.id);
                return {
                  hourlyRate: hourlyRate,
                  rate: rate,
                  status: invitation?.status === 'submitted' ? 'submitted' as const : 
                         invitation?.status ? 'draft' as const : 'not_provided' as const,
                  bidRate: numericBidRate,
                  rateCardRate: cardRate,
                  comparisonResult: comparisonResult
                };
              })
            };
            rows.push(roleRow);
          });

          // Indicative Amount item (Level 3) - Only show for Aufwand pricing types
          if (actualPricingType === 'aufwand') {
            const indicativeAmountRow: TableRow = {
              id: `${pricingId}_indicative_amount`,
              type: 'pricing_item',
              level: 3,
              parent_id: pricingId,
              title: 'Indikative Gesamtsumme',
              description: 'Geschätzter Gesamtbetrag basierend auf Stundensätzen',
              expandable: false,
              anbieter_data: anbieterColumns.map(anbieter => {
                const externalSubmission = externalSubmissions?.find(sub => 
                  sub.rfp_invitations?.anbieter_id === anbieter.id && 
                  sub.work_package_id === wp.id
                );

                let estimatedTotal = null;
                let rate = '';

                // Indicative amount extraction - check multiple field names
                if (externalSubmission && (externalSubmission.status === 'final' || externalSubmission.status === 'draft' || externalSubmission.status === 'submitted')) {
                  const pricingData = (externalSubmission.pricing_data as any) || {};
                  estimatedTotal = pricingData.indicative_amount || 
                                  pricingData.indikative_gesamtsumme ||
                                  pricingData.total_estimate ||
                                  pricingData.estimated_total;
                }

                if (estimatedTotal !== null && estimatedTotal !== undefined && estimatedTotal !== '') {
                  rate = `€${Number(estimatedTotal).toLocaleString('de-DE')}`;
                }

                const invitation = invitations.find(inv => inv.anbieter_id === anbieter.id);
                return {
                  estimatedTotal: estimatedTotal,
                  rate: rate,
                  status: invitation?.status === 'submitted' ? 'submitted' as const : 
                         invitation?.status ? 'draft' as const : 'not_provided' as const
                };
              })
            };
            rows.push(indicativeAmountRow);
          }
        });
      });

      const result: ExcelStyleTableData = {
        rfp_id: rfpId,
        mandate_title: rfpData.mandates?.title || 'Unbenanntes Mandat',
        matter_type: rfpData.mandates?.matter_type || 'Unbekannt',
        anbieter_columns: anbieterColumns,
        rows: rows
      };

      console.log('[ExcelStyleProposalService] table data built', {
        rfpId,
        anbieterCount: anbieterColumns.length,
        totalRows: rows.length,
        phaseCount: rows.filter(r => r.type === 'phase').length,
        workPackageCount: rows.filter(r => r.type === 'work_package').length,
        questionCount: rows.filter(r => r.type === 'question_item').length
      });

      return { data: result, error: null };
    } catch (error) {
      console.error('[ExcelStyleProposalService] Error:', error);
      return { data: null, error: error instanceof Error ? error.message : 'Unknown error occurred' };
    }
  }

  /**
   * Calculate total proposal amount including:
   * - Fixed price work packages
   * - Cap amounts
   * - Indicative totals from hourly rate work packages
   */
  static calculateAnbieterTotal(
    externalSubmissions: any[],
    anbieterId: string,
    workPackages: any[]
  ): number {
    let total = 0;
    
    workPackages.forEach(wp => {
      const submission = externalSubmissions?.find(sub => 
        sub.rfp_invitations?.anbieter_id === anbieterId && 
        sub.work_package_id === wp.id
      );
      
      if (!submission || submission.status === 'not_provided') return;
      
      const pricingData = (submission.pricing_data as any) || {};
      const wpPricingType = wp.pricing_type || wp.pricing || 'festpreis';
      
      // 🔥 AUTO-DETECT: Check if submission has cap_amount even if pricing_type says 'aufwand'
      let actualPricingType = wpPricingType;
      if (pricingData.cap_amount && wpPricingType === 'aufwand') {
        actualPricingType = 'cap';
      }
      
      // 1. Cap-Pricing: Add cap_amount
      if (actualPricingType === 'cap' && pricingData.cap_amount) {
        const capAmount = parseFloat(pricingData.cap_amount);
        if (!isNaN(capAmount)) {
          total += capAmount;
          console.log(`[Total Calc] WP ${wp.id} (Cap): +${capAmount}`);
        }
      }
      // 2. Festpreis: Add fixed_fee
      else if (actualPricingType === 'festpreis') {
        const fixedFee = pricingData.fixed_price || 
                         pricingData.total_amount || 
                         pricingData.festpreis;
        if (fixedFee) {
          const amount = parseFloat(fixedFee);
          if (!isNaN(amount)) {
            total += amount;
            console.log(`[Total Calc] WP ${wp.id} (Festpreis): +${amount}`);
          }
        }
      }
      // 3. Aufwand: Add indicative_amount or calculate from hours×rates
      else if (actualPricingType === 'aufwand') {
        let indicativeTotal = pricingData.indicative_amount || 
                             pricingData.indikative_gesamtsumme ||
                             pricingData.total_estimate ||
                             pricingData.estimated_total;
        
        // If no pre-calculated indicative_amount, calculate from hours and rates
        if (!indicativeTotal || indicativeTotal === 0) {
          indicativeTotal = 0;
          SENIORITY_LEVELS.forEach(level => {
            const hours = parseFloat(pricingData[`hours_${level.key}`] || '0');
            const rate = parseFloat(pricingData[`rate_${level.key}`] || '0');
            indicativeTotal += hours * rate;
          });
        }
        
        if (indicativeTotal > 0) {
          total += indicativeTotal;
          console.log(`[Total Calc] WP ${wp.id} (Aufwand): +${indicativeTotal}`);
        }
      }
    });
    
    console.log(`[Total Calc] Anbieter ${anbieterId}: Total = ${total}`);
    return total;
  }

  // Question discovery from external submissions only
  static discoverAllQuestionsFromSubmissions(workPackage: any, externalSubmissions: any[], anbieterColumns: AnbieterColumn[]): any[] {
    const questionsMap = new Map();
    
    // Start with template questions
    if (workPackage.questions && Array.isArray(workPackage.questions)) {
      workPackage.questions.forEach((q: any, index: number) => {
        const questionData = typeof q === 'object' ? q : { text: q };
        const questionId = questionData.id || `template_${index}`;
        
        questionsMap.set(questionId, {
          id: questionId,
          text: questionData.text || q,
          type: questionData.type || 'text',
          source: 'template'
        });
      });
    }

    // Discover questions from external submissions only
    anbieterColumns.forEach(anbieter => {
      const submission = externalSubmissions?.find(sub => 
        sub.rfp_invitations?.anbieter_id === anbieter.id && 
        sub.work_package_id === workPackage.id
      );
      
      if (submission?.question_answers) {
        Object.entries(submission.question_answers).forEach(([questionKey, answer]) => {
          if (!questionsMap.has(questionKey) && answer !== null && answer !== undefined && answer !== '') {
            questionsMap.set(questionKey, {
              id: questionKey,
              text: this.inferQuestionText(questionKey),
              type: this.inferQuestionType(answer),
              source: 'submission'
            });
          }
        });
      }
    });

    console.log('[ExcelStyleProposalService] Questions discovered from submissions only:', {
      workPackageId: workPackage.id,
      templateQuestions: workPackage.questions?.length || 0,
      totalQuestions: questionsMap.size,
      questionIds: Array.from(questionsMap.keys())
    });

    return Array.from(questionsMap.values());
  }

  static inferQuestionText(questionKey: string): string {
    return questionKey
      .replace(/[_-]/g, ' ')
      .replace(/\b\w/g, l => l.toUpperCase())
      .trim() || 'Frage';
  }

  static inferQuestionType(answer: any): string {
    if (typeof answer === 'boolean') return 'checkbox';
    if (Array.isArray(answer)) return 'multiple_choice';
    return 'text';
  }

  static extractQuestionAnswerFromSubmissions(
    externalSubmissions: any[], 
    anbieterId: string, 
    workPackageId: string, 
    question: any
  ): string {
    
    // Only use external submissions
    const externalSubmission = externalSubmissions?.find(sub => 
      sub.rfp_invitations?.anbieter_id === anbieterId && 
      sub.work_package_id === workPackageId
    );
    
    if (externalSubmission?.question_answers) {
      const questionAnswers = externalSubmission.question_answers;
      
      const questionId = question.id;
      const questionText = question.text;
      
      // Strategy 1: Direct ID match
      if (questionId && questionAnswers[questionId] !== undefined) {
        return this.formatQuestionAnswer(questionAnswers[questionId], question.type);
      }
      
      // Strategy 2: Text match
      if (questionText && questionAnswers[questionText] !== undefined) {
        return this.formatQuestionAnswer(questionAnswers[questionText], question.type);
      }
      
      // Strategy 3: Fuzzy text match
      for (const [key, value] of Object.entries(questionAnswers)) {
        if (questionText && key.toLowerCase().includes(questionText.toLowerCase().substring(0, 15))) {
          return this.formatQuestionAnswer(value, question.type);
        }
      }
      
      // Strategy 4: First available answer if question came from submission
      if (question.source === 'submission' && questionAnswers[questionId] !== undefined) {
        return this.formatQuestionAnswer(questionAnswers[questionId], question.type);
      }
    }

    return '';
  }

  static formatQuestionAnswer(answer: any, questionType?: string): string {
    if (answer === null || answer === undefined) return '';
    
    if (typeof answer === 'boolean') {
      return answer ? 'Ja' : 'Nein';
    }
    
    if (Array.isArray(answer)) {
      return answer.join(', ');
    }
    
    if (typeof answer === 'object') {
      try {
        return JSON.stringify(answer);
      } catch {
        return String(answer);
      }
    }
    
    return String(answer);
  }
}