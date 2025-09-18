/**
 * Workflow Repair Validator
 * Validates the complete data flow from work package entry to Angebotsvergleich display
 */

import { supabase } from "@/integrations/supabase/client";
import { ExcelStyleProposalService } from "@/services/excelStyleProposalService";

export interface WorkflowValidationResult {
  success: boolean;
  issues: string[];
  summary: {
    externalSubmissions: number;
    boardData: number;
    angebotsvergleichRows: number;
    missingData: string[];
  };
}

export class WorkflowRepairValidator {
  /**
   * Validate complete workflow from external submissions to Angebotsvergleich
   */
  static async validateWorkflow(rfpId: string): Promise<WorkflowValidationResult> {
    const issues: string[] = [];
    let externalSubmissions = 0;
    let boardData = 0;
    let angebotsvergleichRows = 0;
    const missingData: string[] = [];

    try {
      console.log('🔍 [WORKFLOW_VALIDATOR] Starting validation for RFP:', rfpId);

      // 1. Check external submissions
      const { data: submissions, error: submissionsError } = await supabase
        .from('external_work_package_submissions')
        .select(`
          *,
          rfp_invitations!inner (
            id,
            rfp_id,
            anbieter_id
          )
        `)
        .eq('rfp_invitations.rfp_id', rfpId);

      if (submissionsError) {
        issues.push(`External submissions query failed: ${submissionsError.message}`);
      } else {
        externalSubmissions = submissions?.length || 0;
        console.log('✅ [WORKFLOW_VALIDATOR] External submissions found:', externalSubmissions);
        
        // Check for empty submissions
        const emptySubmissions = submissions?.filter(sub => 
          (!sub.pricing_data || Object.keys(sub.pricing_data).length === 0) &&
          (!sub.question_answers || Object.keys(sub.question_answers).length === 0)
        ) || [];
        
        if (emptySubmissions.length > 0) {
          issues.push(`${emptySubmissions.length} external submissions have no data`);
        }
      }

      // 2. Check board data
      const { data: boards, error: boardsError } = await supabase
        .from('anbieter_rfp_boards')
        .select('*')
        .eq('rfp_id', rfpId);

      if (boardsError) {
        issues.push(`Board data query failed: ${boardsError.message}`);
      } else {
        boardData = boards?.length || 0;
        console.log('✅ [WORKFLOW_VALIDATOR] Board data found:', boardData);
      }

      // 3. Check Angebotsvergleich data can be loaded
      const { data: tableData, error: tableError } = await ExcelStyleProposalService.getExcelStyleTableData(rfpId);

      if (tableError) {
        issues.push(`Angebotsvergleich data loading failed: ${tableError}`);
      } else {
        angebotsvergleichRows = tableData?.rows?.length || 0;
        const workPackageRows = tableData?.rows?.filter(row => row.type === 'work_package') || [];
        
        console.log('✅ [WORKFLOW_VALIDATOR] Angebotsvergleich data loaded:', {
          totalRows: angebotsvergleichRows,
          workPackageRows: workPackageRows.length,
          anbieterColumns: tableData?.anbieter_columns?.length || 0
        });

        // Check for missing pricing data in table
        workPackageRows.forEach(row => {
          row.anbieter_data?.forEach((anbieterData, index) => {
            const anbieterName = tableData?.anbieter_columns?.[index]?.name || 'Unknown';
            if (anbieterData.status === 'not_provided') {
              missingData.push(`${row.title} - ${anbieterName}`);
            }
          });
        });
      }

      // 4. Cross-validation: submissions should appear in Angebotsvergleich
      if (externalSubmissions > 0 && missingData.length > 0) {
        issues.push(`Data inconsistency: ${externalSubmissions} external submissions exist but ${missingData.length} entries show "not_provided" in Angebotsvergleich`);
      }

      const success = issues.length === 0;
      
      console.log('🎯 [WORKFLOW_VALIDATOR] Validation complete:', {
        success,
        externalSubmissions,
        boardData,
        angebotsvergleichRows,
        issuesCount: issues.length
      });

      return {
        success,
        issues,
        summary: {
          externalSubmissions,
          boardData,
          angebotsvergleichRows,
          missingData
        }
      };

    } catch (error) {
      console.error('🚨 [WORKFLOW_VALIDATOR] Validation failed:', error);
      return {
        success: false,
        issues: [`Validation process failed: ${error instanceof Error ? error.message : 'Unknown error'}`],
        summary: {
          externalSubmissions,
          boardData,
          angebotsvergleichRows,
          missingData
        }
      };
    }
  }

  /**
   * Quick health check for the current RFP workflow
   */
  static async quickHealthCheck(rfpId: string): Promise<{ healthy: boolean; message: string }> {
    try {
      const result = await this.validateWorkflow(rfpId);
      
      if (result.success) {
        return {
          healthy: true,
          message: `✅ Workflow healthy: ${result.summary.externalSubmissions} submissions → ${result.summary.angebotsvergleichRows} comparison rows`
        };
      } else {
        return {
          healthy: false,
          message: `❌ Workflow issues: ${result.issues.join(', ')}`
        };
      }
    } catch (error) {
      return {
        healthy: false,
        message: `🚨 Health check failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }
}