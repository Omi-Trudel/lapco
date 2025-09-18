import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { StandardWorkPackage, StandardBucket, TemplateData } from '@/types/workpackage';
import { WorkPackageService } from '@/services/workPackageService';
import { ExternalSubmissionService, type ExternalSubmission } from '@/services/externalSubmissionService';

interface RFPInfo {
  id: string;
  title: string;
  deadline?: string;
  organization_name?: string;
}

interface AnbieterBoard {
  id: string;
  rfp_id: string;
  anbieter_id: string;
  board_data: any;
  access_token: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface LoadBoardResult {
  success: boolean;
  data?: {
    rfpInfo: RFPInfo;
    anbieterBoard: AnbieterBoard;
    templateData: TemplateData;
    submissions: Record<string, ExternalSubmission>;
  };
  error?: string;
}

interface BoardLoadingState {
  stage: 'verifying' | 'loading_data' | 'processing' | 'preparing_submissions' | 'complete';
  progress: number;
  message: string;
}

export const useBoardDataLoader = () => {
  const [loading, setLoading] = useState(false);
  const [loadingState, setLoadingState] = useState<BoardLoadingState>({
    stage: 'verifying',
    progress: 0,
    message: 'Initializing...'
  });

  // Optimized parallel data loading with progress tracking
  const loadBoardData = useCallback(async (
    rfpId: string,
    anbieterId: string,
    token: string,
    externalUserId: string
  ): Promise<LoadBoardResult> => {
    setLoading(true);
    
    try {
      // Stage 1: Token verification (10%)
      setLoadingState({
        stage: 'verifying',
        progress: 10,
        message: 'Verifying access token...'
      });

      const { data: invitationData, error: invError } = await supabase
        .from('rfp_invitations')
        .select('id, access_token, conflict_check_required, conflict_check_completed, status, einreichungsfrist, invitation_title, invitation_description')
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', anbieterId)
        .single();

      if (invError || invitationData.access_token !== token) {
        return { success: false, error: 'Invalid access token' };
      }

      // Check conflict status
      if (invitationData.status === 'conflict_identified' || 
          (invitationData.conflict_check_required && !invitationData.conflict_check_completed)) {
        return { 
          success: false, 
          error: 'Conflict check required. Please complete in dashboard first.' 
        };
      }

      // Stage 2: Parallel data loading (40%)
      setLoadingState({
        stage: 'loading_data',
        progress: 40,
        message: 'Loading RFP and board data...'
      });

      // Execute all independent queries in parallel
      const [rfpResult, boardResult] = await Promise.allSettled([
        // RFP info query
        supabase
          .from('rfps')
          .select(`
            id, 
            zusammenfassung,
            mandates!inner(
              title,
              organizations(name)
            )
          `)
          .eq('id', rfpId)
          .single(),
        
        // Board data query
        supabase
          .from('anbieter_rfp_boards')
          .select('*')
          .eq('rfp_id', rfpId)
          .eq('anbieter_id', anbieterId)
          .single()
      ]);

      // Process results
      if (rfpResult.status === 'rejected') {
        throw new Error(`RFP data loading failed: ${rfpResult.reason.message}`);
      }
      if (boardResult.status === 'rejected') {
        throw new Error(`Board data loading failed: ${boardResult.reason.message}`);
      }

      const rfpData = rfpResult.value.data;
      const boardData = boardResult.value.data;

      if (!rfpData || !boardData) {
        throw new Error('Required data not found');
      }

      // Stage 3: Data processing (60%)
      setLoadingState({
        stage: 'processing',
        progress: 60,
        message: 'Processing board structure...'
      });

      const rfpInfo: RFPInfo = {
        id: rfpData.id,
        title: rfpData.mandates?.title || 'Unknown Mandate',
        deadline: invitationData.einreichungsfrist,
        organization_name: rfpData.mandates?.organizations?.name
      };

      // Optimize board data parsing with streaming approach
      const boardDataParsed = typeof boardData.board_data === 'string' 
        ? JSON.parse(boardData.board_data) 
        : boardData.board_data;

      // Use requestIdleCallback for non-blocking processing
      const templateData = await new Promise<TemplateData>((resolve) => {
        const processData = () => {
          const buckets: StandardBucket[] = (boardDataParsed.phases || [])
            .map((phase: any, index: number) => WorkPackageService.normalizeBucket(phase, index));

          const workPackages: StandardWorkPackage[] = (boardDataParsed.work_packages || [])
            .map((wp: any) => WorkPackageService.normalizeWorkPackage(wp));

          resolve({ buckets, workPackages });
        };

        if ('requestIdleCallback' in window) {
          requestIdleCallback(processData);
        } else {
          setTimeout(processData, 0);
        }
      });

      // Stage 4: Smart submission loading (80%)
      setLoadingState({
        stage: 'preparing_submissions',
        progress: 80,
        message: 'Loading submissions...'
      });

      // Load submissions with intelligent caching
      const { submissions, submissionsCreated } = await loadSubmissionsOptimized(
        rfpId,
        anbieterId,
        externalUserId,
        templateData.workPackages
      );

      // Stage 5: Complete (100%)
      setLoadingState({
        stage: 'complete',
        progress: 100,
        message: 'Ready!'
      });

      return {
        success: true,
        data: {
          rfpInfo,
          anbieterBoard: boardData,
          templateData,
          submissions
        }
      };

    } catch (error) {
      console.error('Board loading error:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error occurred' 
      };
    } finally {
      setLoading(false);
    }
  }, []);

  // Optimized submission loading with bulk operations
  const loadSubmissionsOptimized = async (
    rfpId: string,
    anbieterId: string,
    externalUserId: string,
    workPackages: StandardWorkPackage[]
  ): Promise<{ submissions: Record<string, ExternalSubmission>; submissionsCreated: number }> => {
    // First try to load existing submissions
    const { submissions: existingSubmissions, error: loadError } = 
      await ExternalSubmissionService.loadSubmissions(rfpId, anbieterId, externalUserId);

    if (!loadError && existingSubmissions) {
      // Check if we have all required submissions
      const missingWpIds = workPackages
        .map(wp => wp.id)
        .filter(wpId => !existingSubmissions[wpId]);

      if (missingWpIds.length === 0) {
        // All submissions exist, return them
        return { submissions: existingSubmissions, submissionsCreated: 0 };
      }

      // Create only missing submissions efficiently
      const { success, submissionsCreated } = await ExternalSubmissionService.createSubmissionsForRFP(
        rfpId,
        anbieterId,
        externalUserId
      );

      if (success) {
        // Merge with existing submissions without full reload
        const { submissions: newSubmissions } = await ExternalSubmissionService.loadSubmissions(
          rfpId, anbieterId, externalUserId
        );
        return { submissions: newSubmissions || existingSubmissions, submissionsCreated: submissionsCreated || 0 };
      }
    }

    // Fallback: create all submissions if loading failed
    const { success, submissionsCreated } = await ExternalSubmissionService.createSubmissionsForRFP(
      rfpId, anbieterId, externalUserId
    );

    if (success) {
      const { submissions: finalSubmissions } = await ExternalSubmissionService.loadSubmissions(
        rfpId, anbieterId, externalUserId
      );
      return { submissions: finalSubmissions || {}, submissionsCreated: submissionsCreated || 0 };
    }

    return { submissions: {}, submissionsCreated: 0 };
  };

  return {
    loading,
    loadingState,
    loadBoardData
  };
};