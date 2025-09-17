/**
 * Template Question Repair Utility
 * Fixes corrupted question types in matter templates
 */

import { supabase } from '@/integrations/supabase/client';
import { Question } from '@/types/workpackage';

export class TemplateQuestionRepair {
  
  /**
   * Fix Mittwoch1 template with proper question types
   */
  static async repairMittwoch1Template(): Promise<{ success: boolean; error?: string; repaired?: number }> {
    try {
      console.log('🔧 [TemplateQuestionRepair] Starting repair of Mittwoch1 template...');
      
      // Find the "Mittwoch1" mandate
      const { data: mandates, error: mandateError } = await supabase
        .from('mandates')
        .select('id, title')
        .ilike('title', '%Mittwoch1%')
        .limit(1);
      
      if (mandateError) throw mandateError;
      if (!mandates || mandates.length === 0) {
        return { success: false, error: 'Mittwoch1 mandate not found' };
      }
      
      const mandateId = mandates[0].id;
      console.log('🔧 Found Mittwoch1 mandate:', mandateId);
      
      // Get the matter template for this mandate
      const { data: templates, error: templateError } = await supabase
        .from('matter_templates')
        .select('id, phases')
        .eq('mandate_id', mandateId)
        .limit(1);
      
      if (templateError) throw templateError;
      if (!templates || templates.length === 0) {
        return { success: false, error: 'Matter template for Mittwoch1 not found' };
      }
      
      const template = templates[0];
      console.log('🔧 Found matter template:', template.id);
      
      // Parse the phases data
      const phases = typeof template.phases === 'object' && template.phases !== null ? template.phases as any : {};
      if (!phases.workPackages || !Array.isArray(phases.workPackages)) {
        return { success: false, error: 'No work packages found in template' };
      }
      
      let repairedCount = 0;
      
      // Fix questions in work packages
      const updatedWorkPackages = phases.workPackages.map((wp: any) => {
        if (!wp.questions || !Array.isArray(wp.questions)) {
          return wp;
        }
        
        // Define correct question types based on question text patterns
        const fixedQuestions: Question[] = wp.questions.map((q: any, index: number) => {
          if (typeof q === 'string') {
            // Convert string to proper Question object
            repairedCount++;
            return {
              id: `q_repair_${Date.now()}_${index}`,
              text: q,
              type: this.inferQuestionType(q),
              required: false,
              ...(this.inferQuestionType(q) === 'multiple_choice' && { options: ['Option 1', 'Option 2'] })
            };
          } else if (typeof q === 'object' && q.text) {
            // Fix existing Question object if type is wrong
            const inferredType = this.inferQuestionType(q.text);
            if (q.type !== inferredType) {
              repairedCount++;
              return {
                ...q,
                type: inferredType,
                ...(inferredType === 'multiple_choice' && { options: q.options || ['Option 1', 'Option 2'] })
              };
            }
            return q;
          } else {
            // Fallback for malformed questions
            repairedCount++;
            return {
              id: `q_repair_fallback_${Date.now()}_${index}`,
              text: String(q),
              type: 'text' as const,
              required: false
            };
          }
        });
        
        return {
          ...wp,
          questions: fixedQuestions
        };
      });
      
      // Update the template with fixed data
      const updatedPhases = {
        buckets: phases.buckets || [],
        workPackages: updatedWorkPackages
      };
      
      console.log('🔧 Updating template with repaired questions...', {
        templateId: template.id,
        repairedQuestions: repairedCount,
        workPackagesCount: updatedWorkPackages.length
      });
      
      const { error: updateError } = await supabase
        .from('matter_templates')
        .update({
          phases: updatedPhases,
          updated_at: new Date().toISOString()
        })
        .eq('id', template.id);
      
      if (updateError) throw updateError;
      
      console.log('✅ Successfully repaired Mittwoch1 template');
      return { success: true, repaired: repairedCount };
      
    } catch (error) {
      console.error('❌ Error repairing Mittwoch1 template:', error);
      return { success: false, error: String(error) };
    }
  }
  
  /**
   * Infer question type from question text
   */
  private static inferQuestionType(text: string): 'text' | 'checkbox' | 'multiple_choice' {
    const lowerText = text.toLowerCase();
    
    // Checkbox patterns
    if (lowerText.includes('ja/nein') || 
        lowerText.includes('bestätigen') || 
        lowerText.includes('checkbox') ||
        lowerText.includes('aktivieren') ||
        lowerText.includes('zustimmen')) {
      return 'checkbox';
    }
    
    // Multiple choice patterns
    if (lowerText.includes('auswahl') ||
        lowerText.includes('option') ||
        lowerText.includes('wählen') ||
        lowerText.includes('multiple choice') ||
        lowerText.includes('alternative') ||
        lowerText.includes('variante')) {
      return 'multiple_choice';
    }
    
    // Default to text
    return 'text';
  }
  
  /**
   * Validate the repair was successful
   */
  static async validateRepair(): Promise<{ success: boolean; validation?: any; error?: string }> {
    try {
      // Find the "Mittwoch1" mandate again
      const { data: mandates, error: mandateError } = await supabase
        .from('mandates')
        .select('id, title')
        .ilike('title', '%Mittwoch1%')
        .limit(1);
      
      if (mandateError || !mandates || mandates.length === 0) {
        return { success: false, error: 'Mittwoch1 mandate not found during validation' };
      }
      
      const mandateId = mandates[0].id;
      
      // Get the matter template
      const { data: templates, error: templateError } = await supabase
        .from('matter_templates')
        .select('phases')
        .eq('mandate_id', mandateId)
        .limit(1);
      
      if (templateError || !templates || templates.length === 0) {
        return { success: false, error: 'Template not found during validation' };
      }
      
      const phases = typeof templates[0].phases === 'object' && templates[0].phases !== null ? templates[0].phases as any : {};
      const workPackages = phases.workPackages || [];
      
      const validation = {
        workPackagesCount: workPackages.length,
        workPackagesWithQuestions: workPackages.filter((wp: any) => wp.questions && wp.questions.length > 0).length,
        questionTypes: workPackages.flatMap((wp: any) => 
          (wp.questions || []).map((q: any) => ({
            type: q.type,
            hasOptions: !!q.options,
            text: q.text?.substring(0, 50) + '...'
          }))
        )
      };
      
      console.log('🔍 Validation result:', validation);
      return { success: true, validation };
      
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }
}

// Export a global function for browser console access
(window as any).repairMittwochTemplate = TemplateQuestionRepair.repairMittwoch1Template;
(window as any).validateTemplateRepair = TemplateQuestionRepair.validateRepair;

console.log('🔧 Template Question Repair utility loaded. Use repairMittwochTemplate() to fix question types.');