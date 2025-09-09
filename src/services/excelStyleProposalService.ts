import { supabase } from "@/integrations/supabase/client";
import type { ApiResponse } from "@/types";
import { isValidUUID } from "@/utils/uuidValidation";

export interface TableRow {
  id: string;
  type: 'phase' | 'work_package' | 'questions' | 'comments' | 'pricing' | 'question_item' | 'pricing_item';
  level: number; // 0=Phase, 1=Work Package, 2=Section, 3=Item
  parent_id: string | null;
  title: string;
  description?: string;
  expandable: boolean;
  anbieter_data: Array<{
    text?: string;
    amount?: number;
    rate?: string;
    status?: 'submitted' | 'draft' | 'not_provided';
    pricing_summary?: string;
  } | null>;
}

export interface AnbieterColumn {
  id: string;
  name: string;
  logo_url?: string;
  overall_status: 'submitted' | 'draft';
}

export interface ExcelStyleTableData {
  rfp_id: string;
  mandate_title: string;
  matter_type: string;
  anbieter_columns: AnbieterColumn[];
  rows: TableRow[];
}

export class ExcelStyleProposalService {
  /**
   * Get flattened table data with hierarchical structure for Excel-style display
   */
  static async getExcelStyleTableData(rfpId: string | null): Promise<ApiResponse<ExcelStyleTableData>> {
    try {
      // Validate UUID format
      if (!isValidUUID(rfpId)) {
        console.log("Invalid or missing RFP ID:", rfpId);
        return { data: null, error: "Invalid or missing RFP ID" };
      }

      // Get RFP with mandate data to find the associated template
      const { data: rfpData, error: rfpError } = await supabase
        .from("rfps")
        .select(`
          id,
          mandate_id,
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

      // Get matter template using the template_id from the mandate
      const templateId = rfpData.mandates.template_id;
      let matterTemplate = null;
      
      if (templateId) {
        const { data: template, error: templateError } = await supabase
          .from("matter_templates")
          .select("phases")
          .eq("id", templateId)
          .single();
        
        if (!templateError) {
          matterTemplate = template;
        }
      }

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

      // Get anbieter board data (their filled responses)
      const { data: anbieterBoards, error: boardsError } = await supabase
        .from("anbieter_rfp_boards")
        .select("*")
        .eq("rfp_id", rfpId);

      if (boardsError) throw boardsError;

      // Parse template structure
      const templatePhases = matterTemplate?.phases as any || { buckets: [], workPackages: [] };
      const buckets = (templatePhases.buckets || []) as any[];
      const workPackages = (templatePhases.workPackages || []) as any[];

      console.log("Template data:", { buckets, workPackages });
      console.log("Anbieter boards:", anbieterBoards);

      // Build anbieter columns
      const anbieterColumns: AnbieterColumn[] = invitations.map(invitation => {
        const anbieterBoard = anbieterBoards?.find(board => board.anbieter_id === invitation.anbieter_id);
        return {
          id: invitation.anbieter.id,
          name: invitation.anbieter.name,
          logo_url: invitation.anbieter.logo_url,
          overall_status: anbieterBoard?.status === 'submitted' ? 'submitted' : 'draft'
        };
      });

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
            const anbieterBoard = anbieterBoards?.find(board => board.anbieter_id === anbieter.id);
            // Calculate phase status based on work packages
            const status = anbieterBoard?.status;
            return {
              status: status === 'submitted' ? 'submitted' as const : 'draft' as const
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
              const anbieterBoard = anbieterBoards?.find(board => board.anbieter_id === anbieter.id);
              const boardData = (anbieterBoard?.board_data as any) || {};
              const boardWorkPackages = (boardData.work_packages || []) as any[];
              const boardWp = boardWorkPackages.find((bwp: any) => bwp.id === wp.id);

              if (boardWp) {
                const pricingDetails = boardWp.pricing_details || {};
                let pricingSummary = '';

                if (boardWp.fee_model === 'Festpreis' && pricingDetails.total_amount) {
                  pricingSummary = `${new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(pricingDetails.total_amount)}`;
                } else if (boardWp.fee_model === 'Aufwand' && pricingDetails.hours_estimate) {
                  pricingSummary = `${pricingDetails.hours_estimate} Std.`;
                }

                return {
                  pricing_summary: pricingSummary,
                  status: anbieterBoard?.status === 'submitted' ? 'submitted' : 'draft'
                };
              }

              return {
                status: 'not_provided'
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
            wp.questions.forEach((question: string, qIndex: number) => {
              const questionId = `${questionsId}_${qIndex}`;
              const questionRow: TableRow = {
                id: questionId,
                type: 'question_item',
                level: 3,
                parent_id: questionsId,
                title: question,
                expandable: false,
                anbieter_data: anbieterColumns.map(anbieter => {
                  const anbieterBoard = anbieterBoards?.find(board => board.anbieter_id === anbieter.id);
                  const boardData = (anbieterBoard?.board_data as any) || {};
                  const boardWorkPackages = (boardData.work_packages || []) as any[];
                  const boardWp = boardWorkPackages.find((bwp: any) => bwp.id === wp.id);

                  if (boardWp && Array.isArray(boardWp.questions)) {
                    const answer = boardWp.questions.find((q: any) => q.question === question);
                    return {
                      text: answer?.answer || 'Keine Antwort'
                    };
                  }

                  return {
                    text: 'n/a'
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
              const anbieterBoard = anbieterBoards?.find(board => board.anbieter_id === anbieter.id);
              const boardData = (anbieterBoard?.board_data as any) || {};
              const boardWorkPackages = (boardData.work_packages || []) as any[];
              const boardWp = boardWorkPackages.find((bwp: any) => bwp.id === wp.id);

              return {
                text: boardWp?.assumptions || boardWp?.annahme || 'Keine Annahmen'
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
                const anbieterBoard = anbieterBoards?.find(board => board.anbieter_id === anbieter.id);
                const boardData = (anbieterBoard?.board_data as any) || {};
                const boardWorkPackages = (boardData.work_packages || []) as any[];
                const boardWp = boardWorkPackages.find((bwp: any) => bwp.id === wp.id);

                if (boardWp && boardWp.fee_model === 'Festpreis') {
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
            // Hourly rate pricing items
            const seniorityLevels = ['Partner', 'Senior Associate', 'Associate', 'Junior'];
            
            seniorityLevels.forEach(level => {
              const hourlyRateId = `${pricingId}_${level.toLowerCase().replace(' ', '_')}`;
              const hourlyRateRow: TableRow = {
                id: hourlyRateId,
                type: 'pricing_item',
                level: 3,
                parent_id: pricingId,
                title: level,
                expandable: false,
                anbieter_data: anbieterColumns.map(anbieter => {
                  const anbieterBoard = anbieterBoards?.find(board => board.anbieter_id === anbieter.id);
                  const boardData = (anbieterBoard?.board_data as any) || {};
                  const boardWorkPackages = (boardData.work_packages || []) as any[];
                  const boardWp = boardWorkPackages.find((bwp: any) => bwp.id === wp.id);

                  if (boardWp && boardWp.fee_model === 'Aufwand') {
                    const pricingDetails = boardWp.pricing_details || {};
                    const hourlyRates = pricingDetails.hourly_rates || {};
                    const rate = hourlyRates[level];
                    
                    if (rate) {
                      return {
                        rate: `€${rate}/hr`
                      };
                    }
                  }

                  return { rate: null };
                })
              };
              
              // Only add row if at least one anbieter has data for this level
              const hasData = hourlyRateRow.anbieter_data.some(data => data?.rate);
              if (hasData) {
                rows.push(hourlyRateRow);
              }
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

      console.log("Excel-style table data:", tableData);
      return { data: tableData, error: null };

    } catch (error: any) {
      console.error("Error fetching excel-style table data:", error);
      return { data: null, error: error.message };
    }
  }
}