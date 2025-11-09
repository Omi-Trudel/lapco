import { supabase } from '@/integrations/supabase/client';

/**
 * EMERGENCY REPAIR: Fix Project Sunshine anbieter boards
 * 
 * Problem: Anbieter boards were generated from old template data instead of 
 * customized mandate_work_packages, causing critical data mismatches.
 * 
 * This utility repairs the boards by regenerating them from the correct source.
 */

const PROJECT_SUNSHINE_RFP_ID = '8a737f9a-c350-49d0-933e-cbcc6c523b72';
const PROJECT_SUNSHINE_MANDATE_ID = '3172cf69-acb3-4a37-abb7-0ec2cc990060';

interface RepairResult {
  success: boolean;
  boardsRepaired: number;
  errors: string[];
  details: Array<{
    boardId: string;
    anbieterId: string;
    anbieterName: string;
    status: 'repaired' | 'failed';
    error?: string;
  }>;
}

/**
 * Get phase color based on phase name
 */
function getPhaseColor(phaseName: string): string {
  const colorMap: Record<string, string> = {
    preparation: '#3B82F6',
    due_diligence: '#10B981',
    negotiation: '#F59E0B',
    signing: '#8B5CF6',
    closing: '#EF4444',
    post_closing: '#6B7280',
    'Vorbereitung': '#3B82F6',
    'Due Diligence': '#10B981',
    'Verhandlung': '#F59E0B',
    'Vertragsabschluss': '#8B5CF6',
    'Closing': '#EF4444',
    'Post-Closing': '#6B7280'
  };
  return colorMap[phaseName] || '#6B7280';
}

/**
 * Build correct board data from mandate work packages
 */
async function buildCorrectBoardData(mandateId: string): Promise<any> {
  console.log('🔧 [Sunshine Repair] Fetching correct mandate work packages...');
  
  const { data: mandateWorkPackages, error: wpError } = await supabase
    .from('mandate_work_packages')
    .select('*')
    .eq('mandate_id', mandateId)
    .order('position');

  if (wpError) {
    console.error('❌ [Sunshine Repair] Error fetching mandate work packages:', wpError);
    throw wpError;
  }

  if (!mandateWorkPackages || mandateWorkPackages.length === 0) {
    throw new Error('No mandate work packages found for Project Sunshine');
  }

  console.log(`✅ [Sunshine Repair] Found ${mandateWorkPackages.length} work packages`);

  // Build phases map from bucket_id
  const phaseMap = new Map();
  const workPackagesArray: any[] = [];

  mandateWorkPackages.forEach((wp, index) => {
    // Build phases/buckets map
    if (wp.bucket_id && !phaseMap.has(wp.bucket_id)) {
      phaseMap.set(wp.bucket_id, {
        id: wp.bucket_id,
        name: wp.bucket_id,
        position: phaseMap.size,
        color: getPhaseColor(wp.bucket_id),
        title: wp.bucket_id
      });
    }

    // Map work package with ALL customizations
    workPackagesArray.push({
      id: wp.work_package_id,
      title: wp.title,
      description: wp.description || '',
      bucket_id: wp.bucket_id,
      phase_id: wp.phase_id,
      position: wp.position || index,
      status: wp.status || 'open',

      // CRITICAL: All buyer customizations
      in_scope: wp.in_scope || [],
      out_of_scope: wp.out_of_scope || [],
      assumptions: wp.assumptions || '',
      questions: wp.questions || [],

      // Pricing data
      pricing_type: wp.pricing_type || 'aufwand',
      pricing_details: wp.pricing_details || {},
      pricing: wp.pricing || wp.fee_model,
      currency: wp.currency || 'EUR',
      fee_model: wp.fee_model,

      // Additional fields
      owner_id: wp.owner_id,
      deadline: wp.deadline,
      external_comments: wp.external_comments,
      mandate_work_package_id: wp.id
    });
  });

  const boardData = {
    phases: Array.from(phaseMap.values()),
    work_packages: workPackagesArray
  };

  console.log('✅ [Sunshine Repair] Correct board data built:');
  console.log(`   - Phases: ${boardData.phases.length}`);
  console.log(`   - Work Packages: ${boardData.work_packages.length}`);

  return boardData;
}

