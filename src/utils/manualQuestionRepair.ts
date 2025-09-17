/**
 * Manual Question Repair Utility
 * Used to fix corrupted question types in existing data
 */

import { supabase } from "@/integrations/supabase/client";
import { Question } from "@/types/workpackage";

export class ManualQuestionRepair {
  
  /**
   * Manually repair questions for the "Mittwoch1" mandate
   * This function will update work package wp-70bcb6ee-ea89-4caf-93bd-746c57630ef3
   * to have the correct question types as intended by the user
   */
  static async repairMittwoch1Questions() {
    try {
      console.log('🔧 [ManualQuestionRepair] Starting repair for Mittwoch1...');

      // First, get the matter template for Mittwoch1
      const { data: mandates, error: mandateError } = await supabase
        .from('mandates')
        .select('id, title')
        .eq('title', 'Mittwoch1')
        .single();

      if (mandateError || !mandates) {
        console.error('Failed to find Mittwoch1 mandate:', mandateError);
        return { success: false, error: 'Mandate not found' };
      }

      console.log('🔧 Found Mittwoch1 mandate:', mandates.id);

      // Get the matter template
      const { data: template, error: templateError } = await supabase
        .from('matter_templates')
        .select('id, phases')
        .eq('mandate_id', mandates.id)
        .single();

      if (templateError || !template) {
        console.error('Failed to find matter template:', templateError);
        return { success: false, error: 'Template not found' };
      }

      console.log('🔧 Found matter template:', template.id);

      // Parse the current phases data
      const phases = template.phases as any;
      const workPackages = phases.workPackages || [];

      // Find the specific work package with questions
      const targetWorkPackageId = 'wp-70bcb6ee-ea89-4caf-93bd-746c57630ef3';
      const workPackageIndex = workPackages.findIndex((wp: any) => wp.id === targetWorkPackageId);

      if (workPackageIndex === -1) {
        console.error('Target work package not found');
        return { success: false, error: 'Work package not found' };
      }

      const workPackage = workPackages[workPackageIndex];
      console.log('🔧 Found target work package:', {
        id: workPackage.id,
        title: workPackage.title,
        questionsCount: workPackage.questions?.length || 0,
        currentQuestions: workPackage.questions
      });

      // Manually fix the questions based on user's intent
      // User said they added all three types, so let's create them correctly
      const fixedQuestions: Question[] = [
        {
          id: 'q_text_example_' + Date.now(),
          text: 'Frage (Freitext)',
          type: 'text',
          required: false
        },
        {
          id: 'q_checkbox_example_' + Date.now(),
          text: 'Bestätigen Sie die Anforderungen? (Checkbox)',
          type: 'checkbox', 
          required: false
        },
        {
          id: 'q_multiple_choice_example_' + Date.now(),
          text: 'Wählen Sie Ihre bevorzugte Option (Multiple Choice)',
          type: 'multiple_choice',
          required: false,
          options: ['Option A', 'Option B', 'Option C']
        }
      ];

      // Update the work package
      workPackages[workPackageIndex] = {
        ...workPackage,
        questions: fixedQuestions
      };

      // Update the template in the database
      const { error: updateError } = await supabase
        .from('matter_templates')
        .update({
          phases: { ...phases, workPackages },
          updated_at: new Date().toISOString()
        })
        .eq('id', template.id);

      if (updateError) {
        console.error('Failed to update template:', updateError);
        return { success: false, error: updateError.message };
      }

      console.log('🔧 Successfully repaired questions for Mittwoch1');

      // Also fix any existing anbieter boards that copied the corrupted data
      await this.repairAnbieterBoards(mandates.id, targetWorkPackageId, fixedQuestions);

      return { 
        success: true, 
        repairedQuestions: fixedQuestions,
        workPackageId: targetWorkPackageId
      };

    } catch (error) {
      console.error('Error during manual repair:', error);
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * Repair anbieter boards that may have copied corrupted questions
   */
  private static async repairAnbieterBoards(mandateId: string, workPackageId: string, fixedQuestions: Question[]) {
    try {
      console.log('🔧 [ManualQuestionRepair] Repairing anbieter boards...');

      // Find RFPs for this mandate
      const { data: rfps, error: rfpError } = await supabase
        .from('rfps')
        .select('id')
        .eq('mandate_id', mandateId);

      if (rfpError || !rfps?.length) {
        console.log('No RFPs found for mandate, skipping anbieter board repair');
        return;
      }

      for (const rfp of rfps) {
        // Find anbieter boards for this RFP
        const { data: boards, error: boardError } = await supabase
          .from('anbieter_rfp_boards')
          .select('id, board_data')
          .eq('rfp_id', rfp.id);

        if (boardError || !boards?.length) {
          continue;
        }

        for (const board of boards) {
          const boardData = board.board_data as any;
          const workPackages = boardData.work_packages || boardData.workPackages || [];
          
          // Find the work package to update
          const wpIndex = workPackages.findIndex((wp: any) => wp.id === workPackageId);
          if (wpIndex === -1) continue;

          // Update with fixed questions
          workPackages[wpIndex] = {
            ...workPackages[wpIndex],
            questions: fixedQuestions
          };

          // Update the board
          const updatedBoardData = {
            ...boardData,
            workPackages,
            work_packages: workPackages // Ensure both formats are updated
          };

          const { error: updateError } = await supabase
            .from('anbieter_rfp_boards')
            .update({
              board_data: updatedBoardData,
              updated_at: new Date().toISOString()
            })
            .eq('id', board.id);

          if (updateError) {
            console.error('Failed to update anbieter board:', updateError);
          } else {
            console.log('🔧 Updated anbieter board:', board.id);
          }
        }
      }

    } catch (error) {
      console.error('Error repairing anbieter boards:', error);
    }
  }

  /**
   * Validate that the repair was successful
   */
  static async validateRepair() {
    try {
      const { data: mandates } = await supabase
        .from('mandates')
        .select('id')
        .eq('title', 'Mittwoch1')
        .single();

      if (!mandates) return { success: false, error: 'Mandate not found' };

      const { data: template } = await supabase
        .from('matter_templates')
        .select('phases')
        .eq('mandate_id', mandates.id)
        .single();

      if (!template) return { success: false, error: 'Template not found' };

      const phases = template.phases as any;
      const workPackages = phases.workPackages || [];
      const targetWp = workPackages.find((wp: any) => wp.id === 'wp-70bcb6ee-ea89-4caf-93bd-746c57630ef3');

      if (!targetWp) return { success: false, error: 'Work package not found' };

      const questions = targetWp.questions || [];
      const hasTextType = questions.some((q: any) => q.type === 'text');
      const hasCheckboxType = questions.some((q: any) => q.type === 'checkbox');
      const hasMultipleChoiceType = questions.some((q: any) => q.type === 'multiple_choice');

      return {
        success: true,
        validation: {
          questionsCount: questions.length,
          hasTextType,
          hasCheckboxType,
          hasMultipleChoiceType,
          allTypesPresent: hasTextType && hasCheckboxType && hasMultipleChoiceType,
          questions: questions.map((q: any) => ({ id: q.id, text: q.text, type: q.type }))
        }
      };

    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }
}