import { supabase } from '@/integrations/supabase/client';
import { isValidUUID } from './uuidValidation';

/**
 * Converts wp-prefixed IDs to valid UUIDs
 */
function convertToValidUUID(id: string): string {
  if (!id) return crypto.randomUUID();
  
  if (id.startsWith('wp-')) {
    const baseId = id.replace('wp-', '');
    return (baseId.length === 36 && isValidUUID(baseId)) ? baseId : crypto.randomUUID();
  }
  
  return isValidUUID(id) ? id : crypto.randomUUID();
}

/**
 * Repairs mandate work packages by converting wp-prefixed IDs to valid UUIDs
 * and updating related records
 */
export async function repairMandateWorkPackageIds(mandateId?: string) {
  try {
    console.log('🔧 Starting mandate work package ID repair...');
    
    // Build query for mandate_work_packages
    let query = supabase.from('mandate_work_packages').select('*');
    
    if (mandateId) {
      query = query.eq('mandate_id', mandateId);
      console.log(`🔧 Repairing work packages for mandate: ${mandateId}`);
    } else {
      console.log('🔧 Repairing all mandate work packages');
    }
    
    const { data: workPackages, error: wpError } = await query;

    if (wpError) throw wpError;

    if (!workPackages || workPackages.length === 0) {
      console.log('🔧 No work packages found to repair');
      return { repaired: 0, total: 0 };
    }

    console.log(`🔧 Found ${workPackages.length} work packages to check`);
    
    let repairedCount = 0;
    const idMapping: Record<string, string> = {}; // old_id -> new_id
    
    // Check and fix work package IDs
    for (const wp of workPackages) {
      const oldId = wp.work_package_id;
      
      // Check if ID needs repair (starts with wp- or is not valid UUID)
      if (oldId.startsWith('wp-') || !isValidUUID(oldId)) {
        const newId = convertToValidUUID(oldId);
        idMapping[oldId] = newId;
        
        console.log(`🔧 Converting: ${oldId} -> ${newId}`);
        
        // Update mandate_work_packages record
        const { error: updateError } = await supabase
          .from('mandate_work_packages')
          .update({
            work_package_id: newId,
            updated_at: new Date().toISOString()
          })
          .eq('id', wp.id);

        if (updateError) {
          console.error(`🔧 Error updating work package ${wp.id}:`, updateError);
          continue;
        }
        
        // Update external_work_package_submissions if they reference this ID
        const { error: submissionError } = await supabase
          .from('external_work_package_submissions')
          .update({ work_package_id: newId })
          .eq('work_package_id', oldId);
          
        if (submissionError) {
          console.warn(`🔧 Could not update submissions for ${oldId}:`, submissionError);
        }
        
        repairedCount++;
      }
    }
    
    // Update matter_templates.phases JSON if there are repairs
    if (repairedCount > 0 && mandateId) {
      await repairMatterTemplateIds(mandateId, idMapping);
    }
    
    console.log(`🔧 Repair completed: ${repairedCount}/${workPackages.length} work packages repaired`);
    
    return {
      repaired: repairedCount,
      total: workPackages.length,
      idMapping
    };
  } catch (error) {
    console.error('🔧 Error during work package ID repair:', error);
    throw error;
  }
}

/**
 * Updates work package IDs in matter_templates.phases JSON
 */
async function repairMatterTemplateIds(mandateId: string, idMapping: Record<string, string>) {
  try {
    console.log('🔧 Updating matter template for mandate:', mandateId);
    
    const { data: template, error: fetchError } = await supabase
      .from('matter_templates')
      .select('phases')
      .eq('mandate_id', mandateId)
      .single();

    if (fetchError || !template) {
      console.warn('🔧 No matter template found for mandate');
      return;
    }

    const phases = typeof template.phases === 'string' 
      ? JSON.parse(template.phases) 
      : template.phases;
      
    if (!phases || !phases.workPackages) {
      console.warn('🔧 No work packages in template phases');
      return;
    }
    
    // Update work package IDs in the JSON
    let updated = false;
    const updatedWorkPackages = phases.workPackages.map((wp: any) => {
      if (idMapping[wp.id]) {
        console.log(`🔧 Updating template WP: ${wp.id} -> ${idMapping[wp.id]}`);
        updated = true;
        return {
          ...wp,
          id: idMapping[wp.id],
          original_template_id: wp.id // Preserve old ID for reference
        };
      }
      return wp;
    });
    
    if (updated) {
      const updatedPhases = {
        ...phases,
        workPackages: updatedWorkPackages
      };
      
      const { error: updateError } = await supabase
        .from('matter_templates')
        .update({
          phases: updatedPhases,
          updated_at: new Date().toISOString()
        })
        .eq('mandate_id', mandateId);

      if (updateError) {
        console.error('🔧 Error updating matter template:', updateError);
      } else {
        console.log('🔧 Matter template updated successfully');
      }
    }
  } catch (error) {
    console.error('🔧 Error repairing matter template IDs:', error);
  }
}

/**
 * Run the repair utility for a specific mandate
 */
export async function runMandateWorkPackageRepair(mandateId: string) {
  const result = await repairMandateWorkPackageIds(mandateId);
  console.log('🔧 Mandate work package repair result:', result);
  return result;
}

/**
 * Run the repair utility for all mandates
 */
export async function runAllMandatesWorkPackageRepair() {
  const result = await repairMandateWorkPackageIds();
  console.log('🔧 All mandates work package repair result:', result);
  return result;
}
