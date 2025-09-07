import { supabase } from '@/integrations/supabase/client';

/**
 * Repairs existing anbieter boards that may have incomplete template data
 * due to the previous bug in generateAnbieterBoards()
 */
export async function repairAnbieterBoards() {
  try {
    console.log('Starting anbieter board repair process...');
    
    // Get all anbieter boards that might have incomplete data
    const { data: boards, error: boardError } = await supabase
      .from('anbieter_rfp_boards')
      .select(`
        id,
        rfp_id,
        anbieter_id,
        board_data,
        rfps!inner(mandate_id)
      `);

    if (boardError) throw boardError;

    if (!boards || boards.length === 0) {
      console.log('No boards found to repair');
      return { repaired: 0, total: 0 };
    }

    console.log(`Found ${boards.length} boards to check`);
    
    let repairedCount = 0;
    const repairPromises = boards.map(async (board) => {
      try {
        // Get mandate data to find the correct template_id
        const { data: mandateData, error: mandateError } = await supabase
          .from('mandates')
          .select('template_id')
          .eq('id', (board.rfps as any).mandate_id)
          .single();

        if (mandateError || !mandateData.template_id) {
          console.log(`No template_id found for board ${board.id}`);
          return false;
        }

        // Check if board_data is incomplete (this is heuristic)
        const boardData = typeof board.board_data === 'string' 
          ? JSON.parse(board.board_data) 
          : board.board_data;
          
        const hasIncompleteData = (
          !boardData.phases || 
          !boardData.work_packages || 
          boardData.phases.length === 0 ||
          boardData.work_packages.length === 0
        );

        if (!hasIncompleteData) {
          console.log(`Board ${board.id} already has complete data`);
          return false;
        }

        console.log(`Repairing board ${board.id} for mandate ${(board.rfps as any).mandate_id}`);

        // Try to get complete template data from matter_templates
        const { data: matterTemplate, error: matterError } = await supabase
          .from('matter_templates')
          .select('phases')
          .eq('id', mandateData.template_id)
          .single();

        if (matterError) {
          console.log(`Could not find matter_template ${mandateData.template_id} for board ${board.id}`);
          return false;
        }

        if (!matterTemplate.phases) {
          console.log(`Matter template ${mandateData.template_id} has no phases data`);
          return false;
        }

        // Generate complete board data
        let phases, workPackages;
        const phasesData = matterTemplate.phases as any;
        
        if (phasesData.buckets && phasesData.workPackages) {
          // Modern structure
          phases = phasesData.buckets || [];
          workPackages = phasesData.workPackages || [];
        } else if (Array.isArray(phasesData)) {
          // Legacy structure
          phases = phasesData;
          workPackages = phasesData.flatMap((phase: any) => 
            (phase.workPackages || phase.work_packages || []).map((wp: any) => ({
              ...wp,
              phase_id: phase.id,
              phase_name: phase.name
            }))
          );
        } else {
          console.log(`Unsupported phases structure for template ${mandateData.template_id}`);
          return false;
        }

        const repairedBoardData = {
          phases: phases.map((phase: any, index: number) => ({
            id: phase.id || `phase-${index}`,
            name: phase.name || phase.title,
            position: phase.position || index,
            color: getPhaseColor(phase.name || phase.title),
            title: phase.title || phase.name,
            description: phase.description,
            assumptions: phase.assumptions,
            in_scope: phase.in_scope || [],
            out_scope: phase.out_scope || []
          })),
          work_packages: workPackages.map((wp: any, wpIndex: number) => ({
            id: wp.id || `wp-${wpIndex}`,
            title: wp.title,
            description: wp.description || wp.desc,
            phase_id: wp.phase_id,
            phase_name: wp.phase_name,
            pricing_type: wp.pricing_type || wp.fee_model || wp.pricing,
            pricing_details: wp.pricing_details,
            total_amount: wp.total_amount,
            cap_amount: wp.cap_amount,
            in_scope: wp.in_scope || [],
            out_of_scope: wp.out_of_scope || [],
            annahme: wp.annahme || wp.assumptions,
            deadline: wp.deadline,
            status: wp.status || 'open',
            pricing: wp.pricing || wp.fee_model || 'Aufwand',
            currency: wp.currency,
            external_comments: wp.external_comments,
            owner_id: wp.owner_id,
            ...wp
          }))
        };

        // Update the board with complete data
        const { error: updateError } = await supabase
          .from('anbieter_rfp_boards')
          .update({
            board_data: repairedBoardData,
            updated_at: new Date().toISOString()
          })
          .eq('id', board.id);

        if (updateError) {
          console.error(`Error updating board ${board.id}:`, updateError);
          return false;
        }

        console.log(`Successfully repaired board ${board.id}`);
        return true;
      } catch (error) {
        console.error(`Error repairing board ${board.id}:`, error);
        return false;
      }
    });

    const results = await Promise.all(repairPromises);
    repairedCount = results.filter(Boolean).length;
    
    console.log(`Repair completed: ${repairedCount}/${boards.length} boards repaired`);
    
    return {
      repaired: repairedCount,
      total: boards.length,
      details: boards.map((board, index) => ({
        boardId: board.id,
        repaired: results[index]
      }))
    };
  } catch (error) {
    console.error('Error during board repair:', error);
    throw error;
  }
}

// Helper function to get phase colors
function getPhaseColor(phaseName: string) {
  const colorMap: Record<string, string> = {
    preparation: '#3B82F6',
    due_diligence: '#10B981', 
    negotiation: '#F59E0B',
    signing: '#8B5CF6',
    closing: '#EF4444',
    post_closing: '#6B7280'
  };
  return colorMap[phaseName?.toLowerCase()] || '#6B7280';
}