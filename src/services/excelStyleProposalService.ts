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

      // Build anbieter columns
      let anbieterColumns: AnbieterColumn[] = [];
      if (invitations && invitations.length > 0) {
        anbieterColumns = invitations.map(invitation => {
          const board = anbieterBoards?.find(b => b.anbieter_id === invitation.anbieter_id);
          return {
            id: invitation.anbieter_id,
            name: invitation.anbieter?.name || 'Anbieter',
            logo_url: invitation.anbieter?.logo_url,
            overall_status: invitation.status === 'submitted' ? 'submitted' : 'draft',
            total_festpreis_amount: board?.total_festpreis_amount || 0
          };
        });
      } else {
        const uniqueIds = Array.from(new Set((anbieterBoards || []).map((b: any) => b.anbieter_id).filter(Boolean)));
        if (uniqueIds.length > 0) {
          const { data: anbieterList } = await SupabaseService.query<any>('anbieter', {
            select: 'id, name, logo_url',
            filters: { id: { in: uniqueIds } }
          });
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
              const anbieterBoard = anbieterBoards?.find(board => board.anbieter_id === anbieter.id);
              const boardData = (anbieterBoard?.board_data as any) || {};
              const boardWorkPackages = (boardData.work_packages || []) as any[];
              const boardWp = boardWorkPackages.find((bwp: any) => bwp.id === wp.id);

              const externalSubmission = externalSubmissions?.find(sub => {
                const anbieterId = sub.rfp_invitations?.anbieter_id || (sub as any).anbieter_id;
                return anbieterId === anbieter.id && sub.work_package_id === wp.id;
              });

              // Enhanced data prioritization
              const hasExternalData = externalSubmission && (
                externalSubmission.status === 'final' || 
                externalSubmission.status === 'draft' || 
                externalSubmission.status === 'submitted'
              );

              // PRIORITY 1: External submissions
              if (hasExternalData) {
                const pricingData = (externalSubmission.pricing_data as any) || {};
                
                const hasFixedPrice = pricingData.fixed_price !== undefined || 
                                     pricingData.total_amount !== undefined ||
                                     pricingData.festpreis !== undefined;
                
                const hasHourlyRates = Object.keys(pricingData).some(key => 
                  key.startsWith('rate_') || 
                  ['equity_partner', 'partner', 'counsel', 'senior_associate', 'associate'].includes(key)
                );
                
                let pricingSummary = 'External Data';
                if (hasFixedPrice) {
                  const amount = pricingData.fixed_price || pricingData.total_amount || pricingData.festpreis;
                  pricingSummary = `Festpreis: €${Number(amount).toLocaleString('de-DE')}`;
                } else if (hasHourlyRates) {
                  pricingSummary = 'Aufwand (Stundensätze)';
                } else if (pricingData.cap_amount !== undefined) {
                  pricingSummary = `Cap: €${Number(pricingData.cap_amount).toLocaleString('de-DE')}`;
                }
                
                return {
                  pricing_summary: pricingSummary,
                  status: externalSubmission.status === 'final' ? 'submitted' as const : 'draft' as const
                };
              }
              
              // PRIORITY 2: Board data (fallback)
              if (boardWp) {
                const pricingDetails = boardWp.pricing_details || {};
                const hasFixedPrice = boardWp.total_amount || boardWp.fixed_price || 
                                     pricingDetails.total_amount || pricingDetails.fixed_price;
                
                let pricingSummary = 'Board Data';
                if (hasFixedPrice) {
                  const amount = boardWp.total_amount || boardWp.fixed_price || 
                               pricingDetails.total_amount || pricingDetails.fixed_price;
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

              return {
                pricing_summary: 'Keine Daten',
                status: 'not_provided' as const
              };
            })
          };
          rows.push(workPackageRow);

          // Enhanced Questions discovery
          const allQuestions = this.discoverAllQuestions(wp, externalSubmissions, anbieterColumns);
          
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
                  // Enhanced question answer extraction
                  const answerText = this.extractQuestionAnswer(
                    anbieterBoards, 
                    externalSubmissions, 
                    anbieter.id, 
                    wp.id, 
                    question
                  );
                  
                  const invitation = invitations.find(inv => inv.anbieter_id === anbieter.id);
                  
                  return {
                    text: answerText || '',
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
              const anbieterBoard = anbieterBoards?.find(board => board.anbieter_id === anbieter.id);
              const boardData = (anbieterBoard?.board_data as any) || {};
              const boardWorkPackages = (boardData.work_packages || []) as any[];
              const boardWp = boardWorkPackages.find((bwp: any) => bwp.id === wp.id);

              const externalSubmission = externalSubmissions?.find(sub => 
                sub.rfp_invitations?.anbieter_id === anbieter.id && 
                sub.work_package_id === wp.id
              );

              // Enhanced comment extraction
              let commentText = '';
              
              // Priority 1: External submission comments
              if (externalSubmission && (externalSubmission.status === 'final' || externalSubmission.status === 'draft' || externalSubmission.status === 'submitted')) {
                const pricingData = (externalSubmission.pricing_data as any) || {};
                commentText = pricingData.comments || pricingData.assumptions || '';
              }
              
              // Priority 2: Board data comments
              if (!commentText && boardWp) {
                commentText = boardWp.assumptions || boardWp.external_comments || boardWp.comments || '';
              }
              
              return {
                text: commentText || '',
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

          // Fixed Price item (Level 3)
          const fixedPriceRow: TableRow = {
            id: `${pricingId}_fixed`,
            type: 'pricing_item',
            level: 3,
            parent_id: pricingId,
            title: 'Festpreis',
            expandable: false,
            anbieter_data: anbieterColumns.map(anbieter => {
              const anbieterBoard = anbieterBoards?.find(board => board.anbieter_id === anbieter.id);
              const boardData = (anbieterBoard?.board_data as any) || {};
              const boardWorkPackages = (boardData.work_packages || []) as any[];
              const boardWp = boardWorkPackages.find((bwp: any) => bwp.id === wp.id);

              const externalSubmission = externalSubmissions?.find(sub => 
                sub.rfp_invitations?.anbieter_id === anbieter.id && 
                sub.work_package_id === wp.id
              );

              let amount = null;
              let rate = '';

              // Enhanced pricing extraction with fallback strategies
              if (externalSubmission && (externalSubmission.status === 'final' || externalSubmission.status === 'draft' || externalSubmission.status === 'submitted')) {
                const pricingData = (externalSubmission.pricing_data as any) || {};
                amount = pricingData.fixed_price || pricingData.total_amount || pricingData.festpreis;
              }

              if (amount === null && boardWp) {
                const pricingDetails = boardWp.pricing_details || {};
                amount = boardWp.total_amount || boardWp.fixed_price || 
                        pricingDetails.total_amount || pricingDetails.fixed_price;
              }

              if (amount !== null && amount !== undefined) {
                rate = `€${Number(amount).toLocaleString('de-DE')}`;
              }

              const invitation = invitations.find(inv => inv.anbieter_id === anbieter.id);
              return {
                amount: amount,
                rate: rate,
                status: invitation?.status === 'submitted' ? 'submitted' as const : 
                       invitation?.status ? 'draft' as const : 'not_provided' as const
              };
            })
          };
          rows.push(fixedPriceRow);

          // Hourly rates items (Level 3)
          const roles = ['Equity Partner', 'Partner', 'Counsel', 'Senior Associate', 'Associate'];
          roles.forEach(role => {
            const roleRow: TableRow = {
              id: `${pricingId}_${role.toLowerCase().replace(/\s+/g, '_')}`,
              type: 'pricing_item',
              level: 3,
              parent_id: pricingId,
              title: role,
              expandable: false,
              anbieter_data: anbieterColumns.map(anbieter => {
                const anbieterBoard = anbieterBoards?.find(board => board.anbieter_id === anbieter.id);
                const externalSubmission = externalSubmissions?.find(sub => 
                  sub.rfp_invitations?.anbieter_id === anbieter.id && 
                  sub.work_package_id === wp.id
                );

                let rate = '';
                let amount = null;

                // Enhanced hourly rate extraction
                if (externalSubmission && (externalSubmission.status === 'final' || externalSubmission.status === 'draft' || externalSubmission.status === 'submitted')) {
                  const pricingData = (externalSubmission.pricing_data as any) || {};
                  
                  // Try multiple rate key formats
                  const roleKey = role.toLowerCase().replace(/\s+/g, '_');
                  amount = pricingData[`rate_${roleKey}`] || 
                          pricingData[roleKey] ||
                          pricingData[role] ||
                          pricingData[role.replace(/\s+/g, '')];
                }

                if (amount === null && anbieterBoard) {
                  const boardData = (anbieterBoard.board_data as any) || {};
                  const boardWp = (boardData.work_packages || []).find((bwp: any) => bwp.id === wp.id);
                  if (boardWp?.pricing_details?.hourly_rates) {
                    amount = boardWp.pricing_details.hourly_rates[role] || 
                           boardWp.pricing_details.hourly_rates[role.toLowerCase().replace(/\s+/g, '_')];
                  }
                }

                if (amount !== null && amount !== undefined && amount !== '') {
                  rate = `€${Number(amount).toLocaleString('de-DE')}`;
                }

                const invitation = invitations.find(inv => inv.anbieter_id === anbieter.id);
                return {
                  amount: amount,
                  rate: rate,
                  status: invitation?.status === 'submitted' ? 'submitted' as const : 
                         invitation?.status ? 'draft' as const : 'not_provided' as const
                };
              })
            };
            rows.push(roleRow);
          });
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

  // Enhanced question discovery
  static discoverAllQuestions(workPackage: any, externalSubmissions: any[], anbieterColumns: AnbieterColumn[]): any[] {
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

    // Discover questions from external submissions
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

    console.log('[ExcelStyleProposalService] Questions discovered:', {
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

  static extractQuestionAnswer(
    anbieterBoards: any[], 
    externalSubmissions: any[], 
    anbieterId: string, 
    workPackageId: string, 
    question: any
  ): string {
    
    // Try external submission first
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

    // Fallback to board data
    const anbieterBoard = anbieterBoards?.find(board => board.anbieter_id === anbieterId);
    const boardData = (anbieterBoard?.board_data as any) || {};
    const boardWp = (boardData.work_packages || []).find((wp: any) => wp.id === workPackageId);
    
    if (boardWp?.questions) {
      const boardQuestion = boardWp.questions.find((q: any) => 
        q.id === question.id || q.text === question.text
      );
      if (boardQuestion?.answer) {
        return this.formatQuestionAnswer(boardQuestion.answer, question.type);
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