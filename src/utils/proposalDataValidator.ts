/**
 * Utility to validate and debug proposal data display issues
 */
import { supabase } from "@/integrations/supabase/client";

export class ProposalDataValidator {
  static async validateRFPData(rfpId: string) {
    console.log('[ProposalDataValidator] Starting validation for RFP:', rfpId);
    
    try {
      // 1. Check external submissions
      const { data: externalSubmissions, error: extError } = await supabase
        .from("external_work_package_submissions")
        .select(`
          *,
          rfp_invitations!inner (
            id,
            anbieter_id,
            rfp_id
          )
        `)
        .eq("rfp_invitations.rfp_id", rfpId);

      if (extError) throw extError;

      console.log('[ProposalDataValidator] External submissions:', {
        count: externalSubmissions?.length || 0,
        submissions: externalSubmissions?.map(sub => ({
          id: sub.id,
          work_package_id: sub.work_package_id,
          anbieter_id: sub.rfp_invitations?.anbieter_id,
          status: sub.status,
          has_pricing: !!sub.pricing_data,
          has_questions: !!sub.question_answers,
          pricing_keys: sub.pricing_data ? Object.keys(sub.pricing_data as any) : [],
          question_keys: sub.question_answers ? Object.keys(sub.question_answers as any) : []
        }))
      });

      // 2. Check anbieter boards
      const { data: anbieterBoards, error: boardError } = await supabase
        .from("anbieter_rfp_boards")
        .select("*")
        .eq("rfp_id", rfpId);

      if (boardError) throw boardError;

      console.log('[ProposalDataValidator] Anbieter boards:', {
        count: anbieterBoards?.length || 0,
        boards: anbieterBoards?.map(board => ({
          anbieter_id: board.anbieter_id,
          has_board_data: !!board.board_data,
          total_amount: board.total_festpreis_amount,
          work_packages_count: board.board_data ? 
            (board.board_data as any).work_packages?.length || 
            (board.board_data as any).workPackages?.length || 0 : 0
        }))
      });

      // 3. Check for data consistency issues
      const issues: string[] = [];
      
      if (!externalSubmissions || externalSubmissions.length === 0) {
        issues.push("No external submissions found");
      }
      
      if (!anbieterBoards || anbieterBoards.length === 0) {
        issues.push("No anbieter boards found");
      }

      // Check for missing data mapping
      externalSubmissions?.forEach(sub => {
        const pricingData = sub.pricing_data as any;
        const questionAnswers = sub.question_answers as any;
        
        if (pricingData && Object.keys(pricingData).length === 0) {
          issues.push(`Empty pricing data for submission ${sub.id}`);
        }
        
        if (questionAnswers && Object.keys(questionAnswers).length === 0) {
          issues.push(`Empty question answers for submission ${sub.id}`);
        }
      });

      console.log('[ProposalDataValidator] Validation complete:', {
        rfpId,
        externalSubmissions: externalSubmissions?.length || 0,
        anbieterBoards: anbieterBoards?.length || 0,
        issues: issues.length,
        issuesList: issues
      });

      return {
        success: true,
        externalSubmissions: externalSubmissions?.length || 0,
        anbieterBoards: anbieterBoards?.length || 0,
        issues
      };

    } catch (error) {
      console.error('[ProposalDataValidator] Validation failed:', error);
      return {
        success: false,
        error: error.message,
        issues: ['Validation failed due to error']
      };
    }
  }
}