/**
 * Repair all anbieter boards for Project Sunshine
 */
export async function repairSunshineAnbieterBoards(): Promise<RepairResult> {
  const result: RepairResult = {
    success: false,
    boardsRepaired: 0,
    errors: [],
    details: []
  };

  try {
    console.log('🚨 [Sunshine Repair] Starting emergency repair for Project Sunshine...');
    console.log(`   RFP ID: ${PROJECT_SUNSHINE_RFP_ID}`);
    console.log(`   Mandate ID: ${PROJECT_SUNSHINE_MANDATE_ID}`);

    // Step 1: Build correct board data from mandate_work_packages
    const correctBoardData = await buildCorrectBoardData(PROJECT_SUNSHINE_MANDATE_ID);

    // Step 2: Get all anbieter boards for this RFP
    const { data: boards, error: boardsError } = await supabase
      .from('anbieter_rfp_boards')
      .select(`
        id,
        anbieter_id,
        status,
        anbieter:anbieter_id (
          id,
          name
        )
      `)
      .eq('rfp_id', PROJECT_SUNSHINE_RFP_ID);

    if (boardsError) {
      console.error('❌ [Sunshine Repair] Error fetching boards:', boardsError);
      throw boardsError;
    }

    if (!boards || boards.length === 0) {
      console.warn('⚠️ [Sunshine Repair] No boards found for this RFP');
      result.errors.push('No boards found for Project Sunshine RFP');
      return result;
    }

    console.log(`📋 [Sunshine Repair] Found ${boards.length} boards to repair`);

    // Step 3: Update each board with correct data
    for (const board of boards) {
      try {
        const anbieterName = (board.anbieter as any)?.name || 'Unknown';
        console.log(`   Repairing board for: ${anbieterName} (${board.anbieter_id})`);

        const { error: updateError } = await supabase
          .from('anbieter_rfp_boards')
          .update({
            board_data: correctBoardData,
            updated_at: new Date().toISOString()
          })
          .eq('id', board.id);

        if (updateError) {
          console.error(`❌ Failed to repair board ${board.id}:`, updateError);
          result.errors.push(`Board ${board.id} (${anbieterName}): ${updateError.message}`);
          result.details.push({
            boardId: board.id,
            anbieterId: board.anbieter_id,
            anbieterName,
            status: 'failed',
            error: updateError.message
          });
        } else {
          console.log(`   ✅ Board repaired successfully`);
          result.boardsRepaired++;
          result.details.push({
            boardId: board.id,
            anbieterId: board.anbieter_id,
            anbieterName,
            status: 'repaired'
          });
        }
      } catch (error: any) {
        console.error(`❌ Error repairing board ${board.id}:`, error);
        result.errors.push(`Board ${board.id}: ${error.message}`);
        result.details.push({
          boardId: board.id,
          anbieterId: board.anbieter_id,
          anbieterName: 'Unknown',
          status: 'failed',
          error: error.message
        });
      }
    }

    result.success = result.boardsRepaired > 0;

    console.log('');
    console.log('═══════════════════════════════════════════');
    console.log('🏁 REPAIR COMPLETED');
    console.log('═══════════════════════════════════════════');
    console.log(`✅ Boards Repaired: ${result.boardsRepaired}/${boards.length}`);
    console.log(`❌ Errors: ${result.errors.length}`);
    if (result.errors.length > 0) {
      console.log('Errors:', result.errors);
    }
    console.log('═══════════════════════════════════════════');

    return result;

  } catch (error: any) {
    console.error('🚨 [Sunshine Repair] Fatal error during repair:', error);
    result.errors.push(`Fatal error: ${error.message}`);
    return result;
  }
}

/**
 * Verify repair by checking a sample work package
 */
export async function verifySunshineRepair(): Promise<{
  isValid: boolean;
  issues: string[];
  samples: any[];
}> {
  console.log('🔍 [Sunshine Repair] Verifying repair...');

  const verification = {
    isValid: true,
    issues: [] as string[],
    samples: [] as any[]
  };

  try {
    // Get one board to verify
    const { data: boards, error: boardsError } = await supabase
      .from('anbieter_rfp_boards')
      .select('id, anbieter_id, board_data')
      .eq('rfp_id', PROJECT_SUNSHINE_RFP_ID)
      .limit(1);

    if (boardsError || !boards || boards.length === 0) {
      verification.isValid = false;
      verification.issues.push('Could not fetch board for verification');
      return verification;
    }

    const board = boards[0];
    const boardData = typeof board.board_data === 'string' 
      ? JSON.parse(board.board_data) 
      : board.board_data;

    // Check critical work packages
    const criticalWorkPackages = [
      'Datenraum',
      'Legal Due Diligence', 
      'Kaufvertragsverhandlung'
    ];

    for (const wpTitle of criticalWorkPackages) {
      const wp = boardData.work_packages?.find((w: any) => w.title === wpTitle);
      
      if (!wp) {
        verification.isValid = false;
        verification.issues.push(`Work package "${wpTitle}" not found`);
        continue;
      }

      // Check if it has questions (critical field)
      if (!wp.questions || wp.questions.length === 0) {
        verification.issues.push(`Work package "${wpTitle}" has no questions`);
      }

      // Check if it has scope
      if (!wp.in_scope || wp.in_scope.length === 0) {
        verification.issues.push(`Work package "${wpTitle}" has no in_scope items`);
      }

      verification.samples.push({
        title: wp.title,
        hasQuestions: wp.questions?.length > 0,
        questionsCount: wp.questions?.length || 0,
        hasScopeItems: wp.in_scope?.length > 0,
        scopeItemsCount: wp.in_scope?.length || 0,
        pricing_type: wp.pricing_type
      });
    }

    console.log('✅ [Sunshine Repair] Verification complete');
    console.log('Samples:', verification.samples);
    if (verification.issues.length > 0) {
      console.log('⚠️ Issues found:', verification.issues);
    }

  } catch (error: any) {
    verification.isValid = false;
    verification.issues.push(`Verification error: ${error.message}`);
  }

  return verification;
}

/**
 * Run complete repair and verification
 */
export async function runCompleteRepair() {
  console.log('');
  console.log('═══════════════════════════════════════════');
  console.log('🚨 PROJECT SUNSHINE - EMERGENCY BOARD REPAIR');
  console.log('═══════════════════════════════════════════');
  console.log('');

  // Step 1: Repair boards
  const repairResult = await repairSunshineAnbieterBoards();

  // Step 2: Verify repair
  if (repairResult.success) {
    console.log('');
    console.log('🔍 Running verification...');
    const verificationResult = await verifySunshineRepair();

    console.log('');
    console.log('═══════════════════════════════════════════');
    console.log('📊 VERIFICATION RESULTS');
    console.log('═══════════════════════════════════════════');
    console.log(`Status: ${verificationResult.isValid ? '✅ VALID' : '❌ ISSUES FOUND'}`);
    console.log(`Issues: ${verificationResult.issues.length}`);
    if (verificationResult.issues.length > 0) {
      verificationResult.issues.forEach(issue => console.log(`  - ${issue}`));
    }
    console.log('');
    console.log('Sample Work Packages:');
    verificationResult.samples.forEach(sample => {
      console.log(`  - ${sample.title}:`);
      console.log(`    Questions: ${sample.questionsCount}, Scope Items: ${sample.scopeItemsCount}`);
    });
    console.log('═══════════════════════════════════════════');

    return {
      repair: repairResult,
      verification: verificationResult
    };
  }

  return {
    repair: repairResult,
    verification: null
  };
}
