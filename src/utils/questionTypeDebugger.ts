/**
 * Question Type Debugger - Console utilities for testing question type persistence
 */

import { supabase } from '@/integrations/supabase/client';

export class QuestionTypeDebugger {
  /**
   * Check current question types in the Mittwoch template
   */
  static async checkMittwochQuestions() {
    console.log('🔍 Checking Mittwoch template question types...');
    
    try {
      const { data: mandates } = await supabase
        .from('mandates')
        .select('id, title')
        .ilike('title', '%Mittwoch%')
        .limit(1);
      
      if (!mandates || mandates.length === 0) {
        console.log('❌ No Mittwoch mandate found');
        return null;
      }
      
      const mandateId = mandates[0].id;
      console.log(`📋 Found Mittwoch mandate: ${mandateId}`);
      
      const { data: template } = await supabase
        .from('matter_templates')
        .select('phases')
        .eq('mandate_id', mandateId)
        .single();
      
      if (!template) {
        console.log('❌ No template found for Mittwoch mandate');
        return null;
      }
      
      const workPackages = (template.phases as any)?.workPackages || [];
      const allQuestions = workPackages.flatMap((wp: any, wpIndex: number) => 
        (wp.questions || []).map((q: any, qIndex: number) => ({
          workPackageIndex: wpIndex,
          workPackageTitle: wp.title,
          questionIndex: qIndex,
          ...q
        }))
      );
      
      console.log(`📊 Found ${allQuestions.length} questions across ${workPackages.length} work packages`);
      
      // Group by type
      const typeGroups = allQuestions.reduce((acc: any, q: any) => {
        acc[q.type] = acc[q.type] || [];
        acc[q.type].push(q);
        return acc;
      }, {});
      
      console.table(Object.entries(typeGroups).map(([type, questions]: [string, any]) => ({
        Type: type,
        Count: questions.length,
        Examples: questions.slice(0, 3).map((q: any) => q.text).join('; ')
      })));
      
      return {
        mandateId,
        totalQuestions: allQuestions.length,
        typeBreakdown: Object.fromEntries(
          Object.entries(typeGroups).map(([type, questions]: [string, any]) => [type, questions.length])
        ),
        questions: allQuestions
      };
    } catch (error) {
      console.error('❌ Error checking questions:', error);
      return null;
    }
  }
  
  /**
   * Force repair question types using the database function
   */
  static async repairMittwochQuestions() {
    console.log('🔧 Forcing repair of Mittwoch question types...');
    
    try {
      const { data: mandates } = await supabase
        .from('mandates')
        .select('id')
        .ilike('title', '%Mittwoch%')
        .limit(1);
      
      if (!mandates || mandates.length === 0) {
        console.log('❌ No Mittwoch mandate found');
        return null;
      }
      
      const mandateId = mandates[0].id;
      
      // Call the repair function
      const { data, error } = await supabase.rpc('repair_corrupted_template_questions', {
        _mandate_id: mandateId
      });
      
      if (error) {
        console.error('❌ Repair failed:', error);
        return null;
      }
      
      console.log('✅ Repair completed:', data);
      
      // Check results
      await this.checkMittwochQuestions();
      
      return data;
    } catch (error) {
      console.error('❌ Error during repair:', error);
      return null;
    }
  }
  
  /**
   * Test question type detection logic
   */
  static testQuestionTypeDetection() {
    const testQuestions = [
      'Frage',
      'Hunger', 
      'Bestätigen Sie ja/nein',
      'Checkbox Test',
      'Wählen Sie eine Option',
      'Multiple choice auswahl',
      'Normal text question'
    ];
    
    console.log('🧪 Testing question type detection:');
    
    const results = testQuestions.map(text => {
      const lower = text.toLowerCase();
      let type = 'text';
      
      if (lower.includes('ja/nein') || lower.includes('yes/no') || lower.includes('checkbox') || 
          lower.includes('bestätig') || lower.includes('confirm') || lower.includes('check') || 
          lower.includes('tick')) {
        type = 'checkbox';
      } else if (lower.includes('auswahl') || lower.includes('option') || lower.includes('wählen') || 
                 lower.includes('choose') || lower.includes('select') || lower.includes('multiple') || 
                 lower.includes('choice')) {
        type = 'multiple_choice';
      }
      
      return { text, detectedType: type };
    });
    
    console.table(results);
    return results;
  }
}

// Expose to global scope for console usage
(window as any).QuestionTypeDebugger = QuestionTypeDebugger;
(window as any).checkMittwochQuestions = () => QuestionTypeDebugger.checkMittwochQuestions();
(window as any).repairMittwochQuestions = () => QuestionTypeDebugger.repairMittwochQuestions();
(window as any).testQuestionTypeDetection = () => QuestionTypeDebugger.testQuestionTypeDetection();

console.log('🔧 Question Type Debugger loaded. Available commands:');
console.log('  - checkMittwochQuestions() - Check current question types');
console.log('  - repairMittwochQuestions() - Force repair corrupted questions');
console.log('  - testQuestionTypeDetection() - Test detection logic');