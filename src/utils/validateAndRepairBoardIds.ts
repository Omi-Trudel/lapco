import { supabase } from '@/integrations/supabase/client';

/**
 * Validates if a string is a valid UUID format
 */
export function isValidUUID(str: string): boolean {
  if (!str || typeof str !== 'string') return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);
}

/**
 * Converts wp-prefixed IDs to valid UUIDs
 */
export function convertToValidUUID(id: string): string {
  if (!id) return crypto.randomUUID();
  
  if (id.startsWith('wp-')) {
    const baseId = id.replace('wp-', '');
    return (baseId.length === 36 && baseId.includes('-')) ? baseId : crypto.randomUUID();
  }
  
  return isValidUUID(id) ? id : crypto.randomUUID();
}

/**
 * Repairs anbieter boards by converting wp-prefixed work package IDs to valid UUIDs
 * and updating submissions to reference the new IDs
 */
export async function repairAnbieterBoardIds() {
  try {
    console.log('Starting anbieter board ID repair process...');
    
    // Get all anbieter boards
    const { data: boards, error: boardError } = await supabase
      .from('anbieter_rfp_boards')
      .select('*');

    if (boardError) throw boardError;

    if (!boards || boards.length === 0) {
      console.log('No boards found to repair');
      return { repaired: 0, total: 0 };
    }

    console.log(`Found ${boards.length} boards to check for ID issues`);
    
    let repairedCount = 0;
    
    for (const board of boards) {
      try {
        const boardData = typeof board.board_data === 'string' 
          ? JSON.parse(board.board_data) 
          : board.board_data;
          
        if (!boardData.work_packages) continue;
        
        let hasInvalidIds = false;
        const idMapping: Record<string, string> = {}; // old_id -> new_id
        
        // Check and fix work package IDs
        const updatedWorkPackages = boardData.work_packages.map((wp: any) => {
          if (wp.id && (wp.id.startsWith('wp-') || !isValidUUID(wp.id))) {
            hasInvalidIds = true;
            const newId = convertToValidUUID(wp.id);
            idMapping[wp.id] = newId;
            
            return {
              ...wp,
              id: newId,
              original_template_id: wp.id // Preserve original for reference
            };
          }
          return wp;
        });
        
        if (hasInvalidIds) {
          console.log(`Repairing board ${board.id} - updating ${Object.keys(idMapping).length} work package IDs`);
          
          // Update board data
          const updatedBoardData = {
            ...boardData,
            work_packages: updatedWorkPackages
          };
          
          const { error: updateError } = await supabase
            .from('anbieter_rfp_boards')
            .update({
              board_data: updatedBoardData,
              updated_at: new Date().toISOString()
            })
            .eq('id', board.id);

          if (updateError) {
            console.error(`Error updating board ${board.id}:`, updateError);
            continue;
          }
          
          // Update any existing submissions to use new IDs
          for (const [oldId, newId] of Object.entries(idMapping)) {
            const { error: submissionError } = await supabase
              .from('external_work_package_submissions')
              .update({ work_package_id: newId })
              .eq('work_package_id', oldId);
              
            if (submissionError) {
              console.warn(`Could not update submissions for work package ${oldId}:`, submissionError);
            }
          }
          
          repairedCount++;
        }
      } catch (error) {
        console.error(`Error repairing board ${board.id}:`, error);
      }
    }
    
    console.log(`Repair completed: ${repairedCount}/${boards.length} boards repaired`);
    
    return {
      repaired: repairedCount,
      total: boards.length
    };
  } catch (error) {
    console.error('Error during board ID repair:', error);
    throw error;
  }
}

/**
 * Run the repair utility - can be called from console or component
 */
export async function runBoardRepair() {
  const result = await repairAnbieterBoardIds();
  console.log('Board repair result:', result);
  return result;
}