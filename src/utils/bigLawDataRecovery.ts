import { supabase } from '@/integrations/supabase/client';

/**
 * Data recovery script for Big Law proposal data
 * Extracts data from anbieter_rfp_boards.board_data and creates missing external_work_package_submissions
 */
export async function recoverBigLawData(rfpId: string) {
  try {
    console.log('Starting Big Law data recovery for RFP:', rfpId);
    
    // Get Big Law's invitation data
    const { data: invitation, error: inviteError } = await supabase
      .from('rfp_invitations')
      .select(`
        id,
        anbieter_id,
        anbieter!inner(name)
      `)
      .eq('rfp_id', rfpId)
      .eq('anbieter.name', 'Big Law')
      .single();

    if (inviteError || !invitation) {
      console.error('Could not find Big Law invitation:', inviteError);
      return { success: false, error: 'Big Law invitation not found' };
    }

    console.log('Found Big Law invitation:', invitation.id);

    // Get Big Law's board data
    const { data: board, error: boardError } = await supabase
      .from('anbieter_rfp_boards')
      .select('board_data')
      .eq('rfp_id', rfpId)
      .eq('anbieter_id', invitation.anbieter_id)
      .single();

    if (boardError || !board) {
      console.error('Could not find Big Law board data:', boardError);
      return { success: false, error: 'Big Law board data not found' };
    }

    const boardData = board.board_data as any;
    const workPackages = boardData.work_packages || [];
    
    console.log('Found work packages in board data:', workPackages.length);

    // Get external user for Big Law
    const { data: externalUser, error: userError } = await supabase
      .from('external_user_anbieter')
      .select(`
        external_user_id,
        external_users!inner(user_id)
      `)
      .eq('anbieter_id', invitation.anbieter_id)
      .single();

    if (userError || !externalUser) {
      console.error('Could not find external user for Big Law:', userError);
      return { success: false, error: 'External user not found for Big Law' };
    }

    console.log('Found external user:', externalUser.external_user_id);

    // Create external work package submissions for each work package with data
    const submissionsToCreate = [];
    
    for (const wp of workPackages) {
      // Check if this work package has meaningful data that was filled out
      const hasHourlyRates = wp.pricing_details?.hourly_rates && Object.values(wp.pricing_details.hourly_rates).some((rate: any) => rate && rate !== null);
      const hasFixedPrice = wp.pricing_details?.total_amount || wp.pricing_details?.fixed_price;
      const hasQuestionAnswers = wp.question_answers && Object.keys(wp.question_answers).length > 0;
      const hasComments = wp.external_comments || wp.assumptions || wp.annahme;

      if (hasHourlyRates || hasFixedPrice || hasQuestionAnswers || hasComments) {
        console.log('Creating submission for work package:', wp.id, {
          hasHourlyRates,
          hasFixedPrice,
          hasQuestionAnswers,
          hasComments
        });

        const pricingData: any = {};
        
        // Extract pricing data
        if (hasFixedPrice) {
          pricingData.fixed_price = wp.pricing_details?.total_amount || wp.pricing_details?.fixed_price;
        }
        
        if (hasHourlyRates) {
          const hourlyRates = wp.pricing_details.hourly_rates;
          Object.entries(hourlyRates).forEach(([role, rate]) => {
            if (rate && rate !== null) {
              pricingData[`rate_${role}`] = rate;
            }
          });
        }

        // Add comments if available
        if (hasComments) {
          pricingData.comments = wp.external_comments || wp.assumptions || wp.annahme;
        }

        // Extract question answers
        const questionAnswers = wp.question_answers || {};

        submissionsToCreate.push({
          external_user_id: externalUser.external_user_id,
          rfp_invitation_id: invitation.id,
          work_package_id: wp.id,
          pricing_data: pricingData,
          question_answers: questionAnswers,
          status: 'final', // Mark as final since the invitation is already submitted
          submitted_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
      }
    }

    console.log('Will create', submissionsToCreate.length, 'external submissions');

    if (submissionsToCreate.length === 0) {
      return { success: true, message: 'No data to recover', created: 0 };
    }

    // Insert the external work package submissions
    const { data: createdSubmissions, error: insertError } = await supabase
      .from('external_work_package_submissions')
      .insert(submissionsToCreate)
      .select();

    if (insertError) {
      console.error('Error creating external submissions:', insertError);
      return { success: false, error: insertError.message };
    }

    console.log('Successfully created', createdSubmissions?.length || 0, 'external submissions');

    return {
      success: true,
      message: `Successfully recovered data for ${createdSubmissions?.length || 0} work packages`,
      created: createdSubmissions?.length || 0
    };

  } catch (error) {
    console.error('Error in Big Law data recovery:', error);
    return { success: false, error: (error as Error).message };
  }
}

/**
 * Utility to check if data recovery is needed for any anbieter
 */
export async function checkDataRecoveryNeeded(rfpId: string) {
  try {
    // Get all submitted invitations
    const { data: submittedInvitations, error: inviteError } = await supabase
      .from('rfp_invitations')
      .select(`
        id,
        anbieter_id,
        anbieter!inner(name)
      `)
      .eq('rfp_id', rfpId)
      .eq('status', 'submitted');

    if (inviteError || !submittedInvitations) {
      return { needsRecovery: false, anbieter: [] };
    }

    const needsRecovery = [];

    for (const invitation of submittedInvitations) {
      // Check if they have external submissions
      const { data: submissions, error: subError } = await supabase
        .from('external_work_package_submissions')
        .select('id')
        .eq('rfp_invitation_id', invitation.id)
        .limit(1);

      if (subError) continue;

      // Check if they have board data
      const { data: board, error: boardError } = await supabase
        .from('anbieter_rfp_boards')
        .select('board_data')
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', invitation.anbieter_id)
        .single();

      const hasSubmissions = submissions && submissions.length > 0;
      const hasBoardData = board && board.board_data && 
        (board.board_data as any).work_packages && 
        (board.board_data as any).work_packages.length > 0;

      if (!hasSubmissions && hasBoardData) {
        needsRecovery.push({
          anbieter_id: invitation.anbieter_id,
          anbieter_name: invitation.anbieter.name,
          invitation_id: invitation.id
        });
      }
    }

    return {
      needsRecovery: needsRecovery.length > 0,
      anbieter: needsRecovery
    };

  } catch (error) {
    console.error('Error checking data recovery needs:', error);
    return { needsRecovery: false, anbieter: [] };
  }
}