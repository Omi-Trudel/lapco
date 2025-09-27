import { supabase } from "@/integrations/supabase/client";
import { SupabaseService } from './supabaseService';
import type { ApiResponse } from "@/types";
import { isValidUUID } from "@/utils/uuidValidation";
import { ErrorHandler } from '@/utils/errorHandler';
import type { TableRow, AnbieterColumn, ExcelStyleTableData } from '@/types/proposal';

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

      if (rfpError) throw rfpError;
      console.log('[ExcelStyleProposalService] rfp loaded', { rfpId: rfpData?.id, mandate: rfpData?.mandates?.id, title: rfpData?.mandates?.title });

      // Matter templates are not used for comparison structure anymore.
      // We will derive the structure directly from anbieter_rfp_boards.board_data.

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

      console.log('[ExcelStyleProposalService] invitations fetched', { count: invitations?.length || 0, ids: (invitations || []).map(i => ({ id: i.anbieter_id, status: i.status })) });

      if (invitationsError) throw invitationsError;

      if (!invitations || invitations.length === 0) {
        console.warn('[ExcelStyleProposalService] no invitations found for this RFP; will try deriving columns from boards');
      }

      // Get anbieter board data (their filled responses)
      const { data: anbieterBoards, error: boardsError } = await SupabaseService.query<any>("anbieter_rfp_boards", {
        select: "*, total_festpreis_amount",
        filters: { rfp_id: rfpId }
      });

      console.log('[ExcelStyleProposalService] boards fetched', { count: anbieterBoards?.length || 0 });

      if (boardsError) throw boardsError;

      // Also get external work package submissions which contain the actual pricing data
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

      // Always derive structure from anbieter board_data (not matter templates)
      // Prefer a submitted provider's board for the canonical structure, fall back to any with data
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
        choseBoardForStructure: !!structureBoard,
        buckets: buckets.length,
        workPackages: workPackages.length
      });
      // Build anbieter columns with proper ID mapping
      let anbieterColumns: AnbieterColumn[] = [];
      if (invitations && invitations.length > 0) {
        anbieterColumns = invitations.map(invitation => {
          const board = anbieterBoards?.find(b => b.anbieter_id === invitation.anbieter_id);
          return {
            id: invitation.anbieter_id,
            name: invitation.anbieter?.name || 'Anbieter',
            logo_url: invitation.anbieter?.logo_url,
            overall_status: invitation.status === 'submitted' ? 'submitted' : 'draft',
            total_festpreis_amount: board?.total_festpreis_amount || 0 // Always show amount regardless of status
          };
        });
      } else {
        const uniqueIds = Array.from(new Set((anbieterBoards || []).map((b: any) => b.anbieter_id).filter(Boolean)));
        console.log('[ExcelStyleProposalService] deriving columns from boards', { uniqueIds });
        if (uniqueIds.length > 0) {
          const { data: anbieterList, error: anbieterErr } = await SupabaseService.query<any>('anbieter', {
            select: 'id, name, logo_url',
            filters: { id: { in: uniqueIds } }
          });
          if (anbieterErr) {
            console.warn('[ExcelStyleProposalService] failed to load anbieter info for columns', anbieterErr);
          }
          anbieterColumns = (anbieterList || uniqueIds.map(id => ({ id, name: 'Anbieter', logo_url: null }))).map((a: any) => {
            const board = anbieterBoards?.find(b => b.anbieter_id === a.id);
            return {
              id: a.id,
              name: a.name,
              logo_url: a.logo_url,
              overall_status: 'draft',
              total_festpreis_amount: board?.total_festpreis_amount || 0
            };
          });
        }
      }
      console.log('[ExcelStyleProposalService] anbieterColumns built', { count: anbieterColumns.length, names: anbieterColumns.map(a => a.name) });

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

        phaseWorkPackages.forEach((wp: any) => {
          // Work Package row (Level 1)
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
              const invitation = invitations.find(inv => inv.anbieter_id === anbieter.id);
              
              // Always show data regardless of status - removed status filtering
              
              const anbieterBoard = anbieterBoards?.find(board => board.anbieter_id === anbieter.id);
              const boardData = (anbieterBoard?.board_data as any) || {};
              const boardWorkPackages = (boardData.work_packages || []) as any[];
              const boardWp = boardWorkPackages.find((bwp: any) => bwp.id === wp.id);

              // Also check external submissions for this anbieter and work package
              console.log('[ExcelStyleProposalService] Checking external submissions for:', {
                anbieter: anbieter.name,
                anbieterId: anbieter.id,
                workPackageId: wp.id,
                externalSubmissions: externalSubmissions?.map(sub => ({
                  id: sub.id,
                  work_package_id: sub.work_package_id,
                  anbieter_id: sub.rfp_invitations?.anbieter_id || 'NO_ANBIETER_ID',
                  structure: Object.keys(sub)
                }))
              });
              
              const externalSubmission = externalSubmissions?.find(sub => {
                // Try different property paths to match anbieter
                const anbieterId = sub.rfp_invitations?.anbieter_id || (sub as any).anbieter_id;
                const matches = anbieterId === anbieter.id && sub.work_package_id === wp.id;
                
                if (matches) {
                  console.log('[ExcelStyleProposalService] Found matching external submission:', {
                    submissionId: sub.id,
                    anbieterId,
                    workPackageId: sub.work_package_id,
                    status: sub.status
                  });
                }
                
                return matches;
              });

      // WORKFLOW REPAIR: Enhanced data prioritization with robust fallback
      const hasExternalData = externalSubmission && (
        externalSubmission.status === 'final' || 
        externalSubmission.status === 'draft' || 
        externalSubmission.status === 'submitted'
      );
      const hasBoardData = boardWp && (
        boardWp.pricing_type || 
        boardWp.fee_model || 
        boardWp.pricing_details ||
        boardWp.total_amount ||
        boardWp.fixed_price
      );

      console.log('[WORKFLOW_REPAIR] Work package data check:', {
        anbieter: anbieter.name,
        workPackage: wp.title,
        workPackageId: wp.id,
        hasExternalData,
        hasBoardData,
        externalSubmissionStatus: externalSubmission?.status,
        externalPricingData: externalSubmission?.pricing_data,
        boardWpExists: !!boardWp,
        boardPricingType: boardWp?.pricing_type,
        boardFeeModel: boardWp?.fee_model
      });

      // PRIORITY 1: External submissions (primary source)
      if (hasExternalData) {
        const pricingData = (externalSubmission.pricing_data as any) || {};
        
        // Enhanced pricing data extraction with multiple fallback strategies
        const hasFixedPrice = pricingData.fixed_price !== undefined && pricingData.fixed_price !== null ||
                             pricingData.total_amount !== undefined && pricingData.total_amount !== null ||
                             pricingData.festpreis !== undefined && pricingData.festpreis !== null;
        
        // Enhanced hourly rates detection - handle both rate_ prefix and direct role names
        const hasHourlyRates = Object.keys(pricingData).some(key => 
          key.startsWith('rate_') || 
          ['equity_partner', 'partner', 'counsel', 'senior_associate', 'associate', 
           'Equity Partner', 'Partner', 'Counsel', 'Senior Associate', 'Associate'].includes(key)
        );
        
        let pricingSummary = 'External Data';
        if (hasFixedPrice) {
          const amount = pricingData.fixed_price || pricingData.total_amount || pricingData.festpreis;
          pricingSummary = `Festpreis: €${Number(amount).toLocaleString('de-DE')}`;
        } else if (hasHourlyRates) {
          pricingSummary = 'Aufwand (Stundensätze)';
        } else if (pricingData.cap_amount !== undefined && pricingData.cap_amount !== null) {
          pricingSummary = `Cap: €${Number(pricingData.cap_amount).toLocaleString('de-DE')}`;
        }
        
        return {
          pricing_summary: pricingSummary,
          status: externalSubmission.status === 'final' ? 'submitted' as const : 'draft' as const
        };
      }
      
      // PRIORITY 2: Board data (fallback)
      if (hasBoardData) {
        const pricingDetails = boardWp.pricing_details || {};
        const hasFixedPrice = boardWp.total_amount || boardWp.fixed_price || pricingDetails.total_amount || pricingDetails.fixed_price;
        
        let pricingSummary = 'Board Data';
        if (hasFixedPrice) {
          const amount = boardWp.total_amount || boardWp.fixed_price || pricingDetails.total_amount || pricingDetails.fixed_price;
          pricingSummary = `Festpreis: €${Number(amount).toLocaleString('de-DE')}`;
        } else if (boardWp.pricing_type === 'aufwand' || boardWp.fee_model === 'Aufwand') {
          pricingSummary = 'Aufwand (Board)';
        } else if (pricingDetails.cap_amount) {
          pricingSummary = `Cap: €${Number(pricingDetails.cap_amount).toLocaleString('de-DE')}`;
        }
        
        return {
          pricing_summary: pricingSummary,
          status: 'draft' as const
        };
      }

      // NO DATA AVAILABLE
      return {
        pricing_summary: 'Keine Daten',
        status: 'not_provided' as const
      };
            })
          };
          rows.push(workPackageRow);

          // Questions section (Level 2)
          if (Array.isArray(wp.questions) && wp.questions.length > 0) {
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
            wp.questions.forEach((question: any, qIndex: number) => {
              const questionId = `${questionsId}_${qIndex}`;
              // Handle both string and Question object formats
              const questionText = typeof question === 'object' && question?.text 
                ? question.text 
                : typeof question === 'string' 
                  ? question 
                  : `Question ${qIndex + 1}`;
              
              const questionRow: TableRow = {
                id: questionId,
                type: 'question_item',
                level: 3,
                parent_id: questionsId,
                title: questionText,
                expandable: false,
                anbieter_data: anbieterColumns.map(anbieter => {
                  const invitation = invitations.find(inv => inv.anbieter_id === anbieter.id);
                  
                  // Always show data regardless of status - removed status filtering
                  
                  const anbieterBoard = anbieterBoards?.find(board => board.anbieter_id === anbieter.id);
                  const boardData = (anbieterBoard?.board_data as any) || {};
                  const boardWorkPackages = (boardData.work_packages || []) as any[];
                  const boardWp = boardWorkPackages.find((bwp: any) => bwp.id === wp.id);

                  // Also check external submissions for answers
                  const externalSubmission = externalSubmissions?.find(sub => 
                    sub.rfp_invitations?.anbieter_id === anbieter.id && 
                    sub.work_package_id === wp.id
                  );

                   // WORKFLOW REPAIR: Enhanced question answer extraction with comprehensive formats
                  if (externalSubmission && (externalSubmission.status === 'final' || externalSubmission.status === 'draft' || externalSubmission.status === 'submitted')) {
                    const questionAnswers = externalSubmission.question_answers || {};
                    
                    console.log('[WORKFLOW_REPAIR] Processing question answer:', {
                      anbieter: anbieter.name,
                      questionText,
                      questionIndex: qIndex,
                      availableAnswerKeys: Object.keys(questionAnswers),
                      questionAnswers
                    });
                    
                    // Enhanced answer key matching with multiple strategies
                    const questionId = typeof question === 'object' && question.id ? question.id : null;
                    let answerText = questionAnswers[questionId] || 
                                   questionAnswers[questionText] || 
                                   questionAnswers[`question_${qIndex}`] ||
                                   questionAnswers[question] ||
                                   questionAnswers[`q_${qIndex}`] ||
                                   questionAnswers[qIndex] ||
                                   questionAnswers[qIndex.toString()];
                     
                     // Handle complex answer formats robustly
                     if (typeof answerText === 'object' && answerText !== null) {
                       console.log('[WORKFLOW_REPAIR] Found object as answer:', {
                         questionIndex: qIndex,
                         answerType: typeof answerText,
                         answerKeys: Object.keys(answerText),
                         answerData: answerText
                       });
                       
                       // Enhanced object answer extraction
                       if (answerText.text) {
                         answerText = answerText.text;
                       } else if (answerText.value) {
                         answerText = answerText.value;
                       } else if (answerText.answer) {
                         answerText = answerText.answer;
                       } else if (Array.isArray(answerText) && answerText.length > 0) {
                         answerText = answerText.join(', ');
                       } else {
                         // Try to find any string property in the object
                         const stringValues = Object.values(answerText).filter(v => typeof v === 'string' && v.trim());
                         if (stringValues.length > 0) {
                           answerText = stringValues[0];
                         } else {
                           answerText = JSON.stringify(answerText);
                         }
                       }
                     }
                     
                     // Enhanced boolean and checkbox value handling
                     if (answerText === true || answerText === "true") {
                       answerText = "Ja";
                     } else if (answerText === false || answerText === "false") {
                       answerText = "Nein";
                     } else if (!answerText || answerText === '' || answerText === 'undefined') {
                       answerText = "Nicht beantwortet";
                     }
                     
                     console.log('[WORKFLOW_REPAIR] Final answer text:', {
                       questionText,
                       finalAnswer: answerText
                     });
                     
                     return {
                       text: String(answerText)
                     };
                  } else if (boardWp) {
                    // Handle question answers - look for exact question match or index-based
                    const questionAnswers = boardWp.question_answers || boardWp.questions || {};
                    
                     if (Array.isArray(questionAnswers)) {
                       // Use questionText for lookup instead of question object
                       const answer = questionAnswers.find((q: any) => q.question === questionText || q.question === question);
                       return {
                         text: answer?.answer || 'Keine Antwort'
                       };
                     } else if (typeof questionAnswers === 'object') {
                       // Try direct lookup by question text or index
                       const answer = questionAnswers[questionText] || questionAnswers[question] || questionAnswers[`question_${qIndex}`];
                       return {
                         text: answer || 'Keine Antwort'
                       };
                    }
                  }

                  return {
                    text: invitation ? 'Keine Antwort' : 'n/a'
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
              
               // Show data for all bidders regardless of status
              
              const anbieterBoard = anbieterBoards?.find(board => board.anbieter_id === anbieter.id);
              const boardData = (anbieterBoard?.board_data as any) || {};
              const boardWorkPackages = (boardData.work_packages || []) as any[];
              const boardWp = boardWorkPackages.find((bwp: any) => bwp.id === wp.id);

              // Check external submissions first for comments
              const externalSubmission = externalSubmissions?.find(sub => 
                sub.rfp_invitations?.anbieter_id === anbieter.id && 
                sub.work_package_id === wp.id
              );

              // ENHANCED COMMENTS EXTRACTION: Try external submission first, then board data
              if (externalSubmission && (externalSubmission.status === 'final' || externalSubmission.status === 'draft' || externalSubmission.status === 'submitted')) {
                // Enhanced comments extraction from external submissions
                const extPricingData = (externalSubmission.pricing_data as any) || {};
                const extQuestionAnswers = (externalSubmission.question_answers as any) || {};
                
                let commentsText = extPricingData.comments || 
                                 extPricingData.assumptions || 
                                 extQuestionAnswers.comments || 
                                 extQuestionAnswers.assumptions ||
                                 extQuestionAnswers.general_comments ||
                                 extQuestionAnswers.annahmen ||
                                 extPricingData.annahme ||
                                 '';
                
                // Handle object comments if they exist
                if (typeof commentsText === 'object' && commentsText !== null) {
                  if (commentsText.text) {
                    commentsText = commentsText.text;
                  } else if (commentsText.value) {
                    commentsText = commentsText.value;
                  } else {
                    commentsText = JSON.stringify(commentsText);
                  }
                }
                
                return {
                  text: commentsText || 'Keine Kommentare'
                };
              } else if (boardWp) {
                const commentsText = boardWp?.assumptions || boardWp?.annahme || boardWp?.external_comments || 'Keine Anmerkungen';
                // Strip HTML tags for display
                const cleanText = commentsText.replace(/<[^>]*>/g, '');
                return {
                  text: cleanText
                };
              }

              return {
                text: invitation ? 'Keine Anmerkungen' : 'n/a'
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
            title: 'Preisstruktur',
            expandable: true,
            anbieter_data: anbieterColumns.map(() => ({ text: '' }))
          };
          rows.push(pricingRow);

          // Pricing details (Level 3)
          const pricingType = (wp.fee_model === 'Festpreis' || wp.pricing === 'Festpreis' || wp.pricing_type === 'festpreis') ? 'festpreis' : 'aufwand';
          
          if (pricingType === 'festpreis') {
            // Fixed fee pricing item
            const fixedFeeId = `${pricingId}_fixed`;
            const fixedFeeRow: TableRow = {
              id: fixedFeeId,
              type: 'pricing_item',
              level: 3,
              parent_id: pricingId,
              title: 'Festpreis',
              expandable: false,
              anbieter_data: anbieterColumns.map(anbieter => {
                const invitation = invitations.find(inv => inv.anbieter_id === anbieter.id);
                
                // Always show data regardless of status - removed status filtering
                
                const anbieterBoard = anbieterBoards?.find(board => board.anbieter_id === anbieter.id);
                const boardData = (anbieterBoard?.board_data as any) || {};
                const boardWorkPackages = (boardData.work_packages || []) as any[];
                const boardWp = boardWorkPackages.find((bwp: any) => bwp.id === wp.id);

                // Check external submissions first
                const externalSubmission = externalSubmissions?.find(sub => 
                  sub.rfp_invitations?.anbieter_id === anbieter.id && 
                  sub.work_package_id === wp.id
                );

                // ENHANCED: Check external submissions with expanded status and fallback
                if (externalSubmission && (externalSubmission.status === 'final' || externalSubmission.status === 'draft' || externalSubmission.status === 'submitted')) {
                  const pricingData = (externalSubmission.pricing_data as any) || {};
                  console.log('[ExcelStyleProposalService] Enhanced fixed price check:', {
                    anbieter: anbieter.name,
                    workPackage: wp.title,
                    pricingData,
                    fixed_price: pricingData.fixed_price,
                    total_amount: pricingData.total_amount,
                    allKeys: Object.keys(pricingData)
                  });
                  
                  // Enhanced field detection for fixed prices
                  const fixedPrice = pricingData.fixed_price || pricingData.total_amount || pricingData.festpreis;
                  if (fixedPrice && parseFloat(fixedPrice) > 0) {
                    return {
                      amount: Number(fixedPrice)
                    };
                  }
                } 
                
                // ROBUST FALLBACK: Always check board data
                if (boardWp && (boardWp.fee_model === 'Festpreis' || boardWp.pricing_type === 'festpreis')) {
                  const pricingDetails = boardWp.pricing_details || {};
                  return {
                    amount: pricingDetails.total_amount ? Number(pricingDetails.total_amount) : null
                  };
                }

                return { amount: null };
              })
            };
            rows.push(fixedFeeRow);
          } else {
            // Hourly rate pricing items - use exact RFP structure with proper sorting
            const seniorityLevels = [
              { field: 'equity_partner', display: 'Equity Partner' },
              { field: 'partner', display: 'Partner' },
              { field: 'associate_8', display: 'Associate 8' },
              { field: 'associate_7', display: 'Associate 7' },
              { field: 'associate_6', display: 'Associate 6' },
              { field: 'associate_5', display: 'Associate 5' },
              { field: 'associate_4', display: 'Associate 4' },
              { field: 'associate_3', display: 'Associate 3' },
              { field: 'associate_2', display: 'Associate 2' },
              { field: 'associate_1', display: 'Associate 1' }
            ];
            
            seniorityLevels.forEach(levelConfig => {
              const hourlyRateId = `${pricingId}_${levelConfig.field}`;
              const hourlyRateRow: TableRow = {
                id: hourlyRateId,
                type: 'pricing_item',
                level: 3,
                parent_id: pricingId,
                title: levelConfig.display,
                expandable: false,
                anbieter_data: anbieterColumns.map(anbieter => {
                  const invitation = invitations.find(inv => inv.anbieter_id === anbieter.id);
                  
                  // Always show data regardless of status - removed status filtering
                  
                  const anbieterBoard = anbieterBoards?.find(board => board.anbieter_id === anbieter.id);
                  const boardData = (anbieterBoard?.board_data as any) || {};
                  const boardWorkPackages = (boardData.work_packages || []) as any[];
                  const boardWp = boardWorkPackages.find((bwp: any) => bwp.id === wp.id);

                  // Check external submissions first
                  const externalSubmission = externalSubmissions?.find(sub => 
                    sub.rfp_invitations?.anbieter_id === anbieter.id && 
                    sub.work_package_id === wp.id
                  );

                  // ENHANCED: Check external submissions with multiple field formats
                  if (externalSubmission && (externalSubmission.status === 'final' || externalSubmission.status === 'draft' || externalSubmission.status === 'submitted')) {
                    const pricingData = (externalSubmission.pricing_data as any) || {};
                    
                    // Enhanced rate field detection - check multiple formats
                    const rateFieldName = `rate_${levelConfig.field}`;
                    const directFieldName = levelConfig.field;
                    const rate = pricingData[rateFieldName] || pricingData[directFieldName];
                    
                    console.log('[ExcelStyleProposalService] Enhanced hourly rate check:', {
                      anbieter: anbieter.name,
                      level: levelConfig.field,
                      rateFieldName,
                      directFieldName,
                      rate,
                      pricingDataKeys: Object.keys(pricingData)
                    });
                    
                    if (rate && parseFloat(rate) > 0) {
                      return {
                        amount: Number(rate),
                        rate: `${rate} €/h`,
                        status: externalSubmission.status as any
                      };
                    } else {
                      return {
                        text: "Nicht angegeben",
                        status: externalSubmission.status as any
                      };
                    }
                  } 
                  
                  // ROBUST FALLBACK: Always check board data for hourly rates
                  if (boardWp && (boardWp.fee_model === 'Aufwand' || boardWp.pricing === 'Aufwand' || boardWp.pricing_type === 'aufwand')) {
                    const pricingDetails = boardWp.pricing_details || {};
                    const hourlyRates = pricingDetails.hourly_rates || {};
                    const rate = hourlyRates[levelConfig.field]; // Use exact field name
                    
                    if (rate && rate > 0) {
                      return {
                        amount: Number(rate),
                        rate: `${rate} €/h`,
                        status: 'draft' as any
                      };
                    } else {
                      return {
                        text: "Nicht angegeben",
                        status: 'draft' as any
                      };
                    }
                  }

                  return { 
                    text: "Nicht angegeben", 
                    status: invitation?.status === 'pending' ? 'draft' as any : 'not_provided' as any
                  };
                })
              };
              
              // Always add the row - show structure even without data
              rows.push(hourlyRateRow);
            });
          }
        });
      });

      const tableData: ExcelStyleTableData = {
        rfp_id: rfpId,
        mandate_title: rfpData.mandates.title,
        matter_type: rfpData.mandates.matter_type || '',
        anbieter_columns: anbieterColumns,
        rows: rows
      };

      console.log('[ExcelStyleProposalService] tableData ready', {
        providerColumns: tableData.anbieter_columns.length,
        rowCount: tableData.rows.length,
        phases: tableData.rows.filter(r => r.type === 'phase').length
      });

      return { data: tableData, error: null };

    } catch (error: any) {
      return { 
        data: null, 
        error: ErrorHandler.handle(error, {
          showToast: false,
          title: "Fehler beim Laden der Tabellendaten",
          description: "Die Excel-Stil Vergleichsdaten konnten nicht abgerufen werden."
        }).message 
      };
    }
  }
}