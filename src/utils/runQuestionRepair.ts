/**
 * Utility to manually run question repair
 * This can be executed from the browser console or triggered by a button
 */

import { ManualQuestionRepair } from './manualQuestionRepair';

// Export a global function that can be called from browser console
const repairMittwochQuestions = async () => {
  console.log('🚀 Starting manual question repair for Mittwoch1...');
  
  const result = await ManualQuestionRepair.repairMittwoch1Questions();
  
  if (result.success) {
    console.log('✅ Repair completed successfully!', result);
    
    // Validate the repair
    const validation = await ManualQuestionRepair.validateRepair();
    console.log('🔍 Validation result:', validation);
    
    return {
      repair: result,
      validation
    };
  } else {
    console.error('❌ Repair failed:', result.error);
    return result;
  }
};

// Expose to global scope
(window as any).repairMittwochQuestions = repairMittwochQuestions;

console.log('🔧 Question repair utility loaded. Run repairMittwochQuestions() to fix question types.');

export { ManualQuestionRepair